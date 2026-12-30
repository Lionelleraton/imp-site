// Outils communs aux PDF d'InMotion Performance (estimation du simulateur,
// devis et factures de l'outil caché) : même DA que les devis de l'app IMP.

import { rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { CONTACT } from "../site/contact.ts";
import { NUMBER_LOCALE, type Lang } from "../i18n/config.ts";

// Montants toujours en 2 décimales sur le PDF (format facture : « 660,00 € »).
export function formatEuro(n: number, lang: Lang): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[lang], {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export const EMETTEUR = {
  name: "InMotion Performance",
  contact: "Lionel Jouannaud",
  address: "215 chemin des Favrands, 74400 Chamonix-Mont-Blanc",
  street: CONTACT.address.street,
  city: `${CONTACT.address.postalCode} ${CONTACT.address.locality}`,
  email: CONTACT.email,
  phone: "+33 6 65 62 00 84",
  siren: "953 801 511",
  bank: "Boursorama",
  iban: "FR76 4061 8804 1800 0405 5915 142",
  bic: "BOUS FRPP XXX",
};

// ── Palette (identique à la DA du site : crème + encre) ──
export const BG = rgb(0.957, 0.945, 0.91); // crème #F4F1E8
export const BORDER = rgb(0.8, 0.78, 0.72); // liseré
export const INK = rgb(0.11, 0.12, 0.12); // quasi-noir
export const GREY = rgb(0.42, 0.43, 0.44); // texte secondaire
export const LINE = rgb(0.8, 0.78, 0.72); // filets de tableau

export const A4 = { w: 595.28, h: 841.89 };
export const CM = 47; // marge de contenu gauche
export const CMR = A4.w - CM; // marge de contenu droite

// pdf-lib (WinAnsi) ne gère pas certains caractères Unicode : on les remplace.
export function san(s: string): string {
  return (s ?? "")
    .replace(/[\u00a0\u202f\u2009]/g, " ")
    .replace(/\u2248/g, "~") // ≈
    .replace(/\u2212/g, "-") // signe moins
    .replace(/[\u2192\u2713\u26a0]/g, "-"); // flèche, coche, alerte (€ est supporté par WinAnsi)
}

/** Coupe un texte en lignes qui tiennent dans maxWidth. */
export function wrapText(font: PDFFont, text: string, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  const words = san(text).split(/\s+/).filter(Boolean);
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(test, size) > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Rend une liste de paragraphes avec retour à la ligne automatique.
export function drawParagraphs(
  page: PDFPage,
  font: PDFFont,
  paragraphs: string[],
  opts: {
    x: number;
    fromTop: number;
    maxWidth: number;
    size: number;
    lh: number;
    color: ReturnType<typeof rgb>;
    gap: number;
    Y: (t: number) => number;
  }
) {
  let t = opts.fromTop;
  for (const para of paragraphs) {
    for (const line of wrapText(font, para, opts.size, opts.maxWidth)) {
      page.drawText(line, {
        x: opts.x,
        y: opts.Y(t),
        size: opts.size,
        font,
        color: opts.color,
      });
      t += opts.lh;
    }
    t += opts.gap;
  }
  return t;
}
