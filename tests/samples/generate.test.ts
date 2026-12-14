// Generates review samples with the real send paths. Output goes to
// docs/engineering/evidence/pdf/after/. Run: npm run samples:pdf
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { agency, draftInvoice, sender } from "../unit/helpers/fixtures";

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

import { billingRefFromAgencyClient } from "@/app/dashboard/clients/[clientsUid]/lib/billing-details";
import { mapAgencyClientDoc } from "@/app/dashboard/clients/[clientsUid]/lib/firestore-mappers";
import type { AgencyClientDocument } from "@/app/dashboard/clients/[clientsUid]/types/agency-client";
import { sendInvoiceViaChat } from "@/app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat";
import { sendInvoiceNotification } from "@/app/dashboard/clients/[clientsUid]/lib/send-invoice-notifications";

// INV-1004 is an existing record whose stored issue date is Nov 25, 2026
// (due Dec 9 = 14 days later, matching its payment terms). Sending must keep
// that date. INV-1008 is a genuinely new draft, so it is stamped with the
// (frozen) send date, Dec 13, 2026.
const INV_1004_STORED_ISSUE_DATE = new Date("2026-11-25T12:00:00Z");

const dir = path.resolve(__dirname, "../../docs/engineering/evidence/pdf/after");

// One agencyClients document is the source of the billing details. Each
// screen turns it into its client data with the real mapping the app uses
// (loaders -> billingRefFromAgencyClient, client profile -> mapAgencyClientDoc),
// so the three INV-1004 samples differ only in the entry point used.
const clientDoc = (o: Partial<AgencyClientDocument> = {}): AgencyClientDocument => ({
  agencyId: "agency_1",
  clientUserId: null,
  clientEmail: "rudo@harbourline.example",
  clientName: "Rudo Chikore",
  company: "Harbourline Foods",
  phone: "+44 20 7946 0018",
  address: "12 Quayside, Bristol BS1 4XX",
  notes: "",
  revenue: 0,
  activeProjects: 0,
  status: "active",
  createdAt: null,
  updatedAt: null,
  activatedAt: null,
  ...o,
});
const pageClient = (doc: AgencyClientDocument) => billingRefFromAgencyClient("client_rudo", doc); // invoice + project pages
const profileClient = (doc: AgencyClientDocument) => mapAgencyClientDoc("client_rudo", doc); // client profile

describe("PDF samples", () => {
  beforeAll(() => {
    mkdirSync(dir, { recursive: true });
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-13T12:00:00Z"));
  });

  it("writes one sample per sending path, an edge-case invoice and a minimal-contact invoice", async () => {
    const full = clientDoc();
    const inv1004 = () => draftInvoice({ issuedDate: INV_1004_STORED_ISSUE_DATE });

    await sendInvoiceViaChat(inv1004(), pageClient(full), "agency_1", sender); // invoice page
    await sendInvoiceViaChat(inv1004(), pageClient(full), "agency_1", sender); // project page (same wrapper, ProjectClientRef-shaped data)
    await sendInvoiceNotification(inv1004(), profileClient(full), "agency_1", sender); // client profile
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
      profileClient(full),
      "agency_1",
      sender
    );
    // Optional contact details missing: no company, phone or address.
    await sendInvoiceViaChat(
      draftInvoice({ uid: "inv_1009", number: "INV-1009", dueDate: new Date("2026-12-27T12:00:00Z") }),
      pageClient(clientDoc({ company: "", phone: "", address: undefined })),
      "agency_1",
      sender
    );

    const names = [
      "INV-1004-via-invoice-page.pdf",
      "INV-1004-via-project-page.pdf",
      "INV-1004-via-client-profile.pdf",
      "INV-1008-edge-cases.pdf",
      "INV-1009-minimal-contact.pdf",
    ];
    expect(out.files).toHaveLength(names.length);
    for (let i = 0; i < out.files.length; i += 1) {
      writeFileSync(path.join(dir, names[i]), Buffer.from(await out.files[i].arrayBuffer()));
    }
  });
});
