// État de l'écran de saisie et ses transformations (pur, testé).
// Les montants restent du texte pendant la saisie (« 1,5 », « 1 200 ») et ne
// deviennent des nombres qu'au moment de calculer ou d'exporter.

import type { Lang } from "../../i18n/config.ts";
import { defaultDue, defaultTerms, emptyDoc, nextNumber, type DocType, type FactDoc, type FactLine } from "./document.ts";
import type { StoredDoc } from "./history.ts";
import { presetLine, type Preset } from "./presets.ts";

export type LineState = { id: string; description: string; detail: string; qty: string; unitPrice: string };
export type FormState = Omit<FactDoc, "lines"> & {
  lines: LineState[];
  /** Document du suivi que ce formulaire modifie (absent pour un nouveau document). */
  docId?: string;
  /** Facture : devis du suivi dont elle est issue. */
  quoteId?: string;
};
/** Dernier numéro connu (appareil ou suivi), par type de document. */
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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- le lien avec le suivi ne va pas dans le document
  const { docId, quoteId, ...rest } = f;
  return {
    ...rest,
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

/** Derniers numéros faits avec l'app IMP Facturation : la numérotation continue à partir d'eux. */
export const LAST_IMP_NUMBERS: Record<DocType, string> = { devis: "1202", facture: "2620" };

function trailingNumber(s: string): number {
  const m = /(\d+)\D*$/.exec(s);
  return m ? Number(m[1]) : -1;
}

/** Numéro qui suit le dernier connu, sans jamais repartir en dessous des derniers numéros IMP. */
export function suggestNumber(last: string | null, type: DocType): string {
  const seed = LAST_IMP_NUMBERS[type];
  const base = last && trailingNumber(last) >= trailingNumber(seed) ? last : seed;
  return nextNumber(base);
}

/** Garde, pour chaque type, le plus grand des deux derniers numéros connus. */
export function mergeLast(a: LastNumbers, b: LastNumbers): LastNumbers {
  const pick = (x: string | null, y: string | null) => (x === null ? y : y === null ? x : trailingNumber(y) > trailingNumber(x) ? y : x);
  return { devis: pick(a.devis, b.devis), facture: pick(a.facture, b.facture) };
}

/** Le numéro proposé suit le suivi quand il arrive ; un numéro tapé à la main ne bouge pas. */
export function refreshSuggested(f: FormState, before: LastNumbers, after: LastNumbers): FormState {
  if (f.docId || f.number !== suggestNumber(before[f.type], f.type)) return f;
  const number = suggestNumber(after[f.type], f.type);
  return number === f.number ? f : { ...f, number };
}

export function freshForm(type: DocType, lang: Lang, today: string, last: LastNumbers): FormState {
  return { ...emptyDoc(type, lang, today), number: suggestNumber(last[type], type), lines: [] };
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Change le type ; les conditions et le numéro par défaut suivent, pas ceux tapés à la main. */
export function withType(f: FormState, type: DocType, last: LastNumbers): FormState {
  if (type === f.type) return f;
  const terms = same(f.terms, defaultTerms(f.type, f.lang)) ? defaultTerms(type, f.lang) : f.terms;
  const number = f.number === "" || f.number === suggestNumber(last[f.type], f.type) ? suggestNumber(last[type], type) : f.number;
  // Un autre type, c'est un autre document : celui du suivi reste tel quel.
  return { ...f, type, terms, number, docId: undefined, quoteId: undefined };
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
  const quoteId = f.type === "devis" ? f.docId : f.quoteId;
  return { ...f, type: "facture", number: suggestNumber(last.facture, "facture"), date: today, due: defaultDue(f.lang), terms, docId: undefined, quoteId };
}

/** Ouvre un document du suivi dans le formulaire. */
export function fromStored(s: StoredDoc, id: () => string): FormState {
  const d = s.doc;
  return {
    ...d,
    client: { ...d.client },
    rights: { ...d.rights, supports: [...d.rights.supports] },
    terms: [...d.terms],
    lines: d.lines.map((l) => lineState(l, id())),
    docId: s.id,
    quoteId: s.quoteId,
  };
}

/** Copie d'un document du suivi : nouveau numéro, date du jour, pas de lien. */
export function duplicateOf(s: StoredDoc, last: LastNumbers, today: string, id: () => string): FormState {
  const f = fromStored(s, id);
  return { ...f, number: suggestNumber(last[f.type], f.type), date: today, docId: undefined, quoteId: undefined };
}

/** Ajoute une ligne toute prête. Les droits publicitaires cochent aussi l'usage « Publicité ». */
export function withPreset(f: FormState, preset: Preset, id: string): FormState {
  const counted = formToDoc(f).lines.filter((l) => Number.isFinite(l.qty) && Number.isFinite(l.unitPrice));
  const lines = [...f.lines, lineState(presetLine(preset, f.lang, counted), id)];
  if (preset.id !== "licence") return { ...f, lines };
  const supports = f.rights.supports.includes("ads") ? f.rights.supports : [...f.rights.supports, "ads" as const];
  return { ...f, lines, rights: { ...f.rights, enabled: true, supports } };
}
