// PDF des devis et factures de l'outil caché : même mise en page que le PDF
// du simulateur et que les devis de l'app IMP (fond crème, liseré, logo,
// émetteur à gauche, destinataire à droite, tableau, règlement, termes).
// Passe sur plusieurs pages si besoin ; règlement et termes en bas de la dernière.

import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import type { Lang } from "../../i18n/config.ts";
import { IMP_LOGO_PATH, IMP_LOGO_VIEWBOX } from "../imp-logo-path.ts";
import { A4, BG, BORDER, CM, CMR, EMETTEUR, GREY, INK, LINE, formatEuro, winAnsi, wrapText } from "../pdf-common.ts";
import { docTotal, formatDocDate, formatQty, lineTotal, rightsParagraphs, type DocType, type FactDoc } from "./document.ts";

type Labels = {
  title: Record<DocType, string>;
  number: Record<DocType, string>;
  meta: Record<DocType, string>;
  date: string;
  due: string;
  from: string;
  to: string;
  subject: string;
  description: string;
  qty: string;
  unitPrice: string;
  lineTotal: string;
  included: string;
  subtotal: string;
  vat: string;
  total: string;
  rights: string;
  payment: string;
  transfer: string;
  bank: string;
  colon: string;
  terms: string;
};

const LABELS: Record<Lang, Labels> = {
  fr: {
    title: { devis: "DEVIS", facture: "FACTURE" },
    number: { devis: "DEVIS N°", facture: "FACTURE N°" },
    meta: { devis: "Devis", facture: "Facture" },
    date: "DATE : ",
    due: "ÉCHÉANCE : ",
    from: "ÉMETTEUR :",
    to: "DESTINATAIRE :",
    subject: "OBJET :",
    description: "DESCRIPTION :",
    qty: "QTÉ :",
    unitPrice: "PRIX UNITAIRE HT :",
    lineTotal: "TOTAL HT :",
    included: "Inclus",
    subtotal: "TOTAL HT",
    vat: "TVA non applicable - art. 293 B",
    total: "TOTAL TTC",
    rights: "DROITS D'UTILISATION :",
    payment: "RÈGLEMENT :",
    transfer: "Virement bancaire",
    bank: "Banque : ",
    colon: " : ",
    terms: "TERMES & CONDITIONS",
  },
  en: {
    title: { devis: "QUOTE", facture: "INVOICE" },
    number: { devis: "QUOTE No. ", facture: "INVOICE No. " },
    meta: { devis: "Quote", facture: "Invoice" },
    date: "DATE: ",
    due: "DUE: ",
    from: "FROM:",
    to: "TO:",
    subject: "SUBJECT:",
    description: "DESCRIPTION:",
    qty: "QTY:",
    unitPrice: "UNIT PRICE:",
    lineTotal: "TOTAL:",
    included: "Included",
    subtotal: "SUBTOTAL",
    vat: "VAT not applicable - art. 293 B CGI",
    total: "TOTAL",
    rights: "USAGE RIGHTS:",
    payment: "PAYMENT:",
    transfer: "Bank transfer",
    bank: "Bank: ",
    colon: ": ",
    terms: "TERMS & CONDITIONS",
  },
};

const TOP = 70; // haut du contenu sur les pages suivantes
const BOTTOM = 790; // limite basse du contenu qui coule
const FOOT_TOP = 690; // règlement et termes, comme sur le modèle IMP
const QTY_R = 362; // laisse un blanc avant « PRIX UNITAIRE HT : »
const PU_R = 470;
const DESC_W = 290;

export async function buildFactPdf(doc: FactDoc): Promise<Uint8Array> {
  const lang = doc.lang;
  const L = LABELS[lang];
  const euro = (n: number) => formatEuro(n, lang);

  const pdf = await PDFDocument.create();
  pdf.setTitle(`${L.meta[doc.type]} ${doc.number}`);
  pdf.setAuthor(EMETTEUR.name);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const Y = (fromTop: number) => A4.h - fromTop;

  const pages: PDFPage[] = [];
  let page!: PDFPage;
  let t = TOP;

  const addPage = () => {
    page = pdf.addPage([A4.w, A4.h]);
    page.drawRectangle({ x: 0, y: 0, width: A4.w, height: A4.h, color: BG });
    page.drawRectangle({ x: 22, y: 22, width: A4.w - 44, height: A4.h - 44, borderColor: BORDER, borderWidth: 1 });
    pages.push(page);
    t = TOP;
  };
  const text = (s: string, x: number, fromTop: number, size = 10, f: PDFFont = font, color = INK) =>
    page.drawText(winAnsi(s), { x, y: Y(fromTop), size, font: f, color });
  const right = (s: string, xRight: number, fromTop: number, size = 10, f: PDFFont = font, color = INK) => {
    const str = winAnsi(s);
    page.drawText(str, { x: xRight - f.widthOfTextAtSize(str, size), y: Y(fromTop), size, font: f, color });
  };
  const hr = (fromTop: number) =>
    page.drawLine({ start: { x: CM, y: Y(fromTop) }, end: { x: CMR, y: Y(fromTop) }, thickness: 1, color: LINE });
  const wrap = (s: string, size: number, width: number) => {
    const lines = wrapText(font, winAnsi(s), size, width);
    return lines.length ? lines : [""];
  };

  // ── En-tête ──
  addPage();
  page.drawSvgPath(IMP_LOGO_PATH, { x: CM, y: Y(52), scale: 150 / IMP_LOGO_VIEWBOX.w, color: INK });
  right(L.title[doc.type], CMR, 82, 38, bold);
  right(`${L.number[doc.type]}${doc.number}`, CMR, 101, 12.5, bold);
  right(`${L.date}${formatDocDate(doc.date)}`, CMR, 117, 10.5, font, GREY);
  if (doc.due) right(`${L.due}${doc.due}`, CMR, 132, 10.5, font, GREY);

  // ── Émetteur / destinataire ──
  const blockTop = 182;
  text(L.from, CM, blockTop, 11, bold);
  right(L.to, CMR, blockTop, 11, bold);
  const emetteur = [
    EMETTEUR.name,
    `${EMETTEUR.contact} EI`,
    EMETTEUR.street,
    EMETTEUR.city,
    EMETTEUR.email,
    EMETTEUR.phone,
    `SIREN ${EMETTEUR.siren}`,
  ];
  const c = doc.client;
  const destinataire = [c.name, c.contact, ...c.address.split(/\r?\n/), c.email, c.phone]
    .map(winAnsi)
    .filter(Boolean)
    .flatMap((s) => wrap(s, 10.5, (CMR - CM) / 2 - 10));
  const lineStart = blockTop + 20;
  const lh = 15.5;
  emetteur.forEach((l, i) => text(l, CM, lineStart + i * lh, 10.5, font, GREY));
  destinataire.forEach((l, i) => right(l, CMR, lineStart + i * lh, 10.5, font, GREY));
  t = lineStart + (Math.max(emetteur.length, destinataire.length) - 1) * lh;

  // ── Objet ──
  if (doc.subject) {
    t += 30;
    text(L.subject, CM, t, 10.5, bold);
    const x = CM + bold.widthOfTextAtSize(`${L.subject} `, 10.5);
    const lines = wrap(doc.subject, 10.5, CMR - x);
    lines.forEach((l, i) => text(l, x, t + i * 14, 10.5));
    t += (lines.length - 1) * 14;
  }
  t += 34;

  // ── Tableau ──
  const tableHeader = () => {
    text(L.description, CM, t, 10, bold);
    right(L.qty, QTY_R, t, 10, bold);
    right(L.unitPrice, PU_R, t, 10, bold);
    right(L.lineTotal, CMR, t, 10, bold);
    t += 10;
    hr(t);
    t += 22;
  };
  tableHeader();
  for (const l of doc.lines) {
    const desc = wrap(l.description, 11, DESC_W);
    const detail = l.detail ? wrap(l.detail, 8.5, DESC_W) : [];
    const height = (desc.length - 1) * 14 + (detail.length ? 13 + (detail.length - 1) * 11 : 0);
    if (t + height > BOTTOM) {
      addPage();
      tableHeader();
    }
    desc.forEach((d, i) => text(d, CM, t + i * 14, 11));
    right(formatQty(l.qty, lang), QTY_R, t, 11);
    if (l.unitPrice === 0) {
      right(L.included, CMR, t, 11);
    } else {
      right(euro(l.unitPrice), PU_R, t, 11);
      right(euro(lineTotal(l)), CMR, t, 11);
    }
    let y = t + (desc.length - 1) * 14;
    if (detail.length) {
      y += 13;
      detail.forEach((d, i) => text(d, CM, y + i * 11, 8.5, font, GREY));
      y += (detail.length - 1) * 11;
    }
    t = y + 22;
  }

  // ── Totaux ──
  if (t + 63 > BOTTOM) {
    addPage();
  } else {
    t += 4;
    hr(t);
    t += 24;
  }
  const total = docTotal(doc);
  right(L.subtotal, CMR - 150, t, 11, bold);
  right(euro(total), CMR, t, 11);
  t += 15;
  right(L.vat, CMR, t, 9, font, GREY);
  t += 20;
  right(L.total, CMR - 150, t, 12, bold);
  right(euro(total), CMR, t, 13.5, bold);

  // ── Droits d'utilisation ──
  const rights = rightsParagraphs(doc.rights, lang);
  if (rights.length) {
    // Même style que les termes et conditions du bas : compact, pour qu'un devis court tienne sur une page.
    t += 28;
    if (t + 40 > BOTTOM) addPage();
    text(L.rights, CM, t, 11, bold);
    t += 18;
    for (const para of rights) {
      for (const line of wrap(para, 8.5, CMR - CM)) {
        if (t > BOTTOM) addPage();
        text(line, CM, t, 8.5, font, GREY);
        t += 11.5;
      }
      t += 2;
    }
  }

  // ── Règlement / termes, en bas de la dernière page ──
  const colR = A4.w / 2 + 6;
  const reglement = [
    L.transfer,
    `${L.bank}${EMETTEUR.bank}`,
    `IBAN${L.colon}${EMETTEUR.iban}`,
    `BIC${L.colon}${EMETTEUR.bic}`,
  ];
  const termLines = doc.terms.map((p) => wrap(p, 8.5, CMR - colR));
  const termsHeight = termLines.length ? 20 + termLines.reduce((h, ls) => h + ls.length * 11.5 + 4, 0) : 0;
  const footerHeight = Math.max(termsHeight, 22 + reglement.length * 14);
  let footTop = Math.min(FOOT_TOP, 800 - footerHeight);
  if (t + 16 > footTop) {
    // Seuls sur leur page : en haut plutôt qu'au bas d'une page vide.
    addPage();
    footTop = TOP + 10;
  }

  text(L.payment, CM, footTop, 11, bold);
  reglement.forEach((l, i) => text(l, CM, footTop + 22 + i * 14, 9.5, font, GREY));
  if (termLines.length) {
    text(L.terms, colR, footTop, 11, bold);
    let tt = footTop + 20;
    for (const lines of termLines) {
      for (const l of lines) {
        text(l, colR, tt, 8.5, font, GREY);
        tt += 11.5;
      }
      tt += 4;
    }
  }

  // ── Numéros de page (seulement s'il y en a plusieurs) ──
  if (pages.length > 1) {
    pages.forEach((p, i) => {
      const s = `Page ${i + 1} / ${pages.length}`;
      p.drawText(s, { x: A4.w / 2 - font.widthOfTextAtSize(s, 8) / 2, y: Y(811), size: 8, font, color: GREY });
    });
  }

  return pdf.save();
}
