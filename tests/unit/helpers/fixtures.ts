import type { Invoice } from "@/app/dashboard/clients/[clientsUid]/types/client";

/** Mirrors INV-1004 from the concept plates, as a draft that has not been sent. */
export function draftInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    uid: "inv_1004",
    clientUid: "client_rudo",
    projectUid: "proj_packaging",
    number: "INV-1004",
    lineItems: [
      { uid: "li_0", description: "Packaging design, second round", quantity: 1, unitPrice: 1600 },
      { uid: "li_1", description: "Printed proofs", quantity: 3, unitPrice: 145.5 },
      { uid: "li_2", description: "Art direction, per hour", quantity: 4, unitPrice: 98.5 },
    ],
    amount: 2430.5,
    currency: "USD",
    status: "draft",
    notes: "Payment is due within 14 days. Please quote the invoice number with your transfer. Thank you, Rudo.",
    dueDate: new Date("2026-12-09T12:00:00Z"),
    ...overrides,
  };
}

export const agency = {
  name: "Field & Margin Studio",
  address: "12 Sample Yard, Harare",
  email: "accounts@fieldmargin.example",
  website: "fieldmargin.example",
};

export const clientFull = {
  uid: "client_rudo",
  name: "Rudo Chikore",
  company: "Harbourline Foods",
  email: "rudo@harbourline.example",
  phone: "+44 20 7946 0018",
  address: "12 Quayside, Bristol BS1 4XX",
};

export const sender = { uid: "agency_1", name: "Tariro Moyo", avatarUrl: null };
