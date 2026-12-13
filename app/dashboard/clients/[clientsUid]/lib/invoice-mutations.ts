// lib/invoice-mutations.ts
//
// Real Firestore writes. Invoice numbers are assigned via an atomic
// counter (agencies/{agencyId}/counters/invoices) inside a transaction,
// so two invoices created at the same moment can never collide on the
// same number — a simple client-side increment can't guarantee that.

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import { calculateInvoiceTotal } from "./invoice-helpers";
import type { Invoice, InvoiceLineItem } from "../types/client";
import type { CreateInvoiceInput, UpdateInvoiceInput } from "../types/invoice";

async function getNextInvoiceNumber(agencyId: string): Promise<string> {
  const counterRef = doc(db, "agencies", agencyId, "counters", "invoices");

  const nextValue = await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(counterRef);
    const current = snap.exists() ? (snap.data().current as number) : 1000;
    const next = current + 1;
    transaction.set(counterRef, { current: next }, { merge: true });
    return next;
  });

  return `INV-${nextValue}`;
}

export async function createInvoice(
  input: CreateInvoiceInput,
  agencyId: string
): Promise<Invoice> {
  const number = await getNextInvoiceNumber(agencyId);

  // Line item ids are just local identifiers for React keys / editing —
  // they don't need to be globally unique the way the invoice number does.
  const lineItems: InvoiceLineItem[] = input.lineItems.map((item, i) => ({
    uid: `li_${Date.now()}_${i}`,
    ...item,
  }));
  const amount = calculateInvoiceTotal(lineItems);

  const docRef = await addDoc(collection(db, "invoices"), {
    agencyId,
    clientId: input.clientId,
    projectId: input.projectId ?? null,
    number,
    lineItems,
    amount,
    currency: input.currency ?? "USD",
    status: "draft",
    notes: input.notes ?? "",
    issuedDate: null,
    dueDate: Timestamp.fromDate(input.dueDate),
    paidDate: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    uid: docRef.id,
    clientUid: input.clientId,
    projectUid: input.projectId,
    number,
    lineItems,
    amount,
    currency: input.currency ?? "USD",
    status: "draft",
    notes: input.notes,
    dueDate: input.dueDate,
  };
}

/**
 * Commits the draft -> sent transition. `issuedDate` is passed in (rather
 * than stamped with serverTimestamp) so the date stored on the invoice is
 * exactly the date printed on the PDF that was delivered. The Firestore
 * rule for this branch only allows draft -> sent with
 * status/issuedDate/updatedAt changing, so a second call on an already-sent
 * invoice is rejected by the database as well as by the delivery guard.
 *
 * Do not call this directly from UI code: use deliverInvoice()
 * (lib/invoice-delivery.ts), which delivers first and commits second.
 */
export async function sendInvoice(
  invoice: Invoice,
  issuedDate: Date = new Date()
): Promise<Invoice> {
  await updateDoc(doc(db, "invoices", invoice.uid), {
    status: "sent",
    issuedDate: Timestamp.fromDate(issuedDate),
    updatedAt: serverTimestamp(),
  });

  return {
    ...invoice,
    status: "sent",
    issuedDate,
  };
}

export async function markInvoiceAsPaid(invoice: Invoice): Promise<Invoice> {
  await updateDoc(doc(db, "invoices", invoice.uid), {
    status: "paid",
    paidDate: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    ...invoice,
    status: "paid",
    paidDate: new Date(),
  };
}

// --- NEW: editing a draft's line items/dueDate/notes ---
// Only meaningful for status === "draft" — once sent, an invoice's
// billed amount shouldn't change retroactively. This mirrors
// send/markAsPaid's shape (take the current invoice, return the updated
// one) rather than createInvoice's shape (build from scratch), since
// we're patching an existing document, not creating one. No status
// guard here — same trust-the-caller style as the rest of this file;
// the invoice detail page only renders the edit form when status is
// "draft" in the first place.
export async function updateDraftInvoice(
  invoice: Invoice,
  input: UpdateInvoiceInput
): Promise<Invoice> {
  const updates: Record<string, any> = { updatedAt: serverTimestamp() };

  let lineItems = invoice.lineItems;
  let amount = invoice.amount;

  if (input.lineItems) {
    lineItems = input.lineItems.map((item, i) => ({
      uid: `li_${Date.now()}_${i}`,
      ...item,
    }));
    amount = calculateInvoiceTotal(lineItems);
    updates.lineItems = lineItems;
    updates.amount = amount;
  }

  if (input.dueDate !== undefined) {
    updates.dueDate = Timestamp.fromDate(input.dueDate);
  }

  if (input.notes !== undefined) {
    updates.notes = input.notes;
  }

  await updateDoc(doc(db, "invoices", invoice.uid), updates);

  return {
    ...invoice,
    lineItems,
    amount,
    dueDate: input.dueDate ?? invoice.dueDate,
    notes: input.notes ?? invoice.notes,
  };
}
