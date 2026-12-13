// Extracts the text of a generated PDF so tests assert on what a client
// would actually read, not on how the PDF was assembled.
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

export async function pdfText(file: File | Blob): Promise<string> {
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    pages.push(
      content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
    );
  }
  return pages.join("\n");
}

export interface PdfTextItem {
  str: string;
  /** Left edge, in points from the left of the page. */
  x: number;
  /** Baseline, in points from the bottom of the page. */
  y: number;
  width: number;
  /** Right edge: x + width. */
  right: number;
}

/** Positioned text runs of page 1, so layout (alignment, overlap) can be
 *  asserted on real coordinates rather than on extracted text alone. */
export async function pdfItems(file: File | Blob): Promise<{ items: PdfTextItem[]; pageWidth: number }> {
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
  const page = await doc.getPage(1);
  const content = await page.getTextContent();
  const items: PdfTextItem[] = [];
  for (const item of content.items) {
    if (!("str" in item) || item.str.trim() === "") continue;
    const x = item.transform[4];
    items.push({ str: item.str.trim(), x, y: item.transform[5], width: item.width, right: x + item.width });
  }
  return { items, pageWidth: page.view[2] - page.view[0] };
}
