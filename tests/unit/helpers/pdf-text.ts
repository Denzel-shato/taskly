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
