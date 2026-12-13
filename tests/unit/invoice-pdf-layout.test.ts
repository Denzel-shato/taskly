// Layout regression: the Issue Date / Due Date / Status block must be two
// separate, consistently aligned columns. Asserts on real text coordinates
// extracted from the generated PDF, so a label can never again be drawn
// over its value (the original defect: "Issue Date" overprinted "Dec 13").
import { describe, expect, it } from "vitest";
import { generateInvoicePdf, META_BLOCK_WIDTH } from "@/app/dashboard/clients/[clientsUid]/lib/invoice-pdf";
import { agency, clientFull, draftInvoice } from "./helpers/fixtures";
import { pdfItems, type PdfTextItem } from "./helpers/pdf-text";

const MARGIN = 48;
const MIN_GAP = 12; // pt of clear space required between a label and its value
const TOL = 0.75;

// Dates chosen for width: the widest month/day/year glyph runs, plus a short one.
const DATES = ["2026-11-25", "2026-05-28", "2026-09-30", "2026-01-01"];

async function render(overrides: Parameters<typeof draftInvoice>[0] = {}) {
  const pdf = await generateInvoicePdf(
    draftInvoice({ status: "sent", issuedDate: new Date("2026-11-25T12:00:00Z"), ...overrides }),
    clientFull,
    agency
  );
  return pdfItems(pdf);
}

const find = (items: PdfTextItem[], s: string) => {
  const hit = items.find((i) => i.str === s);
  if (!hit) throw new Error(`"${s}" not found in PDF text: ${items.map((i) => i.str).join(" | ")}`);
  return hit;
};

describe("invoice PDF: Issue Date / Due Date / Status block", () => {
  it("puts every label and value in separate columns with clear space between them", async () => {
    const { items } = await render();
    const rows = [
      ["Issue Date", "Nov 25, 2026"],
      ["Due Date", "Dec 9, 2026"],
      ["Status", "Sent"],
    ];
    for (const [label, value] of rows) {
      const l = find(items, label);
      const v = find(items, value);
      expect(Math.abs(l.y - v.y), `${label}/${value} share a baseline`).toBeLessThan(TOL);
      expect(v.x - l.right, `gap between "${label}" and "${value}"`).toBeGreaterThanOrEqual(MIN_GAP);
    }
  });

  it("aligns labels on one left edge and values on one right edge (the page margin)", async () => {
    const { items, pageWidth } = await render();
    const labels = ["Issue Date", "Due Date", "Status"].map((s) => find(items, s));
    const values = ["Nov 25, 2026", "Dec 9, 2026", "Sent"].map((s) => find(items, s));

    for (const l of labels) expect(l.x).toBeCloseTo(labels[0].x, 0);
    for (const v of values) expect(v.right).toBeCloseTo(pageWidth - MARGIN, 0);
    expect(labels[0].x).toBeCloseTo(pageWidth - MARGIN - META_BLOCK_WIDTH, 0);
  });

  it("keeps the rows evenly spaced and stacked in order", async () => {
    const { items } = await render();
    const ys = ["Issue Date", "Due Date", "Status"].map((s) => find(items, s).y);
    expect(ys[0]).toBeGreaterThan(ys[1]);
    expect(ys[1]).toBeGreaterThan(ys[2]);
    expect(ys[0] - ys[1]).toBeCloseTo(ys[1] - ys[2], 0);
  });

  it.each(DATES)("never overlaps for a wide date (%s)", async (iso) => {
    const date = new Date(`${iso}T12:00:00Z`);
    const { items } = await render({ issuedDate: date, dueDate: date });
    const l = find(items, "Issue Date");
    const values = items.filter((i) => Math.abs(i.y - l.y) < TOL && i !== l);
    expect(values.length).toBeGreaterThan(0);
    for (const v of values.filter((i) => i.x > l.x)) {
      expect(v.x - l.right).toBeGreaterThanOrEqual(MIN_GAP);
    }
  });

  it("has no overlapping text runs anywhere on the page", async () => {
    const { items } = await render({
      lineItems: [
        { uid: "a", description: "Retainer, December (includes two rounds of revisions on the wholesale catalogue spreads)", quantity: 1, unitPrice: 12480.05 },
        { uid: "b", description: "Photography, half-day rate", quantity: 1.5, unitPrice: 98.5 },
      ],
      amount: 12627.8,
    });
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        const a = items[i];
        const b = items[j];
        if (Math.abs(a.y - b.y) >= TOL) continue; // different lines
        const overlap = Math.min(a.right, b.right) - Math.max(a.x, b.x);
        expect(overlap, `"${a.str}" overlaps "${b.str}"`).toBeLessThanOrEqual(0.5);
      }
    }
  });

  it("renders a dash for a missing issue date without disturbing the columns", async () => {
    const { items, pageWidth } = await render({ status: "draft", issuedDate: undefined });
    const l = find(items, "Issue Date");
    const dash = find(items, "—");
    expect(Math.abs(l.y - dash.y)).toBeLessThan(TOL);
    expect(dash.right).toBeCloseTo(pageWidth - MARGIN, 0);
  });
});
