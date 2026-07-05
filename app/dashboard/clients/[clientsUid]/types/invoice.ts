// types/invoice.ts
//
// Real invoicing shape: line items that sum to a total (no manually typed
// amount), and a draft -> sent -> paid lifecycle. "Overdue" is NOT a
// stored status — it's derived at render time from (status === "sent" &&
// dueDate is in the past), so it's always accurate without a cron job
// flipping statuses at midnight.

import type { Timestamp } from "firebase/firestore";

export type InvoiceStatus = "draft" | "sent" | "paid";

export interface InvoiceLineItem {
  uid: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

/** Shape of a document as stored in the `invoices` collection. */
export interface InvoiceDocument {
  agencyId: string;
  clientId: string; // agencyClients doc id this invoice is billed to

  number: string; // e.g. "INV-1042" — generated server-side on create
  lineItems: InvoiceLineItem[];
  amount: number; // sum of lineItems — recalculated server-side on every write, never trusted from the client
  currency: string; // e.g. "USD"
  status: InvoiceStatus;
  notes?: string; // payment terms / thank-you note, shown on the invoice

  issuedDate: Timestamp | null; // set only when status flips draft -> sent
  dueDate: Timestamp | null;
  paidDate: Timestamp | null;

  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

/** Data collected from the Create Invoice form. clientId is pre-filled.
 *  Always creates as "draft" — sending is a separate action. */
export interface CreateInvoiceInput {
  clientId: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
  currency?: string; // defaults to "USD"
  dueDate: Date;
  notes?: string;
}

/** Editable fields for an existing (draft) invoice. */
export interface UpdateInvoiceInput {
  lineItems?: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
  dueDate?: Date;
  notes?: string;
}
