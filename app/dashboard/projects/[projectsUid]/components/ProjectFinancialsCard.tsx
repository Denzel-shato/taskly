"use client";

// app/dashboard/projects/[projectsUid]/components/ProjectFinancialsCard.tsx
//
// Uses getInvoiceDisplayStatus from lib/invoice-helpers.ts rather than
// trusting invoice.status directly, since "overdue" is a derived display
// state (sent + past due), never stored.
//
// UPDATED: added a "New invoice" button that opens the real
// CreateInvoiceDialog (from the client page) with projectId set, so
// invoices created here bill this project specifically rather than the
// client generally. agencyId is read from the signed-in profile — same
// "agencyId === the signed-in user's uid" convention used throughout
// (see get-projects-list.ts).
//
// UPDATED AGAIN: added a per-invoice "Send" action for drafts, wired to
// onSendInvoice (ProjectDetailClient.handleSendInvoice ->
// sendInvoiceNotification). Only shown for draft invoices — sent/paid/
// overdue invoices have already gone out or been settled, so re-sending
// isn't offered here. sendingId tracks which single invoice is in
// flight so only that row's button disables, and a per-row error is
// kept local rather than surfaced as a page-level toast, since it maps
// directly to the row the user just clicked.

import { useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Badge } from "../../../clients/[clientsUid]/components/ui/Badge";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { getInvoiceDisplayStatus } from "../../../clients/[clientsUid]/lib/invoice-helpers";
import { CreateInvoiceDialog } from "../../../clients/[clientsUid]/components/CreateInvoiceDialog";
import type {
  FinancialSummary,
  Invoice,
} from "../../../clients/[clientsUid]/types/client";

const STATUS_VARIANT: Record<
  ReturnType<typeof getInvoiceDisplayStatus>,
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

export function ProjectFinancialsCard({
  clientUid,
  projectUid,
  financials,
  invoices,
  onInvoiceCreated,
  onSendInvoice,
}: {
  clientUid: string;
  projectUid: string;
  financials: FinancialSummary;
  invoices: Invoice[];
  onInvoiceCreated: (invoice: Invoice) => void;
  onSendInvoice: (invoice: Invoice) => Promise<void>;
}) {
  const profile = useAuthstore((state) => state.profile);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sendError, setSendError] = useState<{
    id: string;
    message: string;
  } | null>(null);

  async function handleSend(invoice: Invoice) {
    setSendError(null);
    setSendingId(invoice.uid);
    try {
      await onSendInvoice(invoice);
    } catch (err) {
      console.error("[ProjectFinancialsCard] onSendInvoice failed:", err);
      setSendError({
        id: invoice.uid,
        message: "Couldn't send this invoice. Try again.",
      });
    } finally {
      setSendingId(null);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Financials</CardTitle>
        {profile?.uid ? (
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            New invoice
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Invoiced</p>
            <p className="font-medium">
              {formatCurrency(financials.totalInvoiced, financials.currency)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Paid</p>
            <p className="font-medium">
              {formatCurrency(financials.totalPaid, financials.currency)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Outstanding</p>
            <p className="font-medium">
              {formatCurrency(financials.outstanding, financials.currency)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Avg. invoice</p>
            <p className="font-medium">
              {formatCurrency(financials.averageInvoice, financials.currency)}
            </p>
          </div>
        </div>

        {invoices.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No invoices for this project yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {invoices.map((invoice) => {
              const displayStatus = getInvoiceDisplayStatus(invoice);
              const isSending = sendingId === invoice.uid;
              const rowError =
                sendError?.id === invoice.uid ? sendError.message : null;

              return (
                <li
                  key={invoice.uid}
                  className="rounded-md border border-border px-3 py-2 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span>{invoice.number}</span>
                    <div className="flex items-center gap-2">
                      <span>
                        {formatCurrency(invoice.amount, invoice.currency)}
                      </span>
                      <Badge variant={STATUS_VARIANT[displayStatus]}>
                        {displayStatus}
                      </Badge>
                      {displayStatus === "draft" && profile?.uid ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isSending}
                          onClick={() => handleSend(invoice)}
                        >
                          {isSending ? "Sending…" : "Send"}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  {rowError ? (
                    <p className="mt-1 text-xs text-danger">{rowError}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      {profile?.uid ? (
        <CreateInvoiceDialog
          clientId={clientUid}
          agencyId={profile.uid}
          projectId={projectUid}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onCreated={onInvoiceCreated}
        />
      ) : null}
    </Card>
  );
}
