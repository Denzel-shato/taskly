// Generates review samples with the real send paths. Output goes to
// docs/engineering/evidence/pdf/after/. Run: npm run samples:pdf
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { agency, clientFull, draftInvoice, sender } from "../unit/helpers/fixtures";

const out = vi.hoisted(() => ({ files: [] as File[] }));

vi.mock("@/app/dashboard/clients/[clientsUid]/lib/message-mutations", () => ({
  invoiceMessageId: (uid: string) => `invoice_${uid}`,
  findInvoiceDeliveryMessage: async () => null,
  sendMessage: async (_i: unknown, _a: string, _s: unknown, files: File[]) => {
    out.files.push(...files);
  },
}));
vi.mock("@/app/dashboard/clients/[clientsUid]/lib/invoice-mutations", () => ({
  sendInvoice: async (invoice: object, issuedDate: Date) => ({ ...invoice, status: "sent", issuedDate }),
}));
vi.mock("@/app/dashboard/clients/[clientsUid]/lib/get-agency-branding", () => ({
  getAgencyBranding: async () => agency,
}));

import { sendInvoiceViaChat } from "@/app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat";
import { sendInvoiceNotification } from "@/app/dashboard/clients/[clientsUid]/lib/send-invoice-notifications";

// INV-1004 is an existing record whose stored issue date is Nov 25, 2026
// (due Dec 9 = 14 days later, matching its payment terms). Sending must keep
// that date. INV-1008 is a genuinely new draft, so it is stamped with the
// (frozen) send date, Dec 13, 2026.
const INV_1004_STORED_ISSUE_DATE = new Date("2026-11-25T12:00:00Z");

const dir = path.resolve(__dirname, "../../docs/engineering/evidence/pdf/after");

describe("PDF samples", () => {
  beforeAll(() => {
    mkdirSync(dir, { recursive: true });
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-13T12:00:00Z"));
  });

  it("writes samples from both send paths and an edge-case invoice", async () => {
    await sendInvoiceViaChat(draftInvoice({ issuedDate: INV_1004_STORED_ISSUE_DATE }), { uid: clientFull.uid, name: clientFull.name, company: clientFull.company }, "agency_1", sender);
    await sendInvoiceNotification(draftInvoice({ issuedDate: INV_1004_STORED_ISSUE_DATE }), clientFull, "agency_1", sender);
    await sendInvoiceNotification(
      draftInvoice({
        uid: "inv_1008",
        number: "INV-1008",
        lineItems: [
          { uid: "a", description: "Retainer, December (includes two rounds of revisions on the wholesale catalogue spreads)", quantity: 1, unitPrice: 12480.05 },
          { uid: "b", description: "Photography, half-day rate", quantity: 1.5, unitPrice: 98.5 },
          { uid: "c", description: "Sundries", quantity: 3, unitPrice: 0.1 },
        ],
        amount: 12628.1,
        dueDate: new Date("2026-12-27T12:00:00Z"),
        notes: "",
      }),
      clientFull,
      "agency_1",
      sender
    );
    expect(out.files).toHaveLength(3);
    const names = ["INV-1004-via-invoice-page.pdf", "INV-1004-via-client-profile.pdf", "INV-1008-edge-cases.pdf"];
    out.files.forEach((f, i) => writeFileSync(path.join(dir, names[i]), Buffer.from(new Uint8Array(0))));
    for (let i = 0; i < out.files.length; i += 1) {
      writeFileSync(path.join(dir, names[i]), Buffer.from(await out.files[i].arrayBuffer()));
    }
  });
});
