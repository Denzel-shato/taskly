"use client";

import { useState } from "react";
import { Check, LoaderCircle, Send } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { markInvoiceAsPaid } from "../../../clients/[clientsUid]/lib/invoice-mutations";
import { sendInvoiceViaChat } from "../lib/send-invoice-via-chat";
import { describeSendError } from "../../../clients/[clientsUid]/lib/invoice-delivery";
import { isInvoiceOverdue } from "../../../clients/[clientsUid]/lib/invoice-helpers";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import type { InvoiceClientRef } from "../../../clients/[clientsUid]/types/invoice";
import styles from "./InvoiceDetail.module.css";

export function InvoiceActionsCard({
  invoice, client, agencyId, onUpdated,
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
      const updated = await sendInvoiceViaChat(invoice, client, agencyId, {
        uid: profile.uid, name: profile.fullName, avatarUrl: null,
      });
      onUpdated(updated);
    } catch (err) {
      console.error("[InvoiceActionsCard] sendInvoiceViaChat failed:", err);
      setError(describeSendError(err));
    } finally { setPending(false); }
  }

  async function handleMarkPaid() {
    setPending(true);
    setError(null);
    try {
      onUpdated(await markInvoiceAsPaid(invoice));
    } catch (err) {
      console.error("[InvoiceActionsCard] markInvoiceAsPaid failed:", err);
      setError("Couldn't mark this invoice as paid. Please try again.");
    } finally { setPending(false); }
  }

  const message = invoice.status === "draft"
    ? { title: "Ready when you are", description: "Review the details, then send the invoice to your client in Taskly messages." }
    : invoice.status === "paid"
      ? { title: "Payment recorded", description: "This invoice has been marked as paid. No further action is needed." }
      : isInvoiceOverdue(invoice)
        ? { title: "Payment is overdue", description: "The due date has passed. Record the payment here once it arrives." }
        : { title: "Awaiting payment", description: "The invoice has been shared with your client. Record the payment when it arrives." };

  return (
    <section className={styles.actions} aria-label="Invoice actions">
      <div className={styles.actionCopy}>
        <p className={styles.actionTitle}>{message.title}</p>
        <p className={styles.actionDescription}>{message.description}</p>
        {error ? <p className={styles.actionError} role="alert">{error}</p> : null}
      </div>
      <div className={styles.actionButtons}>
        {invoice.status === "draft" ? (
          <button type="button" className={styles.primaryButton} onClick={handleSend} disabled={pending || !profile}>
            {pending ? <LoaderCircle size={15} className={styles.spinningIcon} aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
            {pending ? "Sending invoice…" : "Send invoice"}
          </button>
        ) : invoice.status === "sent" ? (
          <button type="button" className={styles.primaryButton} onClick={handleMarkPaid} disabled={pending}>
            {pending ? <LoaderCircle size={15} className={styles.spinningIcon} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
            {pending ? "Saving…" : "Mark as paid"}
          </button>
        ) : null}
      </div>
    </section>
  );
}
