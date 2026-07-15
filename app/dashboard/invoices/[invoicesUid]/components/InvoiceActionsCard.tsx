"use client";

// app/dashboard/invoices/[invoicesUid]/components/InvoiceActionsCard.tsx
//
// Reuses sendInvoice/markInvoiceAsPaid directly from invoice-mutations.ts
// rather than writing parallel versions — these are your real functions,
// already used elsewhere (presumably the client profile page).

import { useState } from "react";
import {
  Card,
  CardContent,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import {
  sendInvoice,
  markInvoiceAsPaid,
} from "../../../clients/[clientsUid]/lib/invoice-mutations";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";

export function InvoiceActionsCard({
  invoice,
  onUpdated,
}: {
  invoice: Invoice;
  onUpdated: (patch: Partial<Invoice>) => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSend() {
    setPending(true);
    setError(null);
    try {
      const updated = await sendInvoice(invoice);
      onUpdated(updated);
    } catch (err) {
      console.error("[InvoiceActionsCard] sendInvoice failed:", err);
      setError("Couldn't send this invoice. Please try again.");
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
            <Button onClick={handleSend} disabled={pending}>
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
