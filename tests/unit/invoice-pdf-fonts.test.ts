import { readFile } from "node:fs/promises";
import { jsPDF } from "jspdf";
import { describe, expect, it } from "vitest";

const FONTS = [
  ["Newsreader", "pdf-newsreader.ttf", "TasklyNewsreader"],
  ["Schibsted Grotesk", "pdf-schibsted-grotesk.ttf", "TasklyGrotesk"],
  ["IBM Plex Mono", "pdf-ibm-plex-mono.ttf", "TasklyMono"],
] as const;

describe("invoice PDF typefaces", () => {
  it.each(FONTS)("registers and embeds %s in jsPDF", async (_label, fileName, family) => {
    const bytes = await readFile(new URL(`../../public/fonts/${fileName}`, import.meta.url));
    const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });

    doc.addFileToVFS(fileName, bytes.toString("base64"));
    doc.addFont(fileName, family, "normal");
    doc.setFont(family, "normal");
    doc.setFontSize(12);
    doc.text("Invoice 13 Dec 2026 $2,430.50", 48, 64);

    const output = doc.output("arraybuffer");
    expect(output.byteLength).toBeGreaterThan(1000);
  });
});
