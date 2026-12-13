// lib/invoice-delivery-deps.ts
//
// Wires deliverInvoice() to the real Firestore / Storage / PDF modules.
// Kept separate from invoice-delivery.ts so the delivery rules can be
// tested without Firebase.

import type { DeliveryDeps } from "./invoice-delivery";
import { sendInvoice } from "./invoice-mutations";
import { generateInvoicePdf } from "./invoice-pdf";
import { getAgencyBranding } from "./get-agency-branding";
import {
  findInvoiceDeliveryMessage,
  invoiceMessageId,
  sendMessage,
  type MessageSender,
} from "./message-mutations";
import { formatCurrency, formatDate } from "./format";
import { Timestamp } from "firebase/firestore";
import type { AgencyBranding } from "../types/agency";

export interface PdfClient {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export function createInvoiceDeliveryDeps(
  agencyId: string,
  clientId: string
): DeliveryDeps<PdfClient, AgencyBranding, MessageSender> {
  return {
    now: () => new Date(),
    findDelivery: (invoice) =>
      findInvoiceDeliveryMessage(agencyId, clientId, invoice.uid),
    getAgency: () => getAgencyBranding(agencyId),
    renderPdf: generateInvoicePdf,
    postMessage: async ({ invoice, pdf, issuedDate, sender }) => {
      await sendMessage(
        {
          clientId,
          content: `Invoice ${invoice.number} for ${formatCurrency(
            invoice.amount,
            invoice.currency
          )} is attached, due ${formatDate(invoice.dueDate)}.`,
        },
        agencyId,
        sender,
        [pdf],
        undefined,
        "agency",
        {
          messageId: invoiceMessageId(invoice.uid),
          extraFields: {
            invoiceUid: invoice.uid,
            invoiceNumber: invoice.number,
            invoiceIssuedAt: Timestamp.fromDate(issuedDate),
          },
        }
      );
    },
    commitSent: (invoice, issuedDate) => sendInvoice(invoice, issuedDate),
  };
}
