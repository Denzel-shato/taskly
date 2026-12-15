// The same invoice must carry the same client billing details whichever
// screen sends it. Each entry point is driven the way its screen drives it:
//
//   client profile -> mapAgencyClientDoc()    -> sendInvoiceNotification()
//   invoice page   -> getInvoiceProfile()     -> sendInvoiceViaChat()
//   project page   -> getProjectProfile()     -> sendInvoiceViaChat()
//
// All three read ONE fake `agencyClients` document (the real loaders and
// mappers run against an in-memory Firestore), send through the real
// delivery logic, and render the real PDF. Only the Firebase boundary is
// replaced. We then compare the generated PDFs themselves.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Timestamp } from "firebase/firestore";
import { agency, sender } from "./helpers/fixtures";
import { pdfItems, pdfText, type PdfTextItem } from "./helpers/pdf-text";

const db = vi.hoisted(() => ({
  docs: new Map<string, Record<string, unknown>>(),
  sent: [] as File[],
  messages: [] as string[],
}));

vi.mock("@/app/lib/firebase/client", () => ({ db: {} }));
vi.mock("firebase/firestore", async (importOriginal) => {
  const real = await importOriginal<typeof import("firebase/firestore")>();
  return {
    ...real,
    doc: (_db: unknown, col: string, id: string) => ({ path: `${col}/${id}`, id }),
    collection: (_db: unknown, name: string) => ({ name }),
    where: (field: string, _op: string, value: unknown) => ({ field, value }),
    orderBy: () => ({}),
    query: (col: { name: string }, ...cons: Array<{ field?: string; value?: unknown }>) => ({ col, cons }),
    getDoc: async (ref: { path: string; id: string }) => ({
      exists: () => db.docs.has(ref.path),
      id: ref.id,
      data: () => db.docs.get(ref.path),
    }),
    getDocs: async (q: { col: { name: string }; cons: Array<{ field?: string; value?: unknown }> }) => ({
      docs: [...db.docs.entries()]
        .filter(([p, d]) => p.startsWith(`${q.col.name}/`) && q.cons.every((c) => !c.field || d[c.field] === c.value))
        .map(([p, d]) => ({ id: p.split("/")[1], data: () => d })),
    }),
  };
});
vi.mock("@/app/dashboard/clients/[clientsUid]/lib/message-mutations", () => ({
  invoiceMessageId: (uid: string) => `invoice_${uid}`,
  findInvoiceDeliveryMessage: async () => null,
  sendMessage: async (input: { content: string }, _a: string, _s: unknown, files: File[]) => {
    db.sent.push(...files);
    db.messages.push(input.content);
  },
}));
vi.mock("@/app/dashboard/clients/[clientsUid]/lib/invoice-mutations", () => ({
  sendInvoice: async (invoice: object, issuedDate: Date) => ({ ...invoice, status: "sent", issuedDate }),
}));
vi.mock("@/app/dashboard/clients/[clientsUid]/lib/get-agency-branding", () => ({
  getAgencyBranding: async () => agency,
}));

import { mapAgencyClientDoc, mapInvoiceDoc } from "@/app/dashboard/clients/[clientsUid]/lib/firestore-mappers";
import { getInvoiceProfile } from "@/app/dashboard/invoices/[invoicesUid]/lib/get-invoice-profile";
import { getProjectProfile } from "@/app/dashboard/projects/lib/get-agency-project-profile";
import { getClientProjectProfile } from "@/app/dashboard/projects/lib/get-client-project-profile";
import { sendInvoiceViaChat } from "@/app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat";
import { sendInvoiceNotification } from "@/app/dashboard/clients/[clientsUid]/lib/send-invoice-notifications";
import { __resetInFlightForTests } from "@/app/dashboard/clients/[clientsUid]/lib/invoice-delivery";
import {
  billingRefFromAgencyClient,
  toBillingDetails,
} from "@/app/dashboard/clients/[clientsUid]/lib/billing-details";
import type { AgencyClientDocument } from "@/app/dashboard/clients/[clientsUid]/types/agency-client";
import type { InvoiceDocument } from "@/app/dashboard/clients/[clientsUid]/types/invoice";

const CLIENT = "client_rudo";
const INVOICE = "inv_1004";
const PROJECT = "proj_packaging";
const ts = (iso: string) => Timestamp.fromDate(new Date(iso));

const clientDoc = (o: Partial<AgencyClientDocument> = {}): AgencyClientDocument => ({
  agencyId: "agency_1",
  clientUserId: null,
  clientEmail: "rudo@harbourline.example",
  clientName: "Rudo Chikore",
  company: "Harbourline Foods",
  phone: "+44 20 7946 0018",
  notes: "",
  revenue: 0,
  activeProjects: 0,
  status: "active",
  createdAt: null,
  updatedAt: null,
  activatedAt: null,
  address: "12 Quayside, Bristol BS1 4XX",
  ...o,
});

const invoiceDoc: InvoiceDocument = {
  agencyId: "agency_1",
  clientId: CLIENT,
  projectId: PROJECT,
  number: "INV-1004",
  lineItems: [
    { uid: "li_0", description: "Packaging design, second round", quantity: 1, unitPrice: 1600 },
    { uid: "li_1", description: "Printed proofs", quantity: 3, unitPrice: 145.5 },
    { uid: "li_2", description: "Art direction, per hour", quantity: 4, unitPrice: 98.5 },
  ],
  amount: 2430.5,
  currency: "USD",
  status: "draft",
  notes: "Payment is due within 14 days.",
  issuedDate: null,
  dueDate: ts("2026-12-09T12:00:00Z"),
  paidDate: null,
  createdAt: null,
  updatedAt: null,
};

function seed(client: AgencyClientDocument) {
  db.docs.clear();
  db.docs.set(`agencyClients/${CLIENT}`, client as unknown as Record<string, unknown>);
  db.docs.set(`invoices/${INVOICE}`, invoiceDoc as unknown as Record<string, unknown>);
  db.docs.set(`projects/${PROJECT}`, {
    agencyId: "agency_1", clientId: CLIENT, name: "Packaging", description: "", status: "active",
    priority: "medium", progress: 40, assignedTeam: [], archived: false,
    dueDate: null, createdAt: null, updatedAt: null, completedAt: null,
  });
}

const send = {
  "client profile": async () => {
    const client = mapAgencyClientDoc(CLIENT, db.docs.get(`agencyClients/${CLIENT}`) as unknown as AgencyClientDocument);
    const invoice = mapInvoiceDoc(INVOICE, invoiceDoc);
    return sendInvoiceNotification(invoice, client, "agency_1", sender);
  },
  "invoice page": async () => {
    const data = await getInvoiceProfile(INVOICE);
    return sendInvoiceViaChat(data!.invoice, data!.client, "agency_1", sender);
  },
  "project page": async () => {
    const data = await getProjectProfile(PROJECT);
    return sendInvoiceViaChat(data!.invoices[0], data!.client, "agency_1", sender);
  },
} as const;
type EntryPoint = keyof typeof send;
const entryPoints = Object.keys(send) as EntryPoint[];

/** The Bill to block and the lines under it in the left column. */
function billingSection(items: PdfTextItem[]): string[] {
  const head = items.find((i) => i.str === "Bill to")!;
  return items
    .filter((i) => Math.abs(i.x - head.x) < 1 && i.y <= head.y && i.y > head.y - 90)
    .filter((i) => !["Description", "Qty", "Unit price", "Amount"].includes(i.str))
    .sort((a, b) => b.y - a.y)
    .map((i) => i.str);
}

async function generate(client: AgencyClientDocument) {
  const out = {} as Record<EntryPoint, { items: PdfTextItem[]; text: string; message: string }>;
  for (const name of entryPoints) {
    seed(client);
    db.sent.length = 0;
    db.messages.length = 0;
    __resetInFlightForTests();
    const updated = await send[name]();
    expect(updated.status).toBe("sent");
    expect(db.sent).toHaveLength(1);
    out[name] = { items: (await pdfItems(db.sent[0])).items, text: await pdfText(db.sent[0]), message: db.messages[0] };
  }
  return out;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-13T12:00:00Z"));
});

describe("billing details are identical from all three entry points", () => {
  it("prints the client's company, address, email and phone when they exist", async () => {
    const r = await generate(clientDoc());
    const expected = [
      "Bill to",
      "Rudo Chikore",
      "Harbourline Foods",
      "12 Quayside, Bristol BS1 4XX",
      "rudo@harbourline.example",
      "+44 20 7946 0018",
    ];
    for (const name of entryPoints) expect(billingSection(r[name].items), name).toEqual(expected);
  });

  it("produces the same document, text and coordinates, regardless of entry point", async () => {
    const r = await generate(clientDoc());
    for (const name of ["invoice page", "project page"] as const) {
      expect(r[name].text, `${name} vs client profile`).toBe(r["client profile"].text);
      expect(r[name].items, `${name} vs client profile`).toEqual(r["client profile"].items);
      expect(r[name].message).toBe(r["client profile"].message);
    }
  });

  it.each([
    ["no company, phone or address", { company: "", phone: "", address: undefined }, ["Bill to", "Rudo Chikore", "rudo@harbourline.example"]],
    ["only an address missing", { address: undefined }, ["Bill to", "Rudo Chikore", "Harbourline Foods", "rudo@harbourline.example", "+44 20 7946 0018"]],
    ["whitespace-only optional fields", { company: "  ", phone: "   ", address: " \n " }, ["Bill to", "Rudo Chikore", "rudo@harbourline.example"]],
    ["nothing but a name", { clientEmail: "", company: "", phone: "", address: "" }, ["Bill to", "Rudo Chikore"]],
  ] as const)("handles missing optional details the same way everywhere: %s", async (_label, patch, expected) => {
    const r = await generate(clientDoc(patch));
    for (const name of entryPoints) {
      const section = billingSection(r[name].items);
      expect(section, name).toEqual(expected);
      expect(section.join("|"), name).not.toMatch(/undefined|null|NaN/);
    }
    expect(r["invoice page"].items).toEqual(r["client profile"].items);
    expect(r["project page"].items).toEqual(r["client profile"].items);
  });

  it("takes billing details from the live client record at send time (invoices store no snapshot)", async () => {
    expect(Object.keys(invoiceDoc).filter((k) => /bill|client(?!Id)/i.test(k))).toEqual([]);
    const r = await generate(clientDoc({ phone: "+263 77 000 0000" }));
    for (const name of entryPoints) expect(billingSection(r[name].items)).toContain("+263 77 000 0000");
  });
});

describe("the project loaders agree with the invoice loader", () => {
  it("attach the same client reference for the same agencyClients document", async () => {
    seed(clientDoc());
    const a = (await getInvoiceProfile(INVOICE))!.client;
    const b = (await getProjectProfile(PROJECT))!.client;
    const c = (await getClientProjectProfile(PROJECT))!.client;
    expect(b).toEqual(a);
    expect(c).toEqual(a);
    expect(a).toMatchObject({
      uid: CLIENT, name: "Rudo Chikore", company: "Harbourline Foods",
      email: "rudo@harbourline.example", phone: "+44 20 7946 0018", address: "12 Quayside, Bristol BS1 4XX",
    });
  });
});

describe("toBillingDetails / billingRefFromAgencyClient", () => {
  it("trims, drops empty and null values, and never emits empty keys", () => {
    expect(toBillingDetails({ name: " Rudo ", company: "", email: null, phone: "  ", address: undefined })).toStrictEqual({ name: "Rudo" });
    expect(toBillingDetails({ name: "Rudo", email: " r@x.example ", phone: "1", address: " A ", company: " C " })).toStrictEqual({
      name: "Rudo", company: "C", email: "r@x.example", phone: "1", address: "A",
    });
  });

  it("falls back to a placeholder name rather than printing a blank one", () => {
    expect(toBillingDetails({ name: "  " }).name).toBe("Unknown client");
  });

  it("maps every billing field from an agencyClients document and turns '' into undefined", () => {
    expect(billingRefFromAgencyClient("c1", clientDoc())).toEqual({
      uid: "c1", name: "Rudo Chikore", company: "Harbourline Foods",
      email: "rudo@harbourline.example", phone: "+44 20 7946 0018", address: "12 Quayside, Bristol BS1 4XX",
    });
    const sparse = billingRefFromAgencyClient("c1", clientDoc({ company: "", phone: "", address: undefined }));
    expect(sparse.company).toBeUndefined();
    expect(sparse.phone).toBeUndefined();
    expect(sparse.address).toBeUndefined();
  });
});
