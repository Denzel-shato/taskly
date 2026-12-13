import { beforeEach, describe, expect, it } from "vitest";
import {
  __resetInFlightForTests,
  deliverInvoice,
  InvoiceDeliveryError,
  type DeliveryDeps,
} from "@/app/dashboard/clients/[clientsUid]/lib/invoice-delivery";
import type { Invoice } from "@/app/dashboard/clients/[clientsUid]/types/client";
import { draftInvoice } from "./helpers/fixtures";

const ISSUED = new Date("2026-12-13T12:00:00Z");

function harness(opts: {
  failRender?: boolean;
  failPost?: boolean;
  failCommit?: number; // number of commit attempts that fail
  failFind?: boolean;
} = {}) {
  const log: string[] = [];
  const messages: Array<{ issuedDate: Date }> = [];
  let commitFailures = opts.failCommit ?? 0;
  const rendered: Invoice[] = [];

  const deps: DeliveryDeps<{ name: string }, { name: string }, { uid: string }> = {
    now: () => ISSUED,
    findDelivery: async () => {
      log.push("find");
      if (opts.failFind) throw new Error("index missing");
      return messages[0] ?? null;
    },
    getAgency: async () => {
      log.push("agency");
      return { name: "Field & Margin Studio" };
    },
    renderPdf: async (inv) => {
      log.push("render");
      if (opts.failRender) throw new Error("pdf failed");
      rendered.push(inv);
      return new File(["%PDF"], `${inv.number}.pdf`, { type: "application/pdf" });
    },
    postMessage: async ({ issuedDate }) => {
      log.push("post");
      if (opts.failPost) throw new Error("storage denied");
      messages.push({ issuedDate });
    },
    commitSent: async (inv, issuedDate) => {
      log.push("commit");
      if (commitFailures > 0) {
        commitFailures -= 1;
        throw new Error("firestore unavailable");
      }
      return { ...inv, status: "sent", issuedDate };
    },
  };
  return { deps, log, messages, rendered };
}

const args = (invoice = draftInvoice()) => ({ invoice, client: { name: "Rudo" }, sender: { uid: "a" } });

beforeEach(() => __resetInFlightForTests());

describe("deliverInvoice: happy path", () => {
  it("delivers first, commits last, and prints the sent state on the PDF", async () => {
    const h = harness();
    const result = await deliverInvoice(h.deps, args());

    expect(h.log).toEqual(["find", "agency", "render", "post", "commit"]);
    // The PDF is rendered from the invoice as it will be once sent...
    expect(h.rendered[0].status).toBe("sent");
    expect(h.rendered[0].issuedDate).toEqual(ISSUED);
    // ...and the stored issue date is the date that was printed.
    expect(result.status).toBe("sent");
    expect(result.issuedDate).toEqual(ISSUED);
  });
});

describe("deliverInvoice: failure recovery", () => {
  it("PDF generation fails: nothing posted, nothing committed, still a draft", async () => {
    const h = harness({ failRender: true });
    const input = args();
    const err = await deliverInvoice(h.deps, input).catch((e) => e);

    expect(err).toBeInstanceOf(InvoiceDeliveryError);
    expect(err).toMatchObject({ code: "delivery_failed", stage: "delivery", delivered: false });
    expect(h.log).not.toContain("post");
    expect(h.log).not.toContain("commit");
    expect(input.invoice.status).toBe("draft");
  });

  it("upload/message fails: not committed, so the invoice is not marked sent", async () => {
    const h = harness({ failPost: true });
    const err = await deliverInvoice(h.deps, args()).catch((e) => e);

    expect(err).toMatchObject({ code: "delivery_failed", delivered: false });
    expect(h.log).not.toContain("commit");
    expect(h.messages).toHaveLength(0);
  });

  it("can be retried after a delivery failure and then succeeds once", async () => {
    const h = harness({ failPost: true });
    await deliverInvoice(h.deps, args()).catch(() => undefined);

    const retry = harness();
    const result = await deliverInvoice(retry.deps, args());
    expect(result.status).toBe("sent");
    expect(retry.messages).toHaveLength(1);
  });

  it("delivered but commit fails: reports delivered, and the retry does NOT send again", async () => {
    const h = harness({ failCommit: 1 });
    const first = await deliverInvoice(h.deps, args()).catch((e) => e);

    expect(first).toMatchObject({ code: "commit_failed", stage: "commit", delivered: true });
    expect(h.messages).toHaveLength(1);

    const second = await deliverInvoice(h.deps, args());
    expect(second.status).toBe("sent");
    // Still exactly one message and one PDF render across both attempts.
    expect(h.messages).toHaveLength(1);
    expect(h.rendered).toHaveLength(1);
    // The recovered invoice carries the date that was printed on the delivered PDF.
    expect(second.issuedDate).toEqual(h.messages[0].issuedDate);
  });

  it("recovery reuses the original issue date even if the retry happens days later", async () => {
    const h = harness({ failCommit: 1 });
    await deliverInvoice(h.deps, args()).catch(() => undefined);
    h.deps.now = () => new Date("2026-12-20T12:00:00Z");

    const second = await deliverInvoice(h.deps, args());
    expect(second.issuedDate).toEqual(ISSUED);
  });

  it("cannot confirm prior delivery: refuses to send rather than risk a duplicate", async () => {
    const h = harness({ failFind: true });
    const err = await deliverInvoice(h.deps, args()).catch((e) => e);

    expect(err).toMatchObject({ code: "delivery_failed", delivered: false });
    expect(h.log).toEqual(["find"]);
  });
});

describe("deliverInvoice: duplicate-send prevention", () => {
  it("two simultaneous clicks produce one delivery and the same result", async () => {
    const h = harness();
    const [a, b] = await Promise.all([
      deliverInvoice(h.deps, args()),
      deliverInvoice(h.deps, args()),
    ]);

    expect(h.messages).toHaveLength(1);
    expect(h.log.filter((s) => s === "post")).toHaveLength(1);
    expect(a).toBe(b);
  });

  it("an invoice that is already sent or paid is refused without side effects", async () => {
    for (const status of ["sent", "paid"] as const) {
      const h = harness();
      const err = await deliverInvoice(h.deps, args(draftInvoice({ status }))).catch((e) => e);
      expect(err).toMatchObject({ code: "already_sent", stage: "preflight" });
      expect(h.log).toEqual([]);
    }
  });

  it("the in-flight guard is released after a failure so the user can retry", async () => {
    const h = harness({ failPost: true });
    await deliverInvoice(h.deps, args()).catch(() => undefined);
    const again = await deliverInvoice(harness().deps, args());
    expect(again.status).toBe("sent");
  });
});

describe("deliverInvoice: preflight validation", () => {
  const cases: Array<[string, Partial<Invoice>]> = [
    ["no line items", { lineItems: [], amount: 0 }],
    ["zero quantity", { lineItems: [{ uid: "x", description: "Work", quantity: 0, unitPrice: 10 }], amount: 0 }],
    ["negative price", { lineItems: [{ uid: "x", description: "Work", quantity: 1, unitPrice: -5 }], amount: -5 }],
    ["blank description", { lineItems: [{ uid: "x", description: "  ", quantity: 1, unitPrice: 5 }], amount: 5 }],
    ["total that disagrees with the lines", { amount: 2431 }],
    ["invalid due date", { dueDate: new Date("nope") }],
  ];

  it.each(cases)("rejects %s before touching anything", async (_label, patch) => {
    const h = harness();
    const err = await deliverInvoice(h.deps, args(draftInvoice(patch))).catch((e) => e);
    expect(err).toMatchObject({ code: "invalid_invoice", stage: "preflight" });
    expect(h.log).toEqual([]);
  });

  it("accepts a legacy float-error total that rounds to the same cents", async () => {
    const h = harness();
    const invoice = draftInvoice({
      lineItems: [{ uid: "x", description: "Work", quantity: 3, unitPrice: 0.1 }],
      amount: 0.30000000000000004,
    });
    await expect(deliverInvoice(h.deps, args(invoice))).resolves.toMatchObject({ status: "sent" });
  });
});
