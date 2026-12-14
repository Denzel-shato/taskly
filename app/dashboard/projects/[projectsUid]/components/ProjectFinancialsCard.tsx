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
// UPDATED AGAIN: added onSendInvoice + a per-row "Send" button on draft
// invoices, so a draft created for this project can be sent without
// leaving the project page — same sendInvoiceViaChat() flow as the
// invoice detail page's InvoiceActionsCard, just triggered from here.
// The actual PDF-generation/chat-posting/status-flip logic stays owned
// by the caller (ProjectDetailClient) via this prop, same delegation
// pattern as onInvoiceCreated — this card only renders the button and
// tracks its own per-row pending/error state.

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
import { describeSendError } from "../../../clients/[clientsUid]/lib/invoice-delivery";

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
  const [sendingUid, setSendingUid] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const canEdit = profile?.uid && profile.accountType === "agency";


  async function handleSend(invoice: Invoice) {
    setSendingUid(invoice.uid);
    setSendError(null);
    try {
      await onSendInvoice(invoice);
    } catch (err) {
      console.error("[ProjectFinancialsCard] onSendInvoice failed:", err);
      setSendError(describeSendError(err));
    } finally {
      setSendingUid(null);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Financials</CardTitle>
        {canEdit ? (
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

        {sendError ? <p className="text-sm text-danger">{sendError}</p> : null}

        {invoices.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No invoices for this project yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {invoices.map((invoice) => {
              const displayStatus = getInvoiceDisplayStatus(invoice);
              const isSending = sendingUid === invoice.uid;
              return (
                <li
                  key={invoice.uid}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
                >
                  <span>{invoice.number}</span>
                  <div className="flex items-center gap-2">
                    <span>
                      {formatCurrency(invoice.amount, invoice.currency)}
                    </span>
                    <Badge variant={STATUS_VARIANT[displayStatus]}>
                      {displayStatus}
                    </Badge>
                    {canEdit && invoice.status === "draft" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSend(invoice)}
                        disabled={isSending}
                      >
                        {isSending ? "Sending…" : "Send"}
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      {canEdit ? (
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
