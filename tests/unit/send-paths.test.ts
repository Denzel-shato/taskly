// Runs BOTH real entry points (invoice/project pages and client profile)
// through the real delivery logic and the real PDF generator. Only the
// Firebase boundary is replaced by an in-memory backend that enforces the
// same constraints as the security rules: messages are create-only, and
// an invoice can only move draft -> sent.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { agency, clientFull, draftInvoice, sender } from "./helpers/fixtures";
import { pdfText } from "./helpers/pdf-text";

type Msg = { id: string; content: string; invoiceUid?: string; invoiceIssuedAt: Date; files: File[] };
const backend = vi.hoisted(() => ({
  messages: [] as Msg[],
  invoiceStatus: new Map<string, string>(),
  failNextUpload: false,
  failNextStatusWrite: false,
}));

vi.mock("@/app/dashboard/clients/[clientsUid]/lib/message-mutations", () => ({
  invoiceMessageId: (uid: string) => `invoice_${uid}`,
  findInvoiceDeliveryMessage: async (_a: string, _c: string, invoiceUid: string) => {
    const hit = backend.messages.find((m) => m.invoiceUid === invoiceUid);
    return hit ? { messageId: hit.id, issuedDate: hit.invoiceIssuedAt } : null;
  },
  sendMessage: async (
    input: { content: string },
    _agencyId: string,
    _sender: unknown,
    files: File[],
    _p: unknown,
    _t: unknown,
    options: { messageId?: string; extraFields?: { invoiceUid?: string; invoiceIssuedAt: { toDate(): Date } } }
  ) => {
    if (backend.failNextUpload) {
      backend.failNextUpload = false;
      throw new Error("storage/unauthorized");
    }
    if (backend.messages.some((m) => m.id === options.messageId)) {
      throw new Error("permission-denied: messages are create-only");
    }
    backend.messages.push({
      id: options.messageId ?? `m${backend.messages.length}`,
      content: input.content,
      invoiceUid: options.extraFields?.invoiceUid,
      invoiceIssuedAt: options.extraFields!.invoiceIssuedAt.toDate(),
      files,
    });
  },
}));

vi.mock("@/app/dashboard/clients/[clientsUid]/lib/invoice-mutations", () => ({
  sendInvoice: async (invoice: { uid: string }, issuedDate: Date) => {
    if (backend.failNextStatusWrite) {
      backend.failNextStatusWrite = false;
      throw new Error("firestore/unavailable");
    }
    if (backend.invoiceStatus.get(invoice.uid) !== "draft") {
      throw new Error("permission-denied: only draft -> sent is allowed");
    }
    backend.invoiceStatus.set(invoice.uid, "sent");
    return { ...invoice, status: "sent", issuedDate };
  },
}));

vi.mock("@/app/dashboard/clients/[clientsUid]/lib/get-agency-branding", () => ({
  getAgencyBranding: async () => agency,
}));

import { sendInvoiceViaChat } from "@/app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat";
import { sendInvoiceNotification } from "@/app/dashboard/clients/[clientsUid]/lib/send-invoice-notifications";
import { __resetInFlightForTests } from "@/app/dashboard/clients/[clientsUid]/lib/invoice-delivery";

const invoicePage = () =>
  sendInvoiceViaChat(draftInvoice(), { uid: clientFull.uid, name: clientFull.name, company: clientFull.company }, "agency_1", sender);
const clientProfile = () => sendInvoiceNotification(draftInvoice(), clientFull, "agency_1", sender);

const paths = [
  ["invoice / project page (sendInvoiceViaChat)", invoicePage],
  ["client profile (sendInvoiceNotification)", clientProfile],
] as const;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-13T12:00:00Z"));
  __resetInFlightForTests();
  backend.messages.length = 0;
  backend.invoiceStatus.clear();
  backend.invoiceStatus.set("inv_1004", "draft");
  backend.failNextUpload = false;
  backend.failNextStatusWrite = false;
});

describe.each(paths)("%s", (_name, send) => {
  it("delivers a PDF that shows the sent state, issue date and exact amounts", async () => {
    const updated = await send();
    expect(updated.status).toBe("sent");
    expect(backend.invoiceStatus.get("inv_1004")).toBe("sent");
    expect(backend.messages).toHaveLength(1);

    const text = await pdfText(backend.messages[0].files[0]);
    expect(text).toContain("Status Sent");
    expect(text).not.toContain("Draft");
    expect(text).toContain("Issue Date Dec 13, 2026");
    for (const exact of ["$1,600.00", "$145.50", "$436.50", "$98.50", "$394.00", "$2,430.50"]) {
      expect(text).toContain(exact);
    }
    expect(text).not.toMatch(/\$2,431(?!\.)/);
    expect(text).not.toMatch(/\$99(?!\.)/);
    expect(backend.messages[0].content).toContain("$2,430.50");
  });

  it("an upload failure leaves the invoice a draft and posts nothing", async () => {
    backend.failNextUpload = true;
    await expect(send()).rejects.toMatchObject({ code: "delivery_failed", delivered: false });
    expect(backend.invoiceStatus.get("inv_1004")).toBe("draft");
    expect(backend.messages).toHaveLength(0);
  });

  it("a status-write failure after delivery is recoverable without a second message", async () => {
    backend.failNextStatusWrite = true;
    await expect(send()).rejects.toMatchObject({ code: "commit_failed", delivered: true });
    expect(backend.messages).toHaveLength(1);
    expect(backend.invoiceStatus.get("inv_1004")).toBe("draft");

    const updated = await send();
    expect(updated.status).toBe("sent");
    expect(backend.messages).toHaveLength(1);
    expect(updated.issuedDate).toEqual(backend.messages[0].invoiceIssuedAt);
  });

  it("a double click sends exactly once", async () => {
    await Promise.all([send(), send()]);
    expect(backend.messages).toHaveLength(1);
  });
});

describe("the two paths agree", () => {
  it("produce the same invoice content; only the Bill-to detail differs", async () => {
    await invoicePage();
    const viaPage = await pdfText(backend.messages[0].files[0]);

    backend.messages.length = 0;
    backend.invoiceStatus.set("inv_1004", "draft");
    __resetInFlightForTests();
    await clientProfile();
    const viaProfile = await pdfText(backend.messages[0].files[0]);

    const strip = (t: string) => t.replace(/rudo@harbourline\.example|\+44 20 7946 0018/g, "").replace(/\s+/g, " ");
    expect(strip(viaProfile)).toBe(strip(viaPage));
  });
});
