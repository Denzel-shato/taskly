// app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat.ts
//
// "Send invoice" means: fetch the agency's real branding, generate a
// professional PDF via the real generateInvoicePdf() (lib/invoice-pdf.ts),
// post it as an attachment in the agency <-> client chat via the real
// sendMessage() from message-mutations.ts, then flip the invoice's own
// status via the real sendInvoice() from invoice-mutations.ts. This file
// only orchestrates those steps — no new Firestore writes live here.
//
// UPDATED: previously called an invented generateInvoicePdf() (sync,
// object-arg, from a generate-invoice-pdf.ts that never actually existed
// in this codebase). Now calls the real one — async, positional args,
// pulling branding from the real AgencyBranding shape via
// getAgencyBranding() rather than requiring every caller to assemble an
// "issuedBy" object by hand.

import {
  sendMessage,
  type MessageSender,
} from "../../../clients/[clientsUid]/lib/message-mutations";
import { sendInvoice } from "../../../clients/[clientsUid]/lib/invoice-mutations";
import { generateInvoicePdf } from "../../../clients/[clientsUid]/lib/invoice-pdf";
import { getAgencyBranding } from "../../../clients/[clientsUid]/lib/get-agency-branding";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import type { InvoiceClientRef } from "../../../clients/[clientsUid]/types/invoice";

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(amount);
}

export async function sendInvoiceViaChat(
  invoice: Invoice,
  client: InvoiceClientRef,
  agencyId: string,
  sender: MessageSender
): Promise<Invoice> {
  const agencyBranding = await getAgencyBranding(agencyId);

  // InvoiceClientRef only carries {uid, name, company?} — no email/phone/
  // address. generateInvoicePdf treats every client field but `name` as
  // optional and omits whatever's missing, so this degrades gracefully
  // rather than needing an extra fetch just for the PDF's "Bill To" block.
  const pdfFile = await generateInvoicePdf(
    invoice,
    { name: client.name, company: client.company },
    agencyBranding
  );

  const dueDateLabel = invoice.dueDate.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  await sendMessage(
    {
      clientId: client.uid,
      content: `Invoice ${invoice.number} for ${formatCurrency(
        invoice.amount,
        invoice.currency
      )} is attached, due ${dueDateLabel}.`,
    },
    agencyId,
    sender,
    [pdfFile]
  );

  // Reuses the real sendInvoice() — same draft -> sent transition and
  // issuedDate stamping as any other "send" action, just triggered from
  // here instead of directly.
  return sendInvoice(invoice);
}
