// lib/invoice-helpers.ts
//
// "Overdue" is deliberately not a stored status — it's just "sent" +
// past due date, computed here so it's always accurate without a
// scheduled job flipping statuses at midnight.

import type { Invoice, InvoiceStatus } from "../types/client";

export type InvoiceDisplayStatus = InvoiceStatus | "overdue";

export function isInvoiceOverdue(invoice: Invoice): boolean {
  return invoice.status === "sent" && invoice.dueDate.getTime() < Date.now();
}


export function getInvoiceDisplayStatus(
  invoice: Invoice
): InvoiceDisplayStatus {
  return isInvoiceOverdue(invoice) ? "overdue" : invoice.status;
}

export function calculateInvoiceTotal(
  lineItems: Array<{ quantity: number; unitPrice: number }>
): number {
  return lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
}
