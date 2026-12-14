"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { updateDraftInvoice } from "../../../clients/[clientsUid]/lib/invoice-mutations";
import { calculateInvoiceTotal } from "../../../clients/[clientsUid]/lib/invoice-helpers";
import { formatMoney, lineTotal } from "../../../clients/[clientsUid]/lib/money";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import type { InvoiceClientRef, InvoiceProjectRef } from "../../../clients/[clientsUid]/types/invoice";
import styles from "./InvoiceDetail.module.css";

type DraftLineItem = { uid: string; description: string; quantity: number; unitPrice: number };

function dateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function clean(value?: string): string | undefined {
  const result = value?.trim();
  return result || undefined;
}

export function InvoiceLineItemsCard({
  invoice, client, project, onUpdated,
}: {
  invoice: Invoice;
  client: InvoiceClientRef;
  project?: InvoiceProjectRef;
  onUpdated: (patch: Partial<Invoice>) => void;
}) {
  const isDraft = invoice.status === "draft";
  const nextItemId = useRef(0);
  const [items, setItems] = useState<DraftLineItem[]>(() => invoice.lineItems.map((item) => ({ ...item })));
  const [notes, setNotes] = useState(invoice.notes ?? "");
  const [dueDate, setDueDate] = useState(() => dateInputValue(invoice.dueDate));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amountsValid = items.every((item) =>
    Number.isFinite(item.quantity) && item.quantity > 0 &&
    Number.isFinite(item.unitPrice) && item.unitPrice >= 0
  );
  const total = amountsValid ? calculateInvoiceTotal(items, invoice.currency) : null;
  const clientCompany = clean(client.company);
  const clientAddress = clean(client.address);
  const clientEmail = clean(client.email);
  const clientPhone = clean(client.phone);

  function updateItem(index: number, patch: Partial<DraftLineItem>) {
    setItems((previous) => previous.map((item, i) => i === index ? { ...item, ...patch } : item));
  }
  function addItem() {
    setItems((previous) => [...previous, {
      uid: `draft-line-${nextItemId.current++}`, description: "", quantity: 1, unitPrice: 0,
    }]);
  }
  function removeItem(index: number) {
    setItems((previous) => previous.filter((_, i) => i !== index));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Add at least one line item before saving.");
      return;
    }
    const invalidIndex = items.findIndex((item) =>
      !item.description.trim() || !Number.isFinite(item.quantity) || item.quantity <= 0 ||
      !Number.isFinite(item.unitPrice) || item.unitPrice < 0
    );
    if (invalidIndex !== -1) {
      setError(`Check line item ${invalidIndex + 1}: add a description, a quantity greater than zero and a valid unit price.`);
      return;
    }
    const nextDueDate = new Date(`${dueDate}T12:00:00`);
    if (!dueDate || Number.isNaN(nextDueDate.getTime())) {
      setError("Choose a valid due date before saving.");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateDraftInvoice(invoice, {
        lineItems: items.map(({ uid: _uid, ...item }) => ({ ...item, description: item.description.trim() })),
        dueDate: nextDueDate,
        notes,
      });
      onUpdated(updated);
    } catch (err) {
      console.error("[InvoiceLineItemsCard] updateDraftInvoice failed:", err);
      setError("Couldn't save your changes. Please try again.");
    } finally { setSaving(false); }
  }

  return (
    <section className={styles.document} aria-labelledby="invoice-document-title">
      <div className={styles.documentTop}>
        <div className={styles.partyBlock}>
          <p className={styles.eyebrow}>Bill to</p>
          <h2 id="invoice-document-title">{client.name}</h2>
          {clientCompany ? <p>{clientCompany}</p> : null}
          {clientAddress ? <p>{clientAddress}</p> : null}
          {clientEmail ? <a href={`mailto:${clientEmail}`}>{clientEmail}</a> : null}
          {clientPhone ? <a href={`tel:${clientPhone.replace(/[^+\d]/g, "")}`}>{clientPhone}</a> : null}
        </div>
        <div className={styles.projectBlock}>
          <p className={styles.eyebrow}>Project</p>
          {project ? <Link href={`/dashboard/projects/${project.uid}`} className={styles.projectLink}>{project.name}</Link> : <p className={styles.projectFallback}>No project linked</p>}
          {isDraft ? (
            <label className={styles.dueDateField}>
              <span>Due date</span>
              <input type="date" aria-label="Due date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
            </label>
          ) : null}
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className={styles.itemsHeading}>
          <div><p className={styles.eyebrow}>Invoice breakdown</p><h2>Line items</h2></div>
          {isDraft ? <span className={styles.editingLabel}>Draft · editable</span> : null}
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.itemsTable}>
            <caption className="taskly-sr-only">Invoice line item descriptions, quantities, unit prices and amounts.</caption>
            <thead><tr><th scope="col">Description</th><th scope="col">Qty</th><th scope="col">Unit price</th><th scope="col" className={styles.numericHeading}>Amount</th></tr></thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.uid}>
                  <td className={styles.descriptionCell}>
                    <span className={styles.mobileCellLabel}>Description</span>
                    {isDraft ? (
                      <div className={styles.descriptionEditor}>
                        <input type="text" aria-label={`Description for line item ${index + 1}`} className={styles.textInput} placeholder="What are you billing for?" value={item.description} onChange={(event) => updateItem(index, { description: event.target.value })} />
                        <button type="button" className={styles.removeButton} aria-label={`Remove line item ${index + 1}`} onClick={() => removeItem(index)}><Trash2 size={15} aria-hidden="true" /></button>
                      </div>
                    ) : <span className={styles.itemDescription}>{item.description}</span>}
                  </td>
                  <td><span className={styles.mobileCellLabel}>Quantity</span>{isDraft ? <input type="number" min="0.01" step="any" aria-label={`Quantity for line item ${index + 1}`} className={styles.numberInput} value={item.quantity} onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })} /> : <span>{item.quantity}</span>}</td>
                  <td><span className={styles.mobileCellLabel}>Unit price</span>{isDraft ? <input type="number" min="0" step="0.01" aria-label={`Unit price for line item ${index + 1}`} className={styles.numberInput} value={item.unitPrice} onChange={(event) => updateItem(index, { unitPrice: Number(event.target.value) })} /> : <span>{formatMoney(item.unitPrice, invoice.currency)}</span>}</td>
                  <td className={styles.amountCell}><span className={styles.mobileCellLabel}>Amount</span><strong>{Number.isFinite(item.quantity) && item.quantity > 0 && Number.isFinite(item.unitPrice) && item.unitPrice >= 0 ? formatMoney(lineTotal(item.quantity, item.unitPrice, invoice.currency), invoice.currency) : "—"}</strong></td>
                </tr>
              ))}
              {items.length === 0 ? <tr><td colSpan={4} className={styles.noItems}>No line items yet. Add one to build this invoice.</td></tr> : null}
            </tbody>
          </table>
        </div>

        {isDraft ? <button type="button" className={styles.addItemButton} onClick={addItem}><Plus size={15} aria-hidden="true" />Add line item</button> : null}
        <div className={styles.totalBlock}>
          <div className={styles.totalRow}><span>{isDraft ? "Updated total" : invoice.status === "paid" ? "Total paid" : "Total due"}</span><strong>{total === null ? "—" : formatMoney(total, invoice.currency)}</strong></div>
        </div>
        {isDraft ? (
          <div className={styles.notesEditor}>
            <label htmlFor="invoice-notes">Notes and payment terms</label>
            <textarea id="invoice-notes" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Payment terms, delivery details or a note for your client…" />
          </div>
        ) : clean(invoice.notes) ? (
          <div className={styles.notesReadOnly}><p className={styles.eyebrow}>Notes</p><p>{invoice.notes}</p></div>
        ) : null}
        {isDraft ? (
          <div className={styles.editorFooter}>
            {error ? <p className={styles.validationError} role="alert">{error}</p> : <span />}
            <button type="submit" className={styles.primaryButton} disabled={saving}>{saving ? "Saving changes…" : "Save changes"}</button>
          </div>
        ) : null}
      </form>
    </section>
  );
}
