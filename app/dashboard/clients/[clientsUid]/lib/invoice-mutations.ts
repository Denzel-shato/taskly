// lib/invoice-mutations.ts
//
// Temporary mock mutation layer. Replace createInvoice's body with a real
// Firestore write, e.g.:
//
//   const number = await getNextInvoiceNumber(agencyId); // e.g. via a counter doc
//   const lineItems = input.lineItems.map((item) => ({ uid: crypto.randomUUID(), ...item }));
//   await addDoc(collection(db, "invoices"), {
//     agencyId,
//     clientId: input.clientId,
//     number,
//     lineItems,
//     amount: calculateInvoiceTotal(lineItems), // computed server-side — never trust a client-sent total
//     currency: input.currency ?? "USD",
//     status: "draft",
//     notes: input.notes ?? "",
//     issuedDate: null,
//     dueDate: Timestamp.fromDate(input.dueDate),
//     paidDate: null,
//     createdAt: serverTimestamp(),
//     updatedAt: serverTimestamp(),
//   });
//
// sendInvoice/markInvoiceAsPaid would become real updateDoc calls the
// same way updateClient did.

import { calculateInvoiceTotal } from "./invoice-helpers";
import type { Invoice, InvoiceLineItem } from "../types/client";
import type { CreateInvoiceInput } from "../types/invoice";

let mockInvoiceCounter = 1063;
let mockLineItemCounter = 0;

export async function createInvoice(
  input: CreateInvoiceInput
): Promise<Invoice> {
  // Simulates network latency so the dialog's saving state is visible.
  await new Promise((resolve) => setTimeout(resolve, 400));

  const lineItems: InvoiceLineItem[] = input.lineItems.map((item) => {
    mockLineItemCounter += 1;
    return { uid: `li_${mockLineItemCounter}`, ...item };
  });

  mockInvoiceCounter += 1;

  return {
    uid: `inv_${mockInvoiceCounter}`,
    clientUid: input.clientId,
    number: `INV-${mockInvoiceCounter}`,
    lineItems,
    amount: calculateInvoiceTotal(lineItems),
    currency: input.currency ?? "USD",
    status: "draft",
    notes: input.notes,
    dueDate: input.dueDate,
  };
}

/** Sends a draft invoice — flips status to "sent" and stamps issuedDate. */
export async function sendInvoice(invoice: Invoice): Promise<Invoice> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    ...invoice,
    status: "sent",
    issuedDate: new Date(),
  };
}

export async function markInvoiceAsPaid(invoice: Invoice): Promise<Invoice> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    ...invoice,
    status: "paid",
    paidDate: new Date(),
  };
}
