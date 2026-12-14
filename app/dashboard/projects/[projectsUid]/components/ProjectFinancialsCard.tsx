"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card, CardContent, CardHeader, CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Badge } from "../../../clients/[clientsUid]/components/ui/Badge";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { getInvoiceDisplayStatus } from "../../../clients/[clientsUid]/lib/invoice-helpers";
import { CreateInvoiceDialog } from "../../../clients/[clientsUid]/components/CreateInvoiceDialog";
import type { FinancialSummary, Invoice } from "../../../clients/[clientsUid]/types/client";
import { describeSendError } from "../../../clients/[clientsUid]/lib/invoice-delivery";
import styles from "./AgencyProjectDetail.module.css";

const STATUS_VARIANT: Record<ReturnType<typeof getInvoiceDisplayStatus>, "default" | "secondary" | "outline" | "success" | "warning" | "destructive"> = {
  draft: "secondary", sent: "warning", paid: "success", overdue: "destructive",
};
function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

export function ProjectFinancialsCard({ clientUid, projectUid, financials, invoices, onInvoiceCreated, onSendInvoice, className }: {
  clientUid: string;
  projectUid: string;
  financials: FinancialSummary;
  invoices: Invoice[];
  onInvoiceCreated: (invoice: Invoice) => void;
  onSendInvoice: (invoice: Invoice) => Promise<void>;
  className?: string;
}) {
  const profile = useAuthstore((state) => state.profile);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sendingUid, setSendingUid] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const canEdit = profile?.accountType === "agency";
  const cardClass = [styles.card, className].filter(Boolean).join(" ");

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
    <Card className={cardClass}>
      <CardHeader className={styles.cardHeader + " " + styles.cardHeaderRow}>
        <div><p className={styles.cardEyebrow}>Billing</p><CardTitle className={styles.cardTitle}>Project financials</CardTitle></div>
        {canEdit ? <Button size="sm" onClick={() => setDialogOpen(true)}>New invoice</Button> : null}
      </CardHeader>
      <CardContent className={styles.cardContent}>
        <div className={styles.financialSummary}>
          <div className={styles.financialItem}><span className={styles.financialLabel}>Invoiced</span><strong className={styles.financialValue}>{formatCurrency(financials.totalInvoiced, financials.currency)}</strong></div>
          <div className={styles.financialItem}><span className={styles.financialLabel}>Paid</span><strong className={styles.financialValue}>{formatCurrency(financials.totalPaid, financials.currency)}</strong></div>
          <div className={styles.financialItem}><span className={styles.financialLabel}>Outstanding</span><strong className={styles.financialValue}>{formatCurrency(financials.outstanding, financials.currency)}</strong></div>
          <div className={styles.financialItem}><span className={styles.financialLabel}>Average invoice</span><strong className={styles.financialValue}>{formatCurrency(financials.averageInvoice, financials.currency)}</strong></div>
        </div>
        {sendError ? <p className={styles.error} role="alert">{sendError}</p> : null}
        {invoices.length === 0 ? (
          <div className={styles.emptyState}><strong>No invoices yet</strong><p>Invoices created for this project will appear here.</p></div>
        ) : (
          <ul className={styles.invoiceList} aria-label="Project invoices">
            {invoices.map((invoice) => {
              const status = getInvoiceDisplayStatus(invoice);
              const sending = sendingUid === invoice.uid;
              return (
                <li key={invoice.uid} className={styles.invoiceRow}>
                  <span className={styles.invoiceIdentity}><FileText size={14} aria-hidden="true" />{invoice.number}</span>
                  <span className={styles.invoiceAmount}>{formatCurrency(invoice.amount, invoice.currency)}</span>
                  <Badge variant={STATUS_VARIANT[status]} className={styles.invoiceBadge}>{status}</Badge>
                  {canEdit && invoice.status === "draft" ? (
                    <Button size="sm" variant="outline" onClick={() => void handleSend(invoice)} disabled={sending}>{sending ? "Sending…" : "Send"}</Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
      {canEdit && profile?.uid ? (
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
