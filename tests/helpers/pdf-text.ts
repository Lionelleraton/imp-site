import { inflateSync } from "node:zlib";
import { PDFArray, PDFDocument, PDFName, PDFRawStream, type PDFObject } from "pdf-lib";

// Octets 0x80 à 0x9F de Windows-1252 (le décodeur de Node les lit comme Latin-1).
const CP1252_HIGH =
  "\u20ac\ufffd\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\ufffd\u017d\ufffd" +
  "\ufffd\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\ufffd\u017e\u0178";

function decodeWinAnsi(bytes: Buffer): string {
  return Array.from(bytes, (b) => (b >= 0x80 && b <= 0x9f ? CP1252_HIGH[b - 0x80] : String.fromCharCode(b))).join("");
}

export type TextRun = { text: string; x: number; fromTop: number };

/** Morceaux de texte de chaque page, avec leur position (x, distance depuis le haut). */
export async function pdfPagesRuns(bytes: Uint8Array): Promise<TextRun[][]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const height = page.getHeight();
    const ops = pageOps(doc, page);
    return [...ops.matchAll(/1 0 0 1 (-?[\d.]+) (-?[\d.]+) Tm\s*<([0-9A-Fa-f]*)>\s*Tj/g)].map((m) => ({
      text: decodeWinAnsi(Buffer.from(m[3], "hex")),
      x: Number(m[1]),
      fromTop: height - Number(m[2]),
    }));
  });
}

function pageOps(doc: PDFDocument, page: ReturnType<PDFDocument["getPages"]>[number]): string {
  const contents = page.node.Contents();
  const refs: PDFObject[] = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
  let ops = "";
  for (const ref of refs) {
    const stream = doc.context.lookup(ref);
    if (!(stream instanceof PDFRawStream)) continue;
    const filter = stream.dict.get(PDFName.of("Filter"));
    const raw = Buffer.from(stream.contents);
    ops += (filter ? inflateSync(raw) : raw).toString("latin1");
  }
  return ops;
}

/** Texte de chaque page d'un PDF fabriqué par pdf-lib (polices standard, WinAnsi). */
export async function pdfPagesText(bytes: Uint8Array): Promise<string[]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const ops = pageOps(doc, page);
    const texts = [...ops.matchAll(/<([0-9A-Fa-f]*)>\s*Tj/g)].map((m) => decodeWinAnsi(Buffer.from(m[1], "hex")));
    return texts.join("\n");
  });
}
