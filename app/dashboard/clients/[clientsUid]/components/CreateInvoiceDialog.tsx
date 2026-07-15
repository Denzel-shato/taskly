"use client";

// components/CreateInvoiceDialog.tsx
//
// Create Invoice dialog. clientId is fixed to the client whose profile
// page this was opened from. Line items sum to a total automatically —
// there is no manual total field. Always creates as "draft"; sending is
// a separate action (see the invoice table's "Send Invoice" item).
//
// UPDATED: added an optional `projectId` prop so this same dialog can be
// opened from a project's own page (invoice bills a specific project)
// as well as the client page (invoice bills the client generally).
// Defaults to undefined, so every existing call site that doesn't pass
// it behaves exactly as before.

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/Dialog";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Textarea } from "./ui/TextArea";
import { Label } from "./ui/Label";
import { createInvoice } from "../lib/invoice-mutations";
import { formatCurrency } from "../lib/format";
import type { CreateInvoiceInput } from "../types/invoice";
import type { Invoice } from "../types/client";

interface CreateInvoiceDialogProps {
  clientId: string;
  agencyId: string;
  /** Set when this dialog is opened from a project's own page — bills
   *  the invoice to that project specifically rather than the client
   *  generally. Omit (or leave undefined) for the client-page usage. */
  projectId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (invoice: Invoice) => void;
}

interface DraftLineItem {
  key: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

let draftKeyCounter = 0;
function newDraftLineItem(): DraftLineItem {
  draftKeyCounter += 1;
  return {
    key: `row_${draftKeyCounter}`,
    description: "",
    quantity: "1",
    unitPrice: "",
  };
}

export function CreateInvoiceDialog({
  clientId,
  agencyId,
  projectId,
  open,
  onOpenChange,
  onCreated,
}: CreateInvoiceDialogProps) {
  const [lineItems, setLineItems] = useState<DraftLineItem[]>([
    newDraftLineItem(),
  ]);
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = lineItems.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);

  function updateLineItem(
    key: string,
    field: keyof Omit<DraftLineItem, "key">,
    value: string
  ) {
    setLineItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [field]: value } : item
      )
    );
  }

  function addLineItem() {
    setLineItems((prev) => [...prev, newDraftLineItem()]);
  }

  function removeLineItem(key: string) {
    setLineItems((prev) =>
      prev.length > 1 ? prev.filter((item) => item.key !== key) : prev
    );
  }

  function resetForm() {
    setLineItems([newDraftLineItem()]);
    setDueDate("");
    setNotes("");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const parsedItems = lineItems
      .filter((item) => item.description.trim())
      .map((item) => ({
        description: item.description.trim(),
        quantity: Number(item.quantity) || 0,
        unitPrice: Number(item.unitPrice) || 0,
      }));

    if (parsedItems.length === 0) {
      setError("Add at least one line item with a description.");
      return;
    }
    if (parsedItems.some((item) => item.quantity <= 0 || item.unitPrice < 0)) {
      setError(
        "Each line item needs a quantity greater than 0 and a valid price."
      );
      return;
    }
    if (!dueDate) {
      setError("Due date is required.");
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const input: CreateInvoiceInput = {
        clientId,
        projectId,
        lineItems: parsedItems,
        dueDate: new Date(dueDate),
        notes: notes.trim() || undefined,
      };
      const invoice = await createInvoice(input, agencyId);
      onCreated?.(invoice);
      resetForm();
      onOpenChange(false);
    } catch {
      setError("Something went wrong creating this invoice. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-xl overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
            <DialogDescription>
              Created as a draft — you&apos;ll send it to the client as a
              separate step.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <div className="grid grid-cols-[1fr_72px_100px_32px] gap-2 px-1 text-xs font-medium text-muted-foreground">
                <span>Description</span>
                <span>Qty</span>
                <span>Price</span>
                <span />
              </div>

              {lineItems.map((item) => (
                <div
                  key={item.key}
                  className="grid grid-cols-[1fr_72px_100px_32px] gap-2"
                >
                  <Input
                    value={item.description}
                    onChange={(e) =>
                      updateLineItem(item.key, "description", e.target.value)
                    }
                    placeholder="Design work"
                  />
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={item.quantity}
                    onChange={(e) =>
                      updateLineItem(item.key, "quantity", e.target.value)
                    }
                  />
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateLineItem(item.key, "unitPrice", e.target.value)
                    }
                    placeholder="0.00"
                  />
                  <button
                    type="button"
                    onClick={() => removeLineItem(item.key)}
                    disabled={lineItems.length === 1}
                    className="flex items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-danger disabled:pointer-events-none disabled:opacity-30"
                    aria-label="Remove line item"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addLineItem}
                className="w-fit"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add line item
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-muted/60 px-4 py-3">
              <span className="text-sm font-medium text-foreground">Total</span>
              <span className="text-lg font-semibold text-foreground">
                {formatCurrency(total)}
              </span>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="create-invoice-due">Due date</Label>
              <Input
                id="create-invoice-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="create-invoice-notes">Notes</Label>
              <Textarea
                id="create-invoice-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Payment terms, thank-you note, etc."
                className="min-h-16 resize-none"
              />
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Create Invoice
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
