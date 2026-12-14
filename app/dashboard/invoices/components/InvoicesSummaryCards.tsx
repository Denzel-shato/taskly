// app/dashboard/invoices/components/InvoicesSummaryCards.tsx
//
// NEW — no reference file for this existed. ProjectsSummaryCards.tsx was
// only ever imported by ProjectsListClient.tsx, never shown to me, so
// this is built from scratch rather than mirrored. Swap for your real
// one if it already exists.
//
// Overdue check is inlined (status === "sent" && dueDate < now) rather
// than reusing isInvoiceOverdue from invoice-helpers.ts, since that
// function's parameter type is the full Invoice shape and InvoiceListItem
// doesn't structurally satisfy it (no lineItems/notes) — same logic,
// just re-expressed against the row shape.

import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import type { InvoiceListItem } from "../../clients/[clientsUid]/types/invoice";

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export function InvoicesSummaryCards({
  invoices,
}: {
  invoices: InvoiceListItem[];
}) {
  const currency = invoices[0]?.currency ?? "USD";

  const outstanding = invoices
    .filter((inv) => inv.status === "sent")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const totalPaid = invoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const draftCount = invoices.filter((inv) => inv.status === "draft").length;

  const overdueCount = invoices.filter(
    (inv) => inv.status === "sent" && inv.dueDate.getTime() < Date.now()
  ).length;

  const cards = [
    { label: "Outstanding", value: formatCurrency(outstanding, currency) },
    { label: "Paid", value: formatCurrency(totalPaid, currency) },
    { label: "Drafts", value: String(draftCount) },
    { label: "Overdue", value: String(overdueCount) },
  ];

  return (
    <div className="taskly-agency-invoice-stats grid grid-cols-2 gap-4 sm:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="taskly-agency-invoice-stat">
          <CardContent className="space-y-1 pt-6">
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="text-2xl font-semibold tracking-tight">
              {card.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
