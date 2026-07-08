// lib/derive.ts
//
// Both getClientProfile (initial server fetch) and ClientProfileClient
// (recompute after create/send/pay) need these — kept in one place so
// they can't drift out of sync with each other.

import type {
  ClientProject,
  Invoice,
  ProjectProgressSummary,
  FinancialSummary,
} from "../types/client";

export function computeProjectProgress(
  projects: ClientProject[]
): ProjectProgressSummary {
  return {
    completed: projects.filter((p) => p.status === "completed").length,
    inProgress: projects.filter((p) => p.status === "in_progress").length,
    upcoming: projects.filter((p) => p.status === "upcoming").length,
    cancelled: projects.filter((p) => p.status === "cancelled").length,
  };
}

// Drafts don't count toward totalInvoiced yet since they haven't actually
// been billed to the client — only "sent" and "paid" invoices are real
// charges. "Outstanding" is anything sent but not yet paid (including
// what the table displays as "Overdue", since overdue is just sent+late).
export function computeFinancials(invoices: Invoice[]): FinancialSummary {
  const billedInvoices = invoices.filter((inv) => inv.status !== "draft");
  const currency = invoices[0]?.currency ?? "USD";
  const totalInvoiced = billedInvoices.reduce(
    (sum, inv) => sum + inv.amount,
    0
  );
  const paidInvoices = invoices.filter((inv) => inv.status === "paid");
  const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const outstanding = invoices
    .filter((inv) => inv.status === "sent")
    .reduce((sum, inv) => sum + inv.amount, 0);
  const averageInvoice =
    billedInvoices.length > 0 ? totalInvoiced / billedInvoices.length : 0;
  const lastPaymentDate = paidInvoices
    .map((inv) => inv.paidDate)
    .filter((d): d is Date => Boolean(d))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  return {
    totalInvoiced,
    totalPaid,
    outstanding,
    averageInvoice,
    lastPaymentDate,
    currency,
  };
}
