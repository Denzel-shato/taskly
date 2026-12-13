// lib/invoice-pdf.ts
//
// Generates a professional invoice PDF client-side. Returns a File
// (not a Blob) so it can be passed directly into sendMessage's `files`
// array without any wrapping at the call site.
//
// Only `client.name` is required — every other field (company, email,
// phone, address, agency logo/address/etc.) is optional and simply
// omitted from the layout if missing, so an incomplete client/agency
// record never breaks PDF generation.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatCurrency, formatDate } from "./format";
import { lineTotal, total as invoiceTotal } from "./money";
import type { Invoice } from "../types/client";
import type { AgencyBranding } from "../types/agency";

interface InvoicePdfClient {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}

const INK = "#18181b";
const MUTED = "#71717a";
const BRAND = "#3b82f6";
const LINE = "#e4e4e7";
/** Width (pt) of the Issue Date / Due Date / Status block, label column
 *  plus value column. Exported so the layout test can state its intent. */
export const META_BLOCK_WIDTH = 160;

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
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

export async function generateInvoicePdf(
  invoice: Invoice,
  client: InvoicePdfClient,
  agency: AgencyBranding
): Promise<File> {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 48;
  let cursorY = 56;

  // --- Letterhead ---
  let logoDataUrl: string | null = null;
  if (agency.logoUrl) {
    logoDataUrl = await loadImageAsDataUrl(agency.logoUrl);
  }
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, "PNG", marginX, cursorY - 12, 36, 36);
    } catch {
      logoDataUrl = null;
    }
  }

  const nameX = logoDataUrl ? marginX + 48 : marginX;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(INK);
  doc.text(agency.name, nameX, cursorY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  const agencyLines = [
    agency.address,
    [agency.email, agency.phone].filter(Boolean).join("  ·  "),
    agency.website,
  ].filter(Boolean) as string[];
  let agencyY = cursorY + 14;
  agencyLines.forEach((line) => {
    doc.text(line, nameX, agencyY);
    agencyY += 12;
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(BRAND);
  doc.text("INVOICE", pageWidth - marginX, cursorY, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(MUTED);
  doc.text(invoice.number, pageWidth - marginX, cursorY + 16, {
    align: "right",
  });

  cursorY = Math.max(agencyY, cursorY + 40) + 20;
  doc.setDrawColor(LINE);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 28;

  // --- Bill To + meta ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  doc.text("BILL TO", marginX, cursorY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(INK);
  let billY = cursorY + 16;
  doc.setFont("helvetica", "bold");
  doc.text(client.name, marginX, billY);
  doc.setFont("helvetica", "normal");
  const clientLines = [
    client.company,
    client.address,
    client.email,
    client.phone,
  ].filter(Boolean) as string[];
  clientLines.forEach((line) => {
    billY += 14;
    doc.setTextColor(MUTED);
    doc.text(line, marginX, billY);
  });

  // Two fixed columns: labels are left-aligned at one x, values are
  // right-aligned to the page margin (the same right edge as the INVOICE
  // heading and the table). The block is wide enough that the widest label
  // and the widest date never meet, so rows cannot overlap.
  const metaRight = pageWidth - marginX;
  const metaLabelX = metaRight - META_BLOCK_WIDTH;
  const metaLabels: Array<[string, string]> = [
    ["Issue Date", invoice.issuedDate ? formatDate(invoice.issuedDate) : "—"],
    ["Due Date", formatDate(invoice.dueDate)],
    [
      "Status",
      invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1),
    ],
  ];
  let metaY = cursorY;
  metaLabels.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(MUTED);
    doc.text(label, metaLabelX, metaY, { align: "left" });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(INK);
    doc.text(value, metaRight, metaY, { align: "right" });
    metaY += 16;
  });

  cursorY = Math.max(billY, metaY) + 32;

  // --- Line items table ---
  autoTable(doc, {
    startY: cursorY,
    margin: { left: marginX, right: marginX },
    head: [["Description", "Qty", "Unit Price", "Amount"]],
    body: invoice.lineItems.map((item) => [
      item.description,
      String(item.quantity),
      formatCurrency(item.unitPrice, invoice.currency),
      formatCurrency(
        lineTotal(item.quantity, item.unitPrice, invoice.currency),
        invoice.currency
      ),
    ]),
    styles: { font: "helvetica", fontSize: 10, textColor: INK, cellPadding: 8 },
    headStyles: {
      fillColor: [24, 24, 27],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [244, 244, 245] },
    columnStyles: {
      1: { halign: "right", cellWidth: 50 },
      2: { halign: "right", cellWidth: 90 },
      3: { halign: "right", cellWidth: 90 },
    },
  });

  // @ts-expect-error — lastAutoTable is attached by the autoTable plugin at runtime
  cursorY = doc.lastAutoTable.finalY + 28;

  // --- Total ---
  doc.setDrawColor(LINE);
  doc.line(
    pageWidth - marginX - 200,
    cursorY - 12,
    pageWidth - marginX,
    cursorY - 12
  );
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(INK);
  doc.text("Total", pageWidth - marginX - 200, cursorY);
  doc.text(
    // Recomputed from the printed lines so the document always adds up.
    formatCurrency(
      invoiceTotal(invoice.lineItems, invoice.currency),
      invoice.currency
    ),
    pageWidth - marginX,
    cursorY,
    { align: "right" }
  );
  cursorY += 32;

  // --- Notes ---
  if (invoice.notes) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(MUTED);
    doc.text("NOTES", marginX, cursorY);
    cursorY += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(INK);
    const wrapped = doc.splitTextToSize(invoice.notes, pageWidth - marginX * 2);
    doc.text(wrapped, marginX, cursorY);
  }

  // --- Footer ---
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(MUTED);
  doc.text(
    `${agency.name} · Thank you for your business.`,
    marginX,
    pageHeight - 32
  );

  const blob = doc.output("blob");
  return new File([blob], `${invoice.number}.pdf`, { type: "application/pdf" });
}
