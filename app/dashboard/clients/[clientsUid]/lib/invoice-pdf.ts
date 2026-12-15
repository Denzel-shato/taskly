// Generates the client-facing invoice document used by every send path.
// The PDF intentionally mirrors the approved "The Client File" document plate:
// paper and ink, ruled sections, restrained typography, tabular money and no
// dashboard chrome, status chips, gradients or decorative cards.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { BillingDetails } from "./billing-details";
import { formatCurrency } from "./format";
import { lineTotal, total as invoiceTotal } from "./money";
import type { Invoice } from "../types/client";
import type { AgencyBranding } from "../types/agency";

type InvoicePdfClient = BillingDetails;
type PdfFontAssets = {
  newsreader?: string;
  grotesk?: string;
  mono?: string;
};

const INK: [number, number, number] = [18, 20, 21];
const MUTED: [number, number, number] = [79, 85, 87];
const RULE: [number, number, number] = [213, 216, 213];
const PAPER: [number, number, number] = [255, 255, 255];
const MARGIN_X = 48;
const FOOTER_RESERVE = 64;

let fontAssetsPromise: Promise<PdfFontAssets> | undefined;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

async function fetchFont(path: string): Promise<string | undefined> {
  try {
    const response = await fetch(path);
    if (!response.ok) return undefined;
    return arrayBufferToBase64(await response.arrayBuffer());
  } catch {
    // PDF generation still works with jsPDF's built-in fonts if a font asset
    // cannot be loaded (for example, in an offline browser session).
    return undefined;
  }
}

async function loadPdfFontAssets(): Promise<PdfFontAssets> {
  // The app's PDF generator is client-side. Avoid relative fetches in Node
  // tests, where jsPDF's built-in fonts provide a deterministic fallback.
  if (typeof window === "undefined") return {};
  if (!fontAssetsPromise) {
    fontAssetsPromise = Promise.all([
      fetchFont("/fonts/pdf-newsreader.ttf"),
      fetchFont("/fonts/pdf-schibsted-grotesk.ttf"),
      fetchFont("/fonts/pdf-ibm-plex-mono.ttf"),
    ]).then(([newsreader, grotesk, mono]) => ({ newsreader, grotesk, mono }));
  }
  return fontAssetsPromise;
}

function registerFont(
  doc: jsPDF,
  fileName: string,
  family: string,
  base64: string | undefined
): boolean {
  if (!base64) return false;
  try {
    doc.addFileToVFS(fileName, base64);
    doc.addFont(fileName, family, "normal");
    return true;
  } catch {
    return false;
  }
}

function formatDocumentDate(date?: Date): string {
  if (!date || Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function drawRule(
  doc: jsPDF,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width = 0.6
): void {
  doc.setDrawColor(...RULE);
  doc.setLineWidth(width);
  doc.line(x1, y1, x2, y2);
}

export async function generateInvoicePdf(
  invoice: Invoice,
  client: InvoicePdfClient,
  agency: AgencyBranding
): Promise<File> {
  const [fontAssets, logoDataUrl] = await Promise.all([
    loadPdfFontAssets(),
    agency.logoUrl ? loadImageAsDataUrl(agency.logoUrl) : Promise.resolve(null),
  ]);

  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const hasNewsreader = registerFont(doc, "pdf-newsreader.ttf", "TasklyNewsreader", fontAssets.newsreader);
  const hasGrotesk = registerFont(doc, "pdf-schibsted-grotesk.ttf", "TasklyGrotesk", fontAssets.grotesk);
  const hasMono = registerFont(doc, "pdf-ibm-plex-mono.ttf", "TasklyMono", fontAssets.mono);

  const newsreader = hasNewsreader ? "TasklyNewsreader" : "times";
  const grotesk = hasGrotesk ? "TasklyGrotesk" : "helvetica";
  const mono = hasMono ? "TasklyMono" : "courier";
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const right = pageWidth - MARGIN_X;
  const contentWidth = pageWidth - MARGIN_X * 2;

  doc.setProperties({
    title: `${invoice.number} — Invoice`,
    subject: `Invoice ${invoice.number}`,
    author: agency.name,
    creator: "Taskly",
  });

  // -----------------------------------------------------------------------
  // Letterhead: agency identity on the left, document identity on the right.
  // -----------------------------------------------------------------------
  let cursorY = 56;
  let agencyX = MARGIN_X;
  if (logoDataUrl) {
    try {
      const image = doc.getImageProperties(logoDataUrl);
      const scale = Math.min(32 / image.width, 32 / image.height);
      const imageWidth = image.width * scale;
      const imageHeight = image.height * scale;
      doc.addImage(
        logoDataUrl,
        image.fileType,
        MARGIN_X,
        cursorY - imageHeight + 5,
        imageWidth,
        imageHeight
      );
      agencyX += 42;
    } catch {
      // A missing or unsupported logo must never prevent invoice delivery.
    }
  }

  doc.setFont(grotesk, "normal");
  doc.setFontSize(12);
  doc.setTextColor(...INK);
  doc.text(agency.name, agencyX, cursorY);

  const agencyLines = [
    agency.address,
    [agency.email, agency.phone].filter(Boolean).join("  ·  "),
    agency.website,
  ].filter((value): value is string => Boolean(value?.trim()));

  let agencyY = cursorY + 14;
  doc.setFont(grotesk, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  for (const line of agencyLines) {
    const wrapped = doc.splitTextToSize(line, 230);
    doc.text(wrapped, agencyX, agencyY);
    agencyY += wrapped.length * 11;
  }

  doc.setFont(newsreader, "normal");
  doc.setFontSize(34);
  doc.setTextColor(...INK);
  doc.text("Invoice", right, cursorY + 2, { align: "right" });

  doc.setFont(mono, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(invoice.number, right, cursorY + 22, { align: "right" });

  const headerRuleY = Math.max(agencyY + 3, cursorY + 43) + 12;
  drawRule(doc, MARGIN_X, headerRuleY, right, headerRuleY, 0.8);

  // -----------------------------------------------------------------------
  // Ruled billing row: Bill to / Issued / Due. The client block is allowed
  // to grow naturally; the two date columns remain aligned and never collide.
  // -----------------------------------------------------------------------
  const metaTop = headerRuleY + 20;
  const billWidth = 248;
  const issuedX = MARGIN_X + billWidth + 18;
  const issuedWidth = 98;
  const dueX = issuedX + issuedWidth + 18;
  const dueWidth = right - dueX;

  drawRule(doc, MARGIN_X, metaTop, right, metaTop, 0.6);

  doc.setFont(mono, "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Bill to", MARGIN_X, metaTop + 16);
  doc.text("Issued", issuedX, metaTop + 16);
  doc.text("Due", dueX, metaTop + 16);

  let billY = metaTop + 37;
  const billingLines = [
    client.name,
    client.company,
    client.address,
    client.email,
    client.phone,
  ].filter((value): value is string => Boolean(value?.trim()));

  billingLines.forEach((line, index) => {
    doc.setFont(grotesk, "normal");
    doc.setFontSize(index === 0 ? 10.5 : 8.5);
    doc.setTextColor(...(index === 0 ? INK : MUTED));
    const wrapped = doc.splitTextToSize(line, billWidth - 4);
    doc.text(wrapped, MARGIN_X, billY);
    billY += wrapped.length * (index === 0 ? 14 : 12);
  });

  doc.setFont(newsreader, "normal");
  doc.setFontSize(12.5);
  doc.setTextColor(...INK);
  doc.text(formatDocumentDate(invoice.issuedDate), issuedX, metaTop + 38);
  doc.text(formatDocumentDate(invoice.dueDate), dueX, metaTop + 38);

  const metaBottom = Math.max(billY + 3, metaTop + 56);
  drawRule(doc, MARGIN_X, metaBottom, right, metaBottom, 0.6);
  doc.setDrawColor(...RULE);
  doc.setLineWidth(0.45);
  doc.line(issuedX - 9, metaTop + 9, issuedX - 9, metaBottom - 9);
  doc.line(dueX - 9, metaTop + 9, dueX - 9, metaBottom - 9);

  // -----------------------------------------------------------------------
  // Quiet line-item register. No filled header, zebra tiles, subtotal or tax.
  // -----------------------------------------------------------------------
  const tableStartY = metaBottom + 24;
  autoTable(doc, {
    startY: tableStartY,
    margin: { left: MARGIN_X, right: MARGIN_X, top: 56, bottom: FOOTER_RESERVE },
    theme: "plain",
    head: [["Description", "Qty", "Unit price", "Amount"]],
    body: invoice.lineItems.map((item) => [
      item.description,
      String(item.quantity),
      formatCurrency(item.unitPrice, invoice.currency),
      formatCurrency(
        lineTotal(item.quantity, item.unitPrice, invoice.currency),
        invoice.currency
      ),
    ]),
    styles: {
      font: grotesk,
      fontSize: 9.5,
      textColor: INK,
      lineColor: RULE,
      lineWidth: { top: 0, bottom: 0.45, left: 0, right: 0 },
      cellPadding: { top: 9, bottom: 9, left: 0, right: 0 },
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      font: mono,
      fontSize: 7.8,
      fontStyle: "normal",
      textColor: MUTED,
      fillColor: PAPER,
      lineColor: RULE,
      lineWidth: { top: 0, bottom: 0.8, left: 0, right: 0 },
      cellPadding: { top: 8, bottom: 10, left: 0, right: 0 },
    },
    columnStyles: {
      1: { halign: "right", cellWidth: 38 },
      2: { halign: "right", cellWidth: 92 },
      3: { halign: "right", cellWidth: 98 },
    },
  });

  // @ts-expect-error — lastAutoTable is attached by the autoTable plugin at runtime.
  let contentY = doc.lastAutoTable.finalY + 26;

  // -----------------------------------------------------------------------
  // Total due: one clear figure, with the approved double-rule finish.
  // -----------------------------------------------------------------------
  const totalBlockWidth = 240;
  const totalX = right - totalBlockWidth;
  if (contentY + 54 > pageHeight - FOOTER_RESERVE) {
    doc.addPage();
    contentY = 64;
  }

  drawRule(doc, totalX, contentY, right, contentY, 0.7);
  doc.setFont(mono, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(`Total due, ${invoice.currency.toUpperCase()}`, totalX, contentY + 22);

  doc.setFont(mono, "normal");
  doc.setFontSize(16);
  doc.setTextColor(...INK);
  doc.text(
    formatCurrency(invoiceTotal(invoice.lineItems, invoice.currency), invoice.currency),
    right,
    contentY + 25,
    { align: "right" }
  );

  doc.setDrawColor(...INK);
  doc.setLineWidth(0.85);
  doc.line(totalX, contentY + 36, right, contentY + 36);
  doc.setLineWidth(0.45);
  doc.line(totalX, contentY + 40, right, contentY + 40);
  contentY += 62;

  // -----------------------------------------------------------------------
  // Notes use the reading typeface and sit on the same paper as the document.
  // Long notes continue onto another page without colliding with the footer.
  // -----------------------------------------------------------------------
  if (invoice.notes?.trim()) {
    if (contentY + 34 > pageHeight - FOOTER_RESERVE) {
      doc.addPage();
      contentY = 64;
    }

    doc.setFont(newsreader, "normal");
    doc.setFontSize(13);
    doc.setTextColor(...INK);
    doc.text("Notes", MARGIN_X, contentY + 2);
    contentY += 22;

    doc.setFont(newsreader, "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(...MUTED);
    const noteLines = doc.splitTextToSize(invoice.notes.trim(), contentWidth);
    const noteLineHeight = 14;
    for (const line of noteLines) {
      if (contentY + noteLineHeight > pageHeight - FOOTER_RESERVE) {
        doc.addPage();
        contentY = 64;
      }
      doc.text(line, MARGIN_X, contentY);
      contentY += noteLineHeight;
    }
  }

  // A quiet footer appears consistently on every page, including continuation
  // pages generated by long line items or notes.
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    drawRule(doc, MARGIN_X, pageHeight - 48, right, pageHeight - 48, 0.5);
    doc.setFont(mono, "normal");
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    const footer = doc.splitTextToSize(
      `${agency.name} · Thank you for your business.`,
      contentWidth - 48
    )[0];
    doc.text(footer, MARGIN_X, pageHeight - 30);
    doc.text(`${page} / ${pageCount}`, right, pageHeight - 30, { align: "right" });
  }

  const blob = doc.output("blob");
  return new File([blob], `${invoice.number}.pdf`, { type: "application/pdf" });
}
