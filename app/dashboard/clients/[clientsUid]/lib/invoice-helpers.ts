// lib/invoice-helpers.ts
//
// "Overdue" is deliberately not a stored status — it's just "sent" +
// past due date, computed here so it's always accurate without a
// scheduled job flipping statuses at midnight.

import type { Invoice, InvoiceStatus } from "../types/client";
import { total as moneyTotal } from "./money";

export type InvoiceDisplayStatus = InvoiceStatus | "overdue";

export function isInvoiceOverdue(invoice: Invoice): boolean {
  return invoice.status === "sent" && invoice.dueDate.getTime() < Date.now();
}


export function getInvoiceDisplayStatus(
  invoice: Invoice
): InvoiceDisplayStatus {
  return isInvoiceOverdue(invoice) ? "overdue" : invoice.status;
}

/** Exact total: each line is rounded to the currency's minor unit, then
 *  summed in integer minor units (see lib/money.ts). */
export function calculateInvoiceTotal(
  lineItems: Array<{ quantity: number; unitPrice: number }>,
  currency = "USD"
): number {
  return moneyTotal(lineItems, currency);
}
