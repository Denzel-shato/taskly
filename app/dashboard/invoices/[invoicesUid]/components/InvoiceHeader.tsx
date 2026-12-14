import Link from "next/link";
import { StatusTag } from "@/app/components/taskly/primitives/StatusTag";
import { getInvoiceDisplayStatus } from "../../../clients/[clientsUid]/lib/invoice-helpers";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import type { InvoiceClientRef } from "../../../clients/[clientsUid]/types/invoice";
import styles from "./InvoiceDetail.module.css";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function InvoiceHeader({ invoice, client }: { invoice: Invoice; client: InvoiceClientRef }) {
  const displayStatus = getInvoiceDisplayStatus(invoice);
  return (
    <header className={styles.header}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link href="/dashboard/invoices">Invoices</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/dashboard/clients/${client.uid}`}>{client.name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{invoice.number}</span>
      </nav>
      <div className={styles.headingRow}>
        <div className={styles.headingGroup}>
          <p className={styles.eyebrow}>Invoice</p>
          <h1>{invoice.number}</h1>
        </div>
        <StatusTag status={displayStatus} />
      </div>
      <dl className={styles.dateMeta}>
        {invoice.issuedDate ? <div><dt>Issued</dt><dd>{formatDate(invoice.issuedDate)}</dd></div> : null}
        {invoice.status !== "draft" ? <div><dt>Due date</dt><dd>{formatDate(invoice.dueDate)}</dd></div> : null}
        {invoice.paidDate ? <div><dt>Paid</dt><dd>{formatDate(invoice.paidDate)}</dd></div> : null}
      </dl>
    </header>
  );
}
