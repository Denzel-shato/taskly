"use client";

// app/dashboard/invoices/[invoicesUid]/components/InvoiceLineItemsCard.tsx
//
// Read-only for sent/paid invoices (the billed amount shouldn't change
// retroactively). Editable for drafts via updateDraftInvoice — the new
// function added to invoice-mutations.ts alongside this route.

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { updateDraftInvoice } from "../../../clients/[clientsUid]/lib/invoice-mutations";
import { calculateInvoiceTotal } from "../../../clients/[clientsUid]/lib/invoice-helpers";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";

type DraftLineItem = {
  description: string;
  quantity: number;
  unitPrice: number;
};

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export function InvoiceLineItemsCard({
  invoice,
  onUpdated,
}: {
  invoice: Invoice;
  onUpdated: (patch: Partial<Invoice>) => void;
}) {
  const isDraft = invoice.status === "draft";

  const [items, setItems] = useState<DraftLineItem[]>(
    invoice.lineItems.map((li) => ({
      description: li.description,
      quantity: li.quantity,
      unitPrice: li.unitPrice,
    }))
  );
  const [notes, setNotes] = useState(invoice.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = calculateInvoiceTotal(items);

  function updateItem(index: number, patch: Partial<DraftLineItem>) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      { description: "", quantity: 1, unitPrice: 0 },
    ]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const updated = await updateDraftInvoice(invoice, {
        lineItems: items,
        notes,
      });
      onUpdated(updated);
    } catch (err) {
      console.error("[InvoiceLineItemsCard] updateDraftInvoice failed:", err);
      setError("Couldn't save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!isDraft) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Line items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {invoice.lineItems.map((li) => (
            <div
              key={li.uid}
              className="flex items-center justify-between text-sm"
            >
              <span>
                {li.description}{" "}
                <span className="text-muted-foreground">× {li.quantity}</span>
              </span>
              <span>
                {formatCurrency(li.quantity * li.unitPrice, invoice.currency)}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-border pt-3 text-sm font-medium">
            <span>Total</span>
            <span>{formatCurrency(invoice.amount, invoice.currency)}</span>
          </div>
          {invoice.notes ? (
            <p className="whitespace-pre-wrap border-t border-border pt-3 text-sm text-muted-foreground">
              {invoice.notes}
            </p>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Line items</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Description"
                value={item.description}
                onChange={(e) =>
                  updateItem(index, { description: e.target.value })
                }
              />
              <input
                type="number"
                min={0}
                className="w-20 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={item.quantity}
                onChange={(e) =>
                  updateItem(index, { quantity: Number(e.target.value) })
                }
              />
              <input
                type="number"
                min={0}
                step="0.01"
                className="w-28 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={item.unitPrice}
                onChange={(e) =>
                  updateItem(index, { unitPrice: Number(e.target.value) })
                }
              />
              <span className="w-24 text-right text-sm text-muted-foreground">
                {formatCurrency(
                  item.quantity * item.unitPrice,
                  invoice.currency
                )}
              </span>
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="text-xs text-muted-foreground hover:text-danger"
              >
                Remove
              </button>
            </div>
          ))}
          <Button variant="outline" onClick={addItem} type="button">
            Add line item
          </Button>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3 text-sm font-medium">
          <span>Total</span>
          <span>{formatCurrency(total, invoice.currency)}</span>
        </div>

        <textarea
          className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm"
          rows={3}
          placeholder="Notes (payment terms, thank-you note)…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
