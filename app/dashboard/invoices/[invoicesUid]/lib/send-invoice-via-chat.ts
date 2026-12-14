// app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat.ts
//
// Invoice-page and project-page entry point for sending an invoice.
// Delegates to deliverInvoice() (clients/[clientsUid]/lib/invoice-delivery.ts),
// the same implementation the client profile uses.
//
// The client reference carries the optional billing fields (email, phone,
// address), loaded from the same agencyClients document the client profile
// uses. They go through toBillingDetails() exactly as in
// send-invoice-notifications.ts, so the "Bill to" block is identical on
// every path; fields that are not set are simply omitted from the PDF.

import type { MessageSender } from "../../../clients/[clientsUid]/lib/message-mutations";
import { toBillingDetails } from "../../../clients/[clientsUid]/lib/billing-details";
import { deliverInvoice } from "../../../clients/[clientsUid]/lib/invoice-delivery";
import { createInvoiceDeliveryDeps } from "../../../clients/[clientsUid]/lib/invoice-delivery-deps";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import type { InvoiceClientRef } from "../../../clients/[clientsUid]/types/invoice";

export async function sendInvoiceViaChat(
  invoice: Invoice,
  client: InvoiceClientRef,
  agencyId: string,
  sender: MessageSender
): Promise<Invoice> {
  return deliverInvoice(createInvoiceDeliveryDeps(agencyId, client.uid), {
    invoice,
    client: toBillingDetails(client),
    sender,
  });
}
