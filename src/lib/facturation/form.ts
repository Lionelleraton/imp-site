// État de l'écran de saisie et ses transformations (pur, testé).
// Les montants restent du texte pendant la saisie (« 1,5 », « 1 200 ») et ne
// deviennent des nombres qu'au moment de calculer ou d'exporter.

import type { Lang } from "../../i18n/config.ts";
import { defaultDue, defaultTerms, emptyDoc, nextNumber, type DocType, type FactDoc, type FactLine } from "./document.ts";
import { presetLine, type Preset } from "./presets.ts";

export type LineState = { id: string; description: string; detail: string; qty: string; unitPrice: string };
export type FormState = Omit<FactDoc, "lines"> & { lines: LineState[] };
/** Dernier numéro exporté sur cet appareil, par type de document. */
export type LastNumbers = Record<DocType, string | null>;

export function parseAmount(s: string): number {
  const clean = s.replace(/[\s\u00a0\u202f€]/g, "").replace(",", ".");
  return clean === "" ? Number.NaN : Number(clean);
}

export function toInput(n: number): string {
  return String(n).replace(".", ",");
}

export function lineState(l: FactLine, id: string): LineState {
  return { id, description: l.description, detail: l.detail, qty: toInput(l.qty), unitPrice: toInput(l.unitPrice) };
}

export function formToDoc(f: FormState): FactDoc {
  return {
    ...f,
    client: { ...f.client },
    rights: { ...f.rights, supports: [...f.rights.supports] },
    terms: [...f.terms],
    lines: f.lines.map((l) => ({
      description: l.description,
      detail: l.detail,
      qty: parseAmount(l.qty),
      unitPrice: parseAmount(l.unitPrice),
    })),
  };
}

export function suggestNumber(last: string | null): string {
  return last ? nextNumber(last) : "";
}

export function freshForm(type: DocType, lang: Lang, today: string, last: LastNumbers): FormState {
  return { ...emptyDoc(type, lang, today), number: suggestNumber(last[type]), lines: [] };
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Change le type ; les conditions et le numéro par défaut suivent, pas ceux tapés à la main. */
export function withType(f: FormState, type: DocType, last: LastNumbers): FormState {
  if (type === f.type) return f;
  const terms = same(f.terms, defaultTerms(f.type, f.lang)) ? defaultTerms(type, f.lang) : f.terms;
  const number = f.number === "" || f.number === suggestNumber(last[f.type]) ? suggestNumber(last[type]) : f.number;
  return { ...f, type, terms, number };
}

/** Change la langue du document ; seuls l'échéance et les conditions par défaut sont traduites. */
export function withLang(f: FormState, lang: Lang): FormState {
  if (lang === f.lang) return f;
  const due = f.due === defaultDue(f.lang) ? defaultDue(lang) : f.due;
  const terms = same(f.terms, defaultTerms(f.type, f.lang)) ? defaultTerms(f.type, lang) : f.terms;
  return { ...f, lang, due, terms };
}

/** Le devis accepté devient une facture : même client, mêmes lignes, nouveau numéro, date du jour. */
export function toInvoice(f: FormState, last: LastNumbers, today: string): FormState {
  const terms = same(f.terms, defaultTerms(f.type, f.lang)) ? defaultTerms("facture", f.lang) : f.terms;
  return { ...f, type: "facture", number: suggestNumber(last.facture), date: today, due: defaultDue(f.lang), terms };
}

/** Ajoute une ligne toute prête. Les droits publicitaires cochent aussi l'usage « Publicité ». */
export function withPreset(f: FormState, preset: Preset, id: string): FormState {
  const counted = formToDoc(f).lines.filter((l) => Number.isFinite(l.qty) && Number.isFinite(l.unitPrice));
  const lines = [...f.lines, lineState(presetLine(preset, f.lang, counted), id)];
  if (preset.id !== "licence") return { ...f, lines };
  const supports = f.rights.supports.includes("ads") ? f.rights.supports : [...f.rights.supports, "ads" as const];
  return { ...f, lines, rights: { ...f.rights, enabled: true, supports } };
}
