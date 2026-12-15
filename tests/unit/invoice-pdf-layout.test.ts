// The generated PDF is the document clients receive, so its structure and
// text must follow the approved "The Client File" invoice plate.
import { describe, expect, it } from "vitest";
import { generateInvoicePdf } from "@/app/dashboard/clients/[clientsUid]/lib/invoice-pdf";
import { agency, clientFull, draftInvoice } from "./helpers/fixtures";
import { pdfItems, pdfText, type PdfTextItem } from "./helpers/pdf-text";

const TOL = 0.75;

async function render(overrides: Parameters<typeof draftInvoice>[0] = {}) {
  const pdf = await generateInvoicePdf(
    draftInvoice({ status: "sent", issuedDate: new Date("2026-11-25T12:00:00Z"), ...overrides }),
    clientFull,
    agency
  );
  return { pdf, positioned: await pdfItems(pdf), text: await pdfText(pdf) };
}

const find = (items: PdfTextItem[], value: string) => {
  const hit = items.find((item) => item.str === value);
  if (!hit) throw new Error(`"${value}" not found in PDF text: ${items.map((item) => item.str).join(" | ")}`);
  return hit;
};

describe("invoice PDF: approved client-facing document", () => {
  it("uses the agreed document hierarchy and preserves the exact invoice figures", async () => {
    const { text } = await render();
    for (const value of [
      "Invoice",
      "INV-1004",
      "Bill to",
      "Rudo Chikore",
      "Harbourline Foods",
      "Issued",
      "25 Nov 2026",
      "Due",
      "9 Dec 2026",
      "Description",
      "Qty",
      "Unit price",
      "Amount",
      "Total due, USD",
      "$1,600.00",
      "$145.50",
      "$436.50",
      "$98.50",
      "$394.00",
      "$2,430.50",
      "Notes",
    ]) {
      expect(text).toContain(value);
    }
    expect(text).not.toContain("Status");
    expect(text).not.toContain("Draft");
    expect(text).not.toContain("Subtotal");
    expect(text).not.toContain("Tax");
    expect(text).not.toContain("$2,431");
    expect(text).not.toContain("$99");
  });

  it("stacks the Bill to, Issued and Due details in three clear ruled columns", async () => {
    const { positioned } = await render();
    const items = positioned.items;
    const bill = find(items, "Bill to");
    const clientName = find(items, "Rudo Chikore");
    const issued = find(items, "Issued");
    const issuedDate = find(items, "25 Nov 2026");
    const due = find(items, "Due");
    const dueDate = find(items, "9 Dec 2026");

    expect(clientName.x).toBeCloseTo(bill.x, 0);
    expect(clientName.y).toBeLessThan(bill.y);
    expect(issued.x).toBeGreaterThan(bill.x);
    expect(issuedDate.x).toBeCloseTo(issued.x, 0);
    expect(issuedDate.y).toBeLessThan(issued.y);
    expect(due.x).toBeGreaterThan(issued.x);
    expect(dueDate.x).toBeCloseTo(due.x, 0);
    expect(dueDate.y).toBeLessThan(due.y);
  });

  it("keeps every text run on page one from overlapping another", async () => {
    const { positioned: result } = await render({
      lineItems: [
        {
          uid: "a",
          description: "Retainer, December (includes two rounds of revisions on the wholesale catalogue spreads)",
          quantity: 1,
          unitPrice: 12480.05,
        },
        { uid: "b", description: "Photography, half-day rate", quantity: 1.5, unitPrice: 98.5 },
      ],
      amount: 12627.8,
    });

    for (let i = 0; i < result.items.length; i += 1) {
      for (let j = i + 1; j < result.items.length; j += 1) {
        const a = result.items[i];
        const b = result.items[j];
        if (Math.abs(a.y - b.y) >= TOL) continue;
        const overlap = Math.min(a.right, b.right) - Math.max(a.x, b.x);
        expect(overlap, `"${a.str}" overlaps "${b.str}"`).toBeLessThanOrEqual(0.5);
      }
    }
  });

  it("keeps the sent issue date and uses a dash when a draft has no issue date", async () => {
    const { text: sentText } = await render();
    expect(sentText).toContain("Issued");
    expect(sentText).toContain("25 Nov 2026");

    const { text: draftText } = await render({ status: "draft", issuedDate: undefined });
    expect(draftText).toContain("Issued");
    expect(draftText).toContain("—");
    expect(draftText).not.toContain("Status");
  });
});
