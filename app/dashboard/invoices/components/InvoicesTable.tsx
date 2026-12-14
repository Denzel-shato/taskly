"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { StatusTag } from "@/app/components/taskly/primitives/StatusTag";
import type {
  InvoiceListItem,
  InvoiceStatus,
} from "../../clients/[clientsUid]/types/invoice";
import styles from "./InvoicesList.module.css";

type DisplayStatus = InvoiceStatus | "overdue";
type SortField = "number" | "clientName" | "amount" | "status" | "dueDate";
type SortDirection = "asc" | "desc";

const STATUS_SORT_RANK: Record<DisplayStatus, number> = {
  draft: 0,
  sent: 1,
  overdue: 2,
  paid: 3,
};

const COLUMNS: Array<{ field: SortField; label: string }> = [
  { field: "number", label: "Invoice" },
  { field: "clientName", label: "Client" },
];

const COLUMNS_AFTER_PROJECT: Array<{ field: SortField; label: string }> = [
  { field: "amount", label: "Amount" },
  { field: "status", label: "Status" },
  { field: "dueDate", label: "Due date" },
];

function displayStatus(invoice: InvoiceListItem, asOf: number): DisplayStatus {
  if (invoice.status === "sent" && invoice.dueDate.getTime() < asOf) {
    return "overdue";
  }
  return invoice.status;
}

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

function SortableHeader({
  field,
  label,
  sortField,
  sortDirection,
  onSort,
}: {
  field: SortField;
  label: string;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}) {
  const active = sortField === field;

  return (
    <th
      scope="col"
      aria-sort={
        active
          ? sortDirection === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={styles.sortButton}
        aria-label={`Sort by ${label}`}
      >
        {label}
        {active ? (
          sortDirection === "asc" ? (
            <ArrowUp size={13} aria-hidden="true" />
          ) : (
            <ArrowDown size={13} aria-hidden="true" />
          )
        ) : (
          <ArrowUpDown size={13} aria-hidden="true" />
        )}
      </button>
    </th>
  );
}

export function InvoicesTable({
  invoices,
  asOf,
}: {
  invoices: InvoiceListItem[];
  asOf: number;
}) {
  const [sortField, setSortField] = useState<SortField>("dueDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  function handleSort(field: SortField) {
    if (field === sortField) {
      setSortDirection((previous) =>
        previous === "asc" ? "desc" : "asc"
      );
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  }

  const sortedInvoices = useMemo(() => {
    const sorted = [...invoices].sort((a, b) => {
      switch (sortField) {
        case "number":
          return a.number.localeCompare(b.number);
        case "clientName":
          return a.clientName.localeCompare(b.clientName);
        case "amount":
          return a.amount - b.amount;
        case "status":
          return (
            STATUS_SORT_RANK[displayStatus(a, asOf)] -
            STATUS_SORT_RANK[displayStatus(b, asOf)]
          );
        case "dueDate":
          return a.dueDate.getTime() - b.dueDate.getTime();
        default:
          return 0;
      }
    });

    return sortDirection === "asc" ? sorted : sorted.reverse();
  }, [invoices, sortField, sortDirection, asOf]);

  return (
    <section className={styles.register} aria-labelledby="invoice-register-title">
      <header className={styles.registerHeader}>
        <div>
          <p className="taskly-eyebrow">Billing records</p>
          <h2 id="invoice-register-title">All invoices</h2>
        </div>
        <div className={styles.registerTools}>
          <p className={styles.recordCount}>
            {invoices.length} {invoices.length === 1 ? "record" : "records"}
          </p>
          <label className={styles.mobileSort}>
            <span>Sort by</span>
            <select
              aria-label="Sort invoices by"
              value={sortField}
              onChange={(event) => {
                setSortField(event.target.value as SortField);
                setSortDirection("asc");
              }}
            >
              <option value="dueDate">Due date</option>
              <option value="number">Invoice</option>
              <option value="clientName">Client</option>
              <option value="amount">Amount</option>
              <option value="status">Status</option>
            </select>
          </label>
        </div>
      </header>

      {invoices.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No invoices yet</p>
          <span>Invoices created for your clients will appear here.</span>
        </div>
      ) : (
        <>
          <div className={styles.desktopTable}>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="Invoice register"
              tabIndex={0}
            >
              <table className={styles.table}>
                <caption className="taskly-sr-only">
                  Invoice number, client, project, amount, status and due date.
                </caption>
                <thead>
                  <tr>
                    {COLUMNS.map((column) => (
                      <SortableHeader
                        key={column.field}
                        field={column.field}
                        label={column.label}
                        sortField={sortField}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                      />
                    ))}
                    <th scope="col">Project</th>
                    {COLUMNS_AFTER_PROJECT.map((column) => (
                      <SortableHeader
                        key={column.field}
                        field={column.field}
                        label={column.label}
                        sortField={sortField}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                      />
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedInvoices.map((invoice) => {
                    const status = displayStatus(invoice, asOf);

                    return (
                      <tr key={invoice.uid}>
                        <td>
                          <Link
                            href={"/dashboard/invoices/" + invoice.uid}
                            className={styles.invoiceNumber}
                          >
                            {invoice.number}
                          </Link>
                        </td>
                        <td>
                          <Link
                            href={"/dashboard/clients/" + invoice.clientUid}
                            className={styles.clientLink}
                          >
                            {invoice.clientName}
                          </Link>
                        </td>
                        <td className={styles.projectCell}>
                          {invoice.projectUid ? (
                            <Link href={"/dashboard/projects/" + invoice.projectUid}>
                              {invoice.projectName ?? "Untitled project"}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className={styles.amountCell}>
                          {formatCurrency(invoice.amount, invoice.currency)}
                        </td>
                        <td>
                          <StatusTag status={status} />
                        </td>
                        <td className={styles.dateCell}>
                          {formatDate(invoice.dueDate)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className={styles.mobileList} role="list" aria-label="Invoice register">
            {sortedInvoices.map((invoice) => {
              const status = displayStatus(invoice, asOf);

              return (
                <article className={styles.mobileInvoice} role="listitem" key={invoice.uid}>
                  <div className={styles.mobileInvoiceTop}>
                    <Link
                      href={"/dashboard/invoices/" + invoice.uid}
                      className={styles.invoiceNumber}
                    >
                      {invoice.number}
                    </Link>
                    <StatusTag status={status} />
                  </div>
                  <Link
                    href={"/dashboard/clients/" + invoice.clientUid}
                    className={styles.clientLink}
                  >
                    {invoice.clientName}
                  </Link>
                  {invoice.projectUid ? (
                    <Link
                      href={"/dashboard/projects/" + invoice.projectUid}
                      className={styles.mobileProject}
                    >
                      {invoice.projectName ?? "Untitled project"}
                    </Link>
                  ) : null}
                  <div className={styles.mobileInvoiceBottom}>
                    <strong>{formatCurrency(invoice.amount, invoice.currency)}</strong>
                    <span>Due {formatDate(invoice.dueDate)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
