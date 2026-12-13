// lib/send-invoice-notification.ts
//
// Client-profile entry point for sending an invoice. Delegates to
// deliverInvoice() (lib/invoice-delivery.ts) so it shares one
// implementation with the invoice and project pages. All three build the
// PDF's "Bill to" block the same way (lib/billing-details.ts), so the same
// invoice shows the same billing details whichever screen sent it.

import { toBillingDetails, type BillingSource } from "./billing-details";
import { deliverInvoice } from "./invoice-delivery";
import { createInvoiceDeliveryDeps } from "./invoice-delivery-deps";
import type { MessageSender } from "./message-mutations";
import type { Invoice } from "../types/client";

type InvoiceRecipientClient = { uid: string } & BillingSource;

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
    client: toBillingDetails(client),
    sender,
  });
}
