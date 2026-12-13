"use client";

// app/dashboard/invoices/[invoicesUid]/components/InvoiceActionsCard.tsx
//
// UPDATED: "Send invoice" now generates a PDF and posts it into the real
// agency <-> client chat via sendInvoiceViaChat() (which itself reuses
// the real sendMessage() and sendInvoice()), instead of just flipping
// the status. markInvoiceAsPaid is untouched — reused directly as before.

import { useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card,
  CardContent,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { markInvoiceAsPaid } from "../../../clients/[clientsUid]/lib/invoice-mutations";
import { sendInvoiceViaChat } from "../lib/send-invoice-via-chat";
import { describeSendError } from "../../../clients/[clientsUid]/lib/invoice-delivery";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import type { InvoiceClientRef } from "../../../clients/[clientsUid]/types/invoice";

export function InvoiceActionsCard({
  invoice,
  client,
  agencyId,
  onUpdated,
}: {
  invoice: Invoice;
  client: InvoiceClientRef;
  agencyId: string;
  onUpdated: (patch: Partial<Invoice>) => void;
}) {
  const profile = useAuthstore((state) => state.profile);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSend() {
    if (!profile) return;
    setPending(true);
    setError(null);
    try {
      const updated = await sendInvoiceViaChat(
        invoice,
        client,
        agencyId,
        // MessageSender — no avatar field exists on Profile today.
        { uid: profile.uid, name: profile.fullName, avatarUrl: null }
      );
      onUpdated(updated);
    } catch (err) {
      console.error("[InvoiceActionsCard] sendInvoiceViaChat failed:", err);
      setError(describeSendError(err));
    } finally {
      setPending(false);
    }
  }

  async function handleMarkPaid() {
    setPending(true);
    setError(null);
    try {
      const updated = await markInvoiceAsPaid(invoice);
      onUpdated(updated);
    } catch (err) {
      console.error("[InvoiceActionsCard] markInvoiceAsPaid failed:", err);
      setError("Couldn't mark this invoice as paid. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (invoice.status === "paid") {
    return null;
  }

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
        <div>
          {error ? (
            <p className="text-sm text-danger">{error}</p>
          ) : (
            <p className="text-sm text-muted-foreground">
              {invoice.status === "draft"
                ? "This invoice hasn't been sent to the client yet."
                : "Waiting on payment from the client."}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {invoice.status === "draft" ? (
            <Button onClick={handleSend} disabled={pending || !profile}>
              {pending ? "Sending…" : "Send invoice"}
            </Button>
          ) : (
            <Button onClick={handleMarkPaid} disabled={pending}>
              {pending ? "Saving…" : "Mark as paid"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
