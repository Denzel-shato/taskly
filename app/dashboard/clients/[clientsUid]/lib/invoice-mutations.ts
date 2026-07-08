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
import type { CreateInvoiceInput } from "../types/invoice";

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
    number,
    lineItems,
    amount,
    currency: input.currency ?? "USD",
    status: "draft",
    notes: input.notes,
    dueDate: input.dueDate,
  };
}

export async function sendInvoice(invoice: Invoice): Promise<Invoice> {
  await updateDoc(doc(db, "invoices", invoice.uid), {
    status: "sent",
    issuedDate: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    ...invoice,
    status: "sent",
    issuedDate: new Date(),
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
