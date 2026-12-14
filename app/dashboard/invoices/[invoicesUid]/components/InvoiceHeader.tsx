// app/dashboard/invoices/[invoicesUid]/components/InvoiceHeader.tsx

import Link from "next/link";
import { Badge } from "../../../clients/[clientsUid]/components/ui/Badge";
import { isInvoiceOverdue } from "../../../clients/[clientsUid]/lib/invoice-helpers";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import type {
  InvoiceClientRef,
  InvoiceProjectRef,
} from "../../../clients/[clientsUid]/types/invoice";

const STATUS_VARIANT: Record<
  "draft" | "sent" | "paid" | "overdue",
  "default" | "secondary" | "outline" | "success" | "warning" | "destructive"
> = {
  draft: "secondary",
  sent: "warning",
  paid: "success",
  overdue: "destructive",
};

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function InvoiceHeader({
  invoice,
  client,
  project,
}: {
  invoice: Invoice;
  client: InvoiceClientRef;
  project?: InvoiceProjectRef;
}) {
  const displayStatus = isInvoiceOverdue(invoice) ? "overdue" : invoice.status;

  return (
    <div className="taskly-agency-detail-heading space-y-2">
      <p className="taskly-eyebrow">Billing record</p>\n      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link
          href={`/dashboard/clients/${client.uid}`}
          className="hover:text-foreground"
        >
          {client.name}
          {client.company ? ` · ${client.company}` : ""}
        </Link>
        {project ? (
          <>
            <span>/</span>
            <Link
              href={`/dashboard/projects/${project.uid}`}
              className="hover:text-foreground"
            >
              {project.name}
            </Link>
          </>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {invoice.number}
        </h1>
        <Badge variant={STATUS_VARIANT[displayStatus]}>{displayStatus}</Badge>
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
        <span>{formatCurrency(invoice.amount, invoice.currency)}</span>
        <span>Due {formatDate(invoice.dueDate)}</span>
        {invoice.issuedDate ? (
          <span>Sent {formatDate(invoice.issuedDate)}</span>
        ) : null}
        {invoice.paidDate ? (
          <span>Paid {formatDate(invoice.paidDate)}</span>
        ) : null}
      </div>
    </div>
  );
}
