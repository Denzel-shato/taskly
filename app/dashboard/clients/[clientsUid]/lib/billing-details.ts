// lib/billing-details.ts
//
// The one definition of "who an invoice is billed to", shared by every way
// of sending an invoice (client profile, invoice page, project page).
//
// Source of truth: the live `agencyClients` document. Invoices do not store
// a billing snapshot (InvoiceDocument has no billing fields), so the Bill To
// block always reflects the client's profile at the moment the invoice is
// sent. The PDF that was delivered is the record of what was billed.
//
// Two jobs, both deliberately tiny:
//   1. billingRefFromAgencyClient(): the ONE place that copies contact
//      fields out of an agencyClients document, so no loader can forget one.
//   2. toBillingDetails(): normalises whatever a screen holds into the
//      structure the PDF prints, so a blank or whitespace-only field is
//      treated exactly like a missing one on every path.

import type { AgencyClientDocument } from "../types/agency-client";

/** What the invoice PDF prints in its "Bill To" block. Only `name` is
 *  required; every other line is omitted when it is not set. */
export interface BillingDetails {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}

type MaybeText = string | null | undefined;

/** Anything that carries billing fields: a Client, an InvoiceClientRef, a
 *  ProjectClientRef. Extra properties (uid, status, ...) are ignored. */
export interface BillingSource {
  name: string;
  company?: MaybeText;
  email?: MaybeText;
  phone?: MaybeText;
  address?: MaybeText;
}

/** A BillingDetails that also carries the client's id. */
export interface BillingRef extends BillingDetails {
  uid: string;
}

export const UNKNOWN_CLIENT_NAME = "Unknown client";

function clean(value: MaybeText): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

/** Normalises a screen's client data into the shared billing structure:
 *  trimmed, with empty values dropped (never "" or "undefined" lines). */
export function toBillingDetails(source: BillingSource): BillingDetails {
  const details: BillingDetails = {
    name: clean(source.name) ?? UNKNOWN_CLIENT_NAME,
  };
  const company = clean(source.company);
  const email = clean(source.email);
  const phone = clean(source.phone);
  const address = clean(source.address);
  if (company) details.company = company;
  if (email) details.email = email;
  if (phone) details.phone = phone;
  if (address) details.address = address;
  return details;
}

/** The client reference every invoice/project loader attaches to its page
 *  data. Copies the billing fields from the agencyClients document in one
 *  place; empty strings become undefined. */
export function billingRefFromAgencyClient(
  id: string,
  doc: AgencyClientDocument
): BillingRef {
  return {
    uid: id,
    name: doc.clientName,
    company: doc.company || undefined,
    email: doc.clientEmail || undefined,
    phone: doc.phone || undefined,
    address: doc.address || undefined,
  };
}
