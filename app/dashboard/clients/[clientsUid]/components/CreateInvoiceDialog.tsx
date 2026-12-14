"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Dialog } from "@/app/components/taskly/primitives/Dialog";
import { Button } from "@/app/components/taskly/primitives/Button";
import styles from "@/app/components/taskly/primitives/WorkspaceDialog.module.css";
import { createInvoice } from "../lib/invoice-mutations";
import { formatCurrency } from "../lib/format";
import type { CreateInvoiceInput } from "../types/invoice";
import type { Invoice } from "../types/client";

interface CreateInvoiceDialogProps {
  clientId: string;
  agencyId: string;
  /** When supplied, the draft is linked to this project as well as its client. */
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
  return { key: `row_${draftKeyCounter}`, description: "", quantity: "1", unitPrice: "" };
}

export function CreateInvoiceDialog({
  clientId,
  agencyId,
  projectId,
  open,
  onOpenChange,
  onCreated,
}: CreateInvoiceDialogProps) {
  const [lineItems, setLineItems] = useState<DraftLineItem[]>([newDraftLineItem()]);
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = lineItems.reduce((sum, item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    return sum + quantity * unitPrice;
  }, 0);

  function updateLineItem(key: string, field: keyof Omit<DraftLineItem, "key">, value: string) {
    setLineItems(previous => previous.map(item => item.key === key ? { ...item, [field]: value } : item));
  }

  function addLineItem() {
    setLineItems(previous => [...previous, newDraftLineItem()]);
  }

  function removeLineItem(key: string) {
    setLineItems(previous => previous.length > 1 ? previous.filter(item => item.key !== key) : previous);
  }

  function resetForm() {
    setLineItems([newDraftLineItem()]);
    setDueDate("");
    setNotes("");
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedItems = lineItems
      .filter(item => item.description.trim())
      .map(item => ({
        description: item.description.trim(),
        quantity: Number(item.quantity) || 0,
        unitPrice: Number(item.unitPrice) || 0,
      }));

    if (parsedItems.length === 0) {
      setError("Add at least one line item with a description.");
      return;
    }
    if (parsedItems.some(item => item.quantity <= 0 || item.unitPrice < 0)) {
      setError("Each line item needs a quantity greater than 0 and a valid price.");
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
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create invoice"
      description="Prepare a draft for this client. You can review it before sending."
      className="taskly-dialog--wide"
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="create-invoice-form" disabled={isSaving}>
            {isSaving ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" />Creating draft…</> : "Create invoice"}
          </Button>
        </>
      }
    >
      <form id="create-invoice-form" className={styles.form} onSubmit={handleSubmit}>
        <section className={styles.lineItems} aria-labelledby="invoice-line-items-title">
          <h2 id="invoice-line-items-title" className={styles.sectionTitle}>Line items</h2>
          <div className={styles.lineItemsHeader} aria-hidden="true">
            <span>Description</span><span>Qty</span><span>Unit price</span><span />
          </div>
          {lineItems.map((item, index) => (
            <div className={styles.lineItem} key={item.key}>
              <label className={`${styles.field} ${styles.lineItemDescription}`}>
                <span className={styles.label}>Description</span>
                <input
                  className={styles.input}
                  value={item.description}
                  onChange={event => updateLineItem(item.key, "description", event.target.value)}
                  placeholder="Design work"
                  aria-label={`Description for line item ${index + 1}`}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Quantity</span>
                <input
                  className={styles.input}
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={item.quantity}
                  onChange={event => updateLineItem(item.key, "quantity", event.target.value)}
                  aria-label={`Quantity for line item ${index + 1}`}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Unit price</span>
                <input
                  className={styles.input}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={item.unitPrice}
                  onChange={event => updateLineItem(item.key, "unitPrice", event.target.value)}
                  placeholder="0.00"
                  aria-label={`Unit price for line item ${index + 1}`}
                />
              </label>
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => removeLineItem(item.key)}
                disabled={lineItems.length === 1}
                aria-label={`Remove line item ${index + 1}`}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
          <button type="button" className={styles.addLineItem} onClick={addLineItem}>
            <Plus size={14} aria-hidden="true" /> Add line item
          </button>
        </section>

        <div className={styles.total} aria-live="polite">
          <span className={styles.totalLabel}>Invoice total</span>
          <strong className={styles.totalValue}>{formatCurrency(total)}</strong>
        </div>

        <div className={styles.fieldGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Due date</span>
            <input
              className={styles.input}
              id="create-invoice-due"
              type="date"
              value={dueDate}
              onChange={event => setDueDate(event.target.value)}
              required
            />
          </label>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="create-invoice-notes">Notes <span>(optional)</span></label>
            <textarea
              className={`${styles.input} ${styles.textarea}`}
              id="create-invoice-notes"
              value={notes}
              onChange={event => setNotes(event.target.value)}
              placeholder="Payment terms or a note for your client"
            />
          </div>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}
      </form>
    </Dialog>
  );
}
