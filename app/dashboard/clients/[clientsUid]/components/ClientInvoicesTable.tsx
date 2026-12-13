// components/ClientInvoicesTable.tsx
"use client";

import { useMemo, useState } from "react";
import { Download, MoreHorizontal, Plus, Receipt, Search } from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/DropDownMenu";
import { Input } from "./ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/Table";
import { EmptyState } from "./EmptyState";
import { formatCurrency, formatDate } from "../lib/format";
import { describeSendError } from "../lib/invoice-delivery";
import {
  getInvoiceDisplayStatus,
  type InvoiceDisplayStatus,
} from "../lib/invoice-helpers";
import type { Invoice } from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

const STATUS_LABEL: Record<InvoiceDisplayStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  overdue: "Overdue",
  paid: "Paid",
};

// Reuses existing badge variants only — no bespoke colors introduced.
const STATUS_VARIANT: Record<
  InvoiceDisplayStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  draft: "outline",
  sent: "secondary",
  overdue: "destructive",
  paid: "default",
};

interface ClientInvoicesTableProps {
  invoices: Invoice[];
  permissions: ClientPagePermissions;
  onCreateInvoice?: () => void;
  /** Sends a draft invoice. May return a Promise. */
  onSendInvoice?: (invoice: Invoice) => void | Promise<void>;
  /** Marks a sent/overdue invoice as paid. May return a Promise. */
  onMarkAsPaid?: (invoice: Invoice) => void | Promise<void>;
}

export function ClientInvoicesTable({
  invoices,
  permissions,
  onCreateInvoice,
  onSendInvoice,
  onMarkAsPaid,
}: ClientInvoicesTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    InvoiceDisplayStatus | "all"
  >("all");
  const [pendingActionUid, setPendingActionUid] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const visibleInvoices = useMemo(() => {
    return invoices
      .filter((inv) => inv.number.toLowerCase().includes(search.toLowerCase()))
      .filter(
        (inv) =>
          statusFilter === "all" ||
          getInvoiceDisplayStatus(inv) === statusFilter
      );
  }, [invoices, search, statusFilter]);

  async function handleSend(invoice: Invoice) {
    setPendingActionUid(invoice.uid);
    setActionError(null);
    try {
      await onSendInvoice?.(invoice);
    } catch (err) {
      console.error("[ClientInvoicesTable] onSendInvoice failed:", err);
      setActionError(describeSendError(err));
    } finally {
      setPendingActionUid(null);
    }
  }

  async function handleMarkAsPaid(invoice: Invoice) {
    setPendingActionUid(invoice.uid);
    try {
      await onMarkAsPaid?.(invoice);
    } finally {
      setPendingActionUid(null);
    }
  }

  return (
    <div className="space-y-4 pt-4">
      {actionError ? (
        <p role="alert" className="text-sm text-danger">
          {actionError}
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Search invoices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) =>
              setStatusFilter(v as InvoiceDisplayStatus | "all")
            }
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {Object.entries(STATUS_LABEL).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" aria-hidden="true" />
            Export
          </Button>

          {permissions.canCreateInvoice && (
            <Button size="sm" onClick={onCreateInvoice}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Invoice
            </Button>
          )}
        </div>
      </div>

      {invoices.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No invoices yet"
          description="Invoices billed to this client will appear here."
          actionLabel={
            permissions.canCreateInvoice ? "Create Invoice" : undefined
          }
          onAction={permissions.canCreateInvoice ? onCreateInvoice : undefined}
        />
      ) : visibleInvoices.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching invoices"
          description="Try adjusting your search or filters."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Paid Date</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleInvoices.map((invoice) => {
                const displayStatus = getInvoiceDisplayStatus(invoice);
                const isPending = pendingActionUid === invoice.uid;
                return (
                  <TableRow key={invoice.uid}>
                    <TableCell className="font-medium text-foreground">
                      <div>{invoice.number}</div>
                      <div className="text-xs font-normal text-muted-foreground">
                        {invoice.lineItems.length}{" "}
                        {invoice.lineItems.length === 1 ? "item" : "items"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(invoice.amount, invoice.currency)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[displayStatus]}>
                        {STATUS_LABEL[displayStatus]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(invoice.issuedDate)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(invoice.dueDate)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(invoice.paidDate)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Invoice actions"
                            disabled={isPending}
                          >
                            <MoreHorizontal
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View</DropdownMenuItem>
                          <DropdownMenuItem>Download PDF</DropdownMenuItem>
                          {invoice.status === "draft" && (
                            <DropdownMenuItem
                              onClick={() => handleSend(invoice)}
                            >
                              Send Invoice
                            </DropdownMenuItem>
                          )}
                          {invoice.status === "sent" && (
                            <DropdownMenuItem
                              onClick={() => handleMarkAsPaid(invoice)}
                            >
                              Mark as Paid
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
