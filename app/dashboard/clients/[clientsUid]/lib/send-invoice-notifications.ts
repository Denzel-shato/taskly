// lib/send-invoice-notification.ts
//
// Ties together sendInvoice (status flip), generateInvoicePdf, and
// sendMessage (existing attachment pipeline) into one call. Shared
// between the client profile page and project profile page so both call
// identical logic instead of two copies drifting apart — same reasoning
// as derive.ts.

import { sendInvoice } from "./invoice-mutations";
import { generateInvoicePdf } from "./invoice-pdf";
import { getAgencyBranding } from "./get-agency-branding";
import { sendMessage, type MessageSender } from "./message-mutations";
import { formatCurrency, formatDate } from "./format";
import type { Invoice } from "../types/client";

interface InvoiceRecipientClient {
  uid: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}

/**
 * Sends a draft invoice: flips it to "sent", generates a PDF, and posts
 * it to the client's message thread with the PDF attached. Returns the
 * updated invoice (same shape sendInvoice alone would return) so the
 * caller's existing state-update code doesn't need to change.
 */
export async function sendInvoiceNotification(
  invoice: Invoice,
  client: InvoiceRecipientClient,
  agencyId: string,
  sender: MessageSender
): Promise<Invoice> {
  const updatedInvoice = await sendInvoice(invoice);

  const agency = await getAgencyBranding(agencyId);
  const pdfFile = await generateInvoicePdf(updatedInvoice, client, agency);

  const messageText = `Invoice ${updatedInvoice.number} — ${formatCurrency(
    updatedInvoice.amount,
    updatedInvoice.currency
  )}, due ${formatDate(updatedInvoice.dueDate)}`;

  await sendMessage(
    { clientId: client.uid, content: messageText },
    agencyId,
    sender,
    [pdfFile]
  );

  return updatedInvoice;
}
