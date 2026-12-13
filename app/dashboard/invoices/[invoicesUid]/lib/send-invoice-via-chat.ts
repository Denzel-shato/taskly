// app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat.ts
//
// Invoice-page and project-page entry point for sending an invoice.
// Delegates to deliverInvoice() (clients/[clientsUid]/lib/invoice-delivery.ts),
// the same implementation the client profile uses.
//
// InvoiceClientRef only carries {uid, name, company?} — no email/phone/
// address. generateInvoicePdf treats every client field but `name` as
// optional and omits whatever is missing, so this degrades gracefully
// rather than needing an extra fetch just for the "Bill to" block.

import type { MessageSender } from "../../../clients/[clientsUid]/lib/message-mutations";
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
    client: { name: client.name, company: client.company },
    sender,
  });
}
