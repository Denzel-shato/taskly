// types/invoice.ts
//
// Real invoicing shape: line items that sum to a total (no manually typed
// amount), and a draft -> sent -> paid lifecycle. "Overdue" is NOT a
// stored status — it's derived at render time from (status === "sent" &&
// dueDate is in the past), so it's always accurate without a cron job
// flipping statuses at midnight.

import type { Timestamp } from "firebase/firestore";
import type { Invoice } from "./client";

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
  projectId?: string; // optional — set when this invoice bills a specific project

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
  projectId?: string;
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

// --- NEW: types for the /dashboard/invoices list + detail routes ---
// Added here (rather than a separate types folder) since these routes
// share this file's types instead of duplicating them — same pattern as
// the "/dashboard/projects list + detail routes" section in
// types/project.ts.

/** Client reference attached to an invoice page. Besides what the header
 *  and breadcrumb need, it carries the optional billing fields so sending
 *  from this page prints the same Bill To block as every other path (see
 *  lib/billing-details.ts). */
export interface InvoiceClientRef {
  uid: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}

/** Minimal project reference — only present when the invoice bills a
 *  specific project rather than the client generally. */
export interface InvoiceProjectRef {
  uid: string;
  name: string;
}

/** A row in the all-invoices list — the client's (and, when applicable,
 *  the project's) name is denormalized onto the row at fetch time so the
 *  table doesn't need a lookup per row. No createdAt here — Invoice
 *  doesn't carry one (see types/client.ts); dueDate/issuedDate are what's
 *  actually available to sort/display by. */
export interface InvoiceListItem {
  uid: string;
  clientUid: string;
  clientName: string;
  projectUid?: string;
  projectName?: string;
  number: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  dueDate: Date;
  issuedDate?: Date;
  paidDate?: Date;
}

/** Everything the invoice detail page needs. project is undefined when
 *  the invoice bills the client generally rather than a specific project. */
export interface InvoiceProfileData {
  invoice: Invoice;
  client: InvoiceClientRef;
  project?: InvoiceProjectRef;
}
