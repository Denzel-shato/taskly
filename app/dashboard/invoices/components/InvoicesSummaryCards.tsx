import type { InvoiceListItem } from "../../clients/[clientsUid]/types/invoice";
import styles from "./InvoicesList.module.css";

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export function InvoicesSummaryCards({
  invoices,
  asOf,
}: {
  invoices: InvoiceListItem[];
  asOf: number;
}) {
  const currency = invoices[0]?.currency ?? "USD";

  const outstanding = invoices
    .filter((invoice) => invoice.status === "sent")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  const totalPaid = invoices
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  const draftCount = invoices.filter(
    (invoice) => invoice.status === "draft"
  ).length;

  const overdueCount = invoices.filter(
    (invoice) =>
      invoice.status === "sent" && invoice.dueDate.getTime() < asOf
  ).length;

  const metrics = [
    {
      label: "Outstanding",
      value: formatCurrency(outstanding, currency),
    },
    {
      label: "Collected",
      value: formatCurrency(totalPaid, currency),
    },
    {
      label: "Drafts",
      value: String(draftCount),
    },
    {
      label: "Overdue",
      value: String(overdueCount),
    },
  ];

  return (
    <dl className={styles.summary}>
      {metrics.map((metric) => (
        <div className={styles.metric} key={metric.label}>
          <dt className={styles.metricLabel}>{metric.label}</dt>
          <dd className={styles.metricValue}>{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}
