// lib/invoice-delivery.ts
//
// The single implementation of "send an invoice". Both entry points (the
// invoice / project pages via send-invoice-via-chat.ts, and the client
// profile via send-invoice-notifications.ts) call deliverInvoice(), so the
// two paths cannot drift apart again.
//
// Order of operations, and why:
//   1. Preflight   - only a draft can be sent; line items and total must be
//                    valid and agree. Nothing is written.
//   2. Resume check- if a delivery message for this invoice already exists
//                    (an earlier attempt delivered but failed to update the
//                    status), skip delivery and reuse its issue date. Without
//                    one, a date already stored on the invoice is kept; only
//                    a draft that never had a date is stamped with "now".
//   3. Delivery    - render the PDF from the invoice AS IT WILL BE ONCE SENT
//                    (status "sent", issue date set), upload it and post the
//                    message under a deterministic id. The invoice is still a
//                    draft if anything here fails.
//   4. Commit      - flip draft -> sent with the same issue date that is
//                    printed on the PDF. If this fails the invoice stays a
//                    draft and the next attempt resumes at step 4 without
//                    sending a second message.
//
// Dependencies are injected so every branch can be tested without Firebase.

import type { Invoice } from "../types/client";
import { total as moneyTotal, toMinor } from "./money";

export type DeliveryStage = "preflight" | "delivery" | "commit";

export type DeliveryErrorCode =
  | "already_sent"
  | "not_draft"
  | "invalid_invoice"
  | "delivery_failed"
  | "commit_failed";

export class InvoiceDeliveryError extends Error {
  readonly stage: DeliveryStage;
  readonly code: DeliveryErrorCode;
  /** True when the client already has the invoice and only the status
   *  update is missing: retrying will finish the job without re-sending. */
  readonly delivered: boolean;

  constructor(
    code: DeliveryErrorCode,
    stage: DeliveryStage,
    message: string,
    options: { delivered?: boolean; cause?: unknown } = {}
  ) {
    super(message);
    this.name = "InvoiceDeliveryError";
    this.code = code;
    this.stage = stage;
    this.delivered = options.delivered ?? false;
    if (options.cause !== undefined) (this as { cause?: unknown }).cause = options.cause;
  }
}

export interface DeliveryDeps<Client, Agency, Sender> {
  now: () => Date;
  findDelivery: (invoice: Invoice) => Promise<{ issuedDate: Date } | null>;
  getAgency: () => Promise<Agency>;
  renderPdf: (invoice: Invoice, client: Client, agency: Agency) => Promise<File>;
  postMessage: (args: {
    invoice: Invoice;
    pdf: File;
    issuedDate: Date;
    sender: Sender;
  }) => Promise<void>;
  commitSent: (invoice: Invoice, issuedDate: Date) => Promise<Invoice>;
}

const inFlight = new Map<string, Promise<Invoice>>();

export function validateInvoiceForSend(invoice: Invoice): string | null {
  if (!invoice.lineItems || invoice.lineItems.length === 0) return "The invoice has no line items.";
  for (const item of invoice.lineItems) {
    if (!item.description?.trim()) return "Every line item needs a description.";
    if (!Number.isFinite(item.quantity) || item.quantity <= 0) return "Quantities must be greater than zero.";
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) return "Unit prices cannot be negative.";
  }
  const computed = moneyTotal(invoice.lineItems, invoice.currency);
  if (toMinor(invoice.amount, invoice.currency) !== toMinor(computed, invoice.currency)) {
    return "The saved total does not match the line items. Open the draft and save it again.";
  }
  if (!(invoice.dueDate instanceof Date) || Number.isNaN(invoice.dueDate.getTime())) {
    return "The invoice has no valid due date.";
  }
  return null;
}

/**
 * The issue date is stamped once and never replaced. Precedence:
 *   1. the date on an earlier delivery message (handled in run());
 *   2. a date already stored on the invoice record;
 *   3. "now", only for a genuinely new draft that has never had one.
 * Invoices that are already sent or paid never reach this point: run()
 * rejects them in preflight, so their stored date is never touched.
 */
export function resolveIssuedDate(invoice: Invoice, now: () => Date): Date {
  const stored = invoice.issuedDate;
  if (stored instanceof Date && !Number.isNaN(stored.getTime())) return stored;
  return now();
}

export function deliverInvoice<Client, Agency, Sender>(
  deps: DeliveryDeps<Client, Agency, Sender>,
  args: { invoice: Invoice; client: Client; sender: Sender }
): Promise<Invoice> {
  const { invoice } = args;

  // Same-tab duplicate prevention: a second click while the first send is
  // running joins it instead of starting another delivery.
  const running = inFlight.get(invoice.uid);
  if (running) return running;

  const job = run(deps, args).finally(() => inFlight.delete(invoice.uid));
  inFlight.set(invoice.uid, job);
  return job;
}

async function run<Client, Agency, Sender>(
  deps: DeliveryDeps<Client, Agency, Sender>,
  { invoice, client, sender }: { invoice: Invoice; client: Client; sender: Sender }
): Promise<Invoice> {
  if (invoice.status === "sent" || invoice.status === "paid") {
    throw new InvoiceDeliveryError(
      "already_sent",
      "preflight",
      `Invoice ${invoice.number} has already been sent.`
    );
  }
  if (invoice.status !== "draft") {
    throw new InvoiceDeliveryError("not_draft", "preflight", "Only draft invoices can be sent.");
  }
  const problem = validateInvoiceForSend(invoice);
  if (problem) throw new InvoiceDeliveryError("invalid_invoice", "preflight", problem);

  let issuedDate: Date;
  let alreadyDelivered = false;

  try {
    const existing = await deps.findDelivery(invoice);
    if (existing) {
      issuedDate = existing.issuedDate;
      alreadyDelivered = true;
    } else {
      issuedDate = resolveIssuedDate(invoice, deps.now);
    }
  } catch (cause) {
    throw new InvoiceDeliveryError(
      "delivery_failed",
      "delivery",
      "Couldn't check whether this invoice was already delivered. Nothing was sent.",
      { cause }
    );
  }

  if (!alreadyDelivered) {
    try {
      const agency = await deps.getAgency();
      const projected: Invoice = { ...invoice, status: "sent", issuedDate };
      const pdf = await deps.renderPdf(projected, client, agency);
      await deps.postMessage({ invoice, pdf, issuedDate, sender });
    } catch (cause) {
      throw new InvoiceDeliveryError(
        "delivery_failed",
        "delivery",
        "The invoice could not be delivered, so it is still a draft. Nothing was sent.",
        { cause }
      );
    }
  }

  try {
    return await deps.commitSent(invoice, issuedDate);
  } catch (cause) {
    throw new InvoiceDeliveryError(
      "commit_failed",
      "commit",
      "The invoice was delivered to the client but could not be marked as sent. Press Send again to finish; it will not be sent twice.",
      { delivered: true, cause }
    );
  }
}

/** Test helper: clears the in-flight registry between tests. */
export function __resetInFlightForTests(): void {
  inFlight.clear();
}

/** User-facing text for a failed send. Falls back to a generic message for
 *  errors that did not come from deliverInvoice(). */
export function describeSendError(err: unknown): string {
  if (err instanceof InvoiceDeliveryError) return err.message;
  return "Couldn't send this invoice. Please try again.";
}
