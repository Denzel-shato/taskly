"use client";

// app/dashboard/invoices/components/InvoicesTable.tsx
//
// NEW — no reference file existed (same situation as
// InvoicesSummaryCards.tsx). Built to match the established card/table
// styling rather than mirroring an unseen ProjectsTable.tsx.
//
// UPDATED: added click-to-sort on column headers. Sorting is done
// client-side against the already-fetched list rather than adding an
// orderBy to get-invoices-list.ts's Firestore query — the list is
// already fully fetched for the summary cards' totals, so re-sorting a
// small in-memory array is simpler than re-querying per sort change.
// Default: due date, soonest first.

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import { Badge } from "../../clients/[clientsUid]/components/ui/Badge";
import type {
  InvoiceListItem,
  InvoiceStatus,
} from "../../clients/[clientsUid]/types/invoice";

type DisplayStatus = InvoiceStatus | "overdue";

function displayStatus(invoice: InvoiceListItem): DisplayStatus {
  if (invoice.status === "sent" && invoice.dueDate.getTime() < Date.now()) {
    return "overdue";
  }
  return invoice.status;
}

const STATUS_VARIANT: Record<
  DisplayStatus,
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

type SortField = "number" | "clientName" | "amount" | "status" | "dueDate";
type SortDirection = "asc" | "desc";

const STATUS_SORT_RANK: Record<DisplayStatus, number> = {
  draft: 0,
  sent: 1,
  overdue: 2,
  paid: 3,
};

const COLUMNS: Array<{ field: SortField; label: string }> = [
  { field: "number", label: "Number" },
  { field: "clientName", label: "Client" },
];

const COLUMNS_AFTER_PROJECT: Array<{ field: SortField; label: string }> = [
  { field: "amount", label: "Amount" },
  { field: "status", label: "Status" },
  { field: "dueDate", label: "Due" },
];

function SortableHeader({
  col,
  sortField,
  sortDirection,
  onSort,
}: {
  col: { field: SortField; label: string };
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}) {
  return (
    <th className="px-4 py-3 font-medium">
      <button
        type="button"
        onClick={() => onSort(col.field)}
        className="inline-flex items-center gap-1 hover:text-foreground"
      >
        {col.label}
        {sortField === col.field ? (
          sortDirection === "asc" ? (
            <ArrowUp className="h-3.5 w-3.5" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5" />
          )
        ) : (
          <ArrowUpDown className="h-3.5 w-3.5 opacity-30" />
        )}
      </button>
    </th>
  );
}

export function InvoicesTable({ invoices }: { invoices: InvoiceListItem[] }) {
  const [sortField, setSortField] = useState<SortField>("dueDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  function handleSort(field: SortField) {
    if (field === sortField) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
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
            STATUS_SORT_RANK[displayStatus(a)] -
            STATUS_SORT_RANK[displayStatus(b)]
          );
        case "dueDate":
          return a.dueDate.getTime() - b.dueDate.getTime();
        default:
          return 0;
      }
    });
    return sortDirection === "asc" ? sorted : sorted.reverse();
  }, [invoices, sortField, sortDirection]);

  if (invoices.length === 0) {
    return (
      <Card className="taskly-agency-invoice-table-wrap">
        <CardContent className="py-12 text-center">
          <p className="text-sm text-muted-foreground">No invoices yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="taskly-agency-invoice-table-wrap">
      <CardContent className="p-0">
        <table className="taskly-agency-invoice-table w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              {COLUMNS.map((col) => (
                <SortableHeader
                  key={col.field}
                  col={col}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                />
              ))}
              <th className="px-4 py-3 font-medium">Project</th>
              {COLUMNS_AFTER_PROJECT.map((col) => (
                <SortableHeader
                  key={col.field}
                  col={col}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedInvoices.map((invoice) => (
              <tr
                key={invoice.uid}
                className="border-b border-border last:border-b-0"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/invoices/${invoice.uid}`}
                    className="font-medium text-foreground hover:underline"
                  >
                    {invoice.number}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/clients/${invoice.clientUid}`}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
                    {invoice.clientName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {invoice.projectUid ? (
                    <Link
                      href={`/dashboard/projects/${invoice.projectUid}`}
                      className="hover:text-foreground hover:underline"
                    >
                      {invoice.projectName ?? "Untitled project"}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3">
                  {formatCurrency(invoice.amount, invoice.currency)}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={STATUS_VARIANT[displayStatus(invoice)]}>
                    {displayStatus(invoice)}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(invoice.dueDate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
