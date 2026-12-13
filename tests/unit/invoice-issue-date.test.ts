// The issue date is stamped once and never replaced. These tests pin the
// rule on the delivery logic with injected dependencies, so every branch is
// reachable without Firebase:
//   - an invoice that is already sent/paid is rejected untouched (its stored
//     date can never be overwritten by a re-send),
//   - a draft that already carries a stored date keeps it,
//   - only a genuinely new draft (no stored date, no earlier delivery) is
//     stamped with "now",
//   - an earlier delivery's date beats everything else.
import { beforeEach, describe, expect, it } from "vitest";
import {
  __resetInFlightForTests,
  deliverInvoice,
  resolveIssuedDate,
  type DeliveryDeps,
} from "@/app/dashboard/clients/[clientsUid]/lib/invoice-delivery";
import type { Invoice } from "@/app/dashboard/clients/[clientsUid]/types/client";
import { draftInvoice } from "./helpers/fixtures";

const STORED = new Date("2026-11-25T12:00:00Z");
const TODAY = new Date("2026-12-13T12:00:00Z");

function harness(opts: { delivered?: Date } = {}) {
  const calls: string[] = [];
  const rendered: Invoice[] = [];
  const committed: Date[] = [];
  const posted: Date[] = [];
  const deps: DeliveryDeps<{ name: string }, { name: string }, { uid: string }> = {
    now: () => TODAY,
    findDelivery: async () => (opts.delivered ? { issuedDate: opts.delivered } : null),
    getAgency: async () => ({ name: "Studio" }),
    renderPdf: async (inv) => {
      calls.push("render");
      rendered.push(inv);
      return new File(["%PDF"], "x.pdf", { type: "application/pdf" });
    },
    postMessage: async ({ issuedDate }) => {
      calls.push("post");
      posted.push(issuedDate);
    },
    commitSent: async (inv, issuedDate) => {
      calls.push("commit");
      committed.push(issuedDate);
      return { ...inv, status: "sent", issuedDate };
    },
  };
  return { deps, calls, rendered, posted, committed };
}

const send = (h: ReturnType<typeof harness>, invoice: Invoice) =>
  deliverInvoice(h.deps, { invoice, client: { name: "Rudo" }, sender: { uid: "a" } });

beforeEach(() => __resetInFlightForTests());

describe("issue date: existing sent / paid invoices are never re-stamped", () => {
  it.each(["sent", "paid"] as const)("%s invoice is rejected with no render, post or commit", async (status) => {
    const h = harness();
    const invoice = draftInvoice({ status, issuedDate: STORED });

    await expect(send(h, invoice)).rejects.toMatchObject({ code: "already_sent", stage: "preflight" });

    expect(h.calls).toEqual([]);
    expect(invoice.issuedDate).toEqual(STORED);
    expect(invoice.status).toBe(status);
  });
});

describe("issue date: drafts", () => {
  it("a genuinely new draft (no stored date) is stamped with the send date", async () => {
    const h = harness();
    const result = await send(h, draftInvoice());

    expect(h.rendered[0].issuedDate).toEqual(TODAY);
    expect(h.posted).toEqual([TODAY]);
    expect(result.issuedDate).toEqual(TODAY);
  });

  it("a draft that already has a stored date keeps it on the PDF, the message and the commit", async () => {
    const h = harness();
    const result = await send(h, draftInvoice({ issuedDate: STORED }));

    expect(h.rendered[0].issuedDate).toEqual(STORED);
    expect(h.posted).toEqual([STORED]);
    expect(h.committed).toEqual([STORED]);
    expect(result.issuedDate).toEqual(STORED);
  });

  it("an earlier delivery's date wins over both the stored date and today", async () => {
    const delivered = new Date("2026-11-20T12:00:00Z");
    const h = harness({ delivered });
    const result = await send(h, draftInvoice({ issuedDate: STORED }));

    expect(h.calls).toEqual(["commit"]); // already delivered: no second render or message
    expect(result.issuedDate).toEqual(delivered);
  });
});

describe("resolveIssuedDate", () => {
  it("returns the stored date, or now when there is none or it is invalid", () => {
    const now = () => TODAY;
    expect(resolveIssuedDate(draftInvoice({ issuedDate: STORED }), now)).toEqual(STORED);
    expect(resolveIssuedDate(draftInvoice(), now)).toEqual(TODAY);
    expect(resolveIssuedDate(draftInvoice({ issuedDate: new Date("nope") }), now)).toEqual(TODAY);
  });
});
