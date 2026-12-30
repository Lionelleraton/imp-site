import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { emptyDoc, type FactDoc } from "../src/lib/facturation/document.ts";
import { buildFactPdf } from "../src/lib/facturation/pdf.ts";
import { pdfPagesRuns, pdfPagesText } from "./helpers/pdf-text.ts";
import { PRESETS, presetLine } from "../src/lib/facturation/presets.ts";

function sample(overrides: Partial<FactDoc> = {}): FactDoc {
  const base = emptyDoc(overrides.type ?? "devis", overrides.lang ?? "fr", "2026-12-30");
  return {
    ...base,
    number: "1203",
    subject: "Séjour trail, 6 jours",
    client: { name: "Rossignol Chamonix", contact: "Camille Martin", address: "101 av. Michel Croz\n74400 Chamonix", email: "contact@example.com", phone: "04 50 00 00 00" },
    lines: [
      { description: "Journée photo et vidéo", detail: "Toute la journée sur place", qty: 6, unitPrice: 800 },
      { description: "Film monté de 3 à 5 minutes", detail: "", qty: 1, unitPrice: 1200 },
      { description: "Prises de vue au drone", detail: "", qty: 1, unitPrice: 0 },
    ],
    ...overrides,
  };
}

// Texte de tout le document, espaces normalisés (une phrase peut passer à la ligne).
const textOf = async (doc: FactDoc) => (await pdfPagesText(await buildFactPdf(doc))).join("\n").replace(/\s+/g, " ");

test("a French quote shows the header, both parties and the subject", async () => {
  const t = await textOf(sample());
  for (const s of [
    "DEVIS",
    "DEVIS N°1203",
    "DATE : 30/12/2026",
    "ÉCHÉANCE : À réception",
    "ÉMETTEUR :",
    "InMotion Performance",
    "Lionel Jouannaud EI",
    "215 chemin des Favrands",
    "74400 Chamonix-Mont-Blanc",
    "lioneljouannaud@gmail.com",
    "SIREN 953 801 511",
    "DESTINATAIRE :",
    "Rossignol Chamonix",
    "Camille Martin",
    "101 av. Michel Croz",
    "74400 Chamonix",
    "OBJET :",
    "Séjour trail, 6 jours",
  ]) {
    assert.ok(t.includes(s), `missing « ${s} »`);
  }
});

test("a French quote lists the lines, the totals and the payment details", async () => {
  const t = await textOf(sample());
  for (const s of [
    "DESCRIPTION :",
    "QTÉ :",
    "PRIX UNITAIRE HT :",
    "Journée photo et vidéo",
    "Toute la journée sur place",
    "800,00 €",
    "4 800,00 €",
    "1 200,00 €",
    "Inclus",
    "TOTAL HT",
    "6 000,00 €",
    "TVA non applicable - art. 293 B",
    "TOTAL TTC",
    "RÈGLEMENT :",
    "Virement bancaire",
    "IBAN : FR76 4061 8804 1800 0405 5915 142",
    "TERMES & CONDITIONS",
    "Bon pour accord",
    "DROITS D'UTILISATION :",
    "Cession des droits de reproduction",
  ]) {
    assert.ok(t.includes(s), `missing « ${s} »`);
  }
});

test("an invoice says FACTURE and carries the late payment mentions", async () => {
  const t = await textOf(sample({ type: "facture", terms: emptyDoc("facture", "fr", "2026-12-30").terms }));
  assert.ok(t.includes("FACTURE N°1203"));
  assert.ok(t.includes("40 €"));
  assert.ok(t.includes("L441-10"));
  assert.ok(!t.includes("DEVIS"));
});

test("an English invoice is in English", async () => {
  const doc = sample({ type: "facture", lang: "en" });
  doc.terms = emptyDoc("facture", "en", "2026-12-30").terms;
  const t = await textOf(doc);
  for (const s of ["INVOICE", "INVOICE No. 1203", "DATE: 30/12/2026", "DUE: On receipt", "FROM:", "TO:", "SUBJECT:", "QTY:", "€4,800.00", "Included", "SUBTOTAL", "USAGE RIGHTS:", "PAYMENT:", "Bank transfer", "TERMS & CONDITIONS"]) {
    assert.ok(t.includes(s), `missing « ${s} »`);
  }
  assert.ok(!t.includes("ÉMETTEUR"));
});

test("no usage rights block when it is switched off", async () => {
  const doc = sample();
  doc.rights = { ...doc.rights, enabled: false };
  assert.ok(!(await textOf(doc)).includes("DROITS D'UTILISATION"));
});

test("no subject line when the subject is empty", async () => {
  assert.ok(!(await textOf(sample({ subject: "" }))).includes("OBJET"));
});

test("the PDF carries its title and author", async () => {
  const pdf = await PDFDocument.load(await buildFactPdf(sample({ type: "facture" })));
  assert.equal(pdf.getTitle(), "Facture 1203");
  assert.equal(pdf.getAuthor(), "InMotion Performance");
});

test("a long document flows onto more pages, footer on the last one, pages numbered", async () => {
  const doc = sample();
  doc.lines = Array.from({ length: 60 }, (_, i) => ({
    description: `Prestation numéro ${i + 1}`,
    detail: "Détail de la prestation",
    qty: 1,
    unitPrice: 100,
  }));
  const pages = await pdfPagesText(await buildFactPdf(doc));
  assert.ok(pages.length >= 2, `${pages.length} page(s)`);
  assert.ok(pages.at(-1)!.includes("RÈGLEMENT :"));
  assert.ok(!pages[0].includes("RÈGLEMENT :"));
  assert.ok(pages[0].includes(`Page 1 / ${pages.length}`));
  assert.ok(pages[1].includes("DESCRIPTION :"), "the table header comes back on the next page");
  assert.ok(pages.join("\n").includes("Prestation numéro 60"));
  assert.ok(pages.join("\n").includes("6 000,00 €"));
});

test("a single page document has no page number", async () => {
  const pages = await pdfPagesText(await buildFactPdf(sample()));
  assert.equal(pages.length, 1);
  assert.ok(!pages[0].includes("Page 1"));
});

test("a long description wraps instead of running off the page", async () => {
  const long = "Couverture photo et vidéo complète du séjour, avec les départs matinaux, les sentiers, les repas et les dîners d'adieu";
  const doc = sample();
  doc.lines = [{ description: long, detail: "", qty: 1, unitPrice: 100 }];
  const runs = (await pdfPagesText(await buildFactPdf(doc)))[0].split("\n");
  assert.ok(!runs.includes(long), "the description should be split over several lines");
  assert.ok(runs.some((r) => r.startsWith("Couverture photo")));
});

test("characters the PDF fonts cannot draw do not break the export", async () => {
  const doc = sample();
  doc.client.name = "Équipe 🏔️ Mont-Blanc 雪";
  doc.lines[0].description = "Journée\tphoto ✓ et vidéo";
  const t = await textOf(doc);
  assert.ok(t.includes("Équipe"));
  assert.ok(t.includes("Mont-Blanc"));
});

test("the table headers do not touch each other", async () => {
  const runs = (await pdfPagesRuns(await buildFactPdf(sample())))[0];
  const bold = await (await PDFDocument.create()).embedFont(StandardFonts.HelveticaBold);
  const qty = runs.find((r) => r.text === "QTÉ :")!;
  const unit = runs.find((r) => r.text === "PRIX UNITAIRE HT :")!;
  assert.ok(qty.x + bold.widthOfTextAtSize("QTÉ :", 10) + 6 <= unit.x, `QTÉ ends at ${qty.x + bold.widthOfTextAtSize("QTÉ :", 10)}, PRIX starts at ${unit.x}`);
});

test("on a single page, payment and terms sit at the bottom like the IMP model", async () => {
  const doc = sample();
  doc.rights = { ...doc.rights, enabled: false };
  const pages = await pdfPagesRuns(await buildFactPdf(doc));
  assert.equal(pages.length, 1);
  assert.equal(pages[0].find((r) => r.text === "RÈGLEMENT :")!.fromTop, 690);
});

test("when payment and terms need a page of their own, they start at the top of it", async () => {
  // Le devis du brief : 6 jours, film, clips, témoignages, drone, photos, droits publicitaires.
  const doc = sample({ lines: [] });
  for (const [id, qty] of [["journee-photo-video", 6], ["film", 1], ["clips", 1], ["temoignages", 1], ["drone", 1], ["photos-triees", 1], ["licence", 1]] as const) {
    const line = presetLine(PRESETS.find((p) => p.id === id)!, "fr", doc.lines);
    doc.lines.push({ ...line, qty });
  }
  const pages = await pdfPagesRuns(await buildFactPdf(doc));
  const last = pages.at(-1)!;
  const payment = last.find((r) => r.text === "RÈGLEMENT :")!;
  assert.equal(pages.length, 2);
  assert.ok(!last.some((r) => r.text.startsWith("TOTAL")), "totals stay on the first page");
  assert.ok(payment.fromTop < 120, `RÈGLEMENT at ${payment.fromTop}`);
});
