// lib/send-invoice-notification.ts
//
// Client-profile entry point for sending an invoice. Delegates to
// deliverInvoice() (lib/invoice-delivery.ts) so it shares one
// implementation with the invoice and project pages. Unlike those pages,
// the client profile has the client's email, phone and address, so they
// are printed in the PDF's "Bill to" block.

import { deliverInvoice } from "./invoice-delivery";
import { createInvoiceDeliveryDeps } from "./invoice-delivery-deps";
import type { MessageSender } from "./message-mutations";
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
 * Sends a draft invoice. Returns the updated invoice (same shape as before)
 * so the caller's state-update code is unchanged. Throws
 * InvoiceDeliveryError; see invoice-delivery.ts for the failure contract.
 */
export async function sendInvoiceNotification(
  invoice: Invoice,
  client: InvoiceRecipientClient,
  agencyId: string,
  sender: MessageSender
): Promise<Invoice> {
  return deliverInvoice(createInvoiceDeliveryDeps(agencyId, client.uid), {
    invoice,
    client,
    sender,
  });
}
