// Historique des devis et factures : statuts, numéros, chiffres, filtres.
// Fonctions pures, sans stockage : store.ts lit et écrit, les routes appellent ces fonctions.

import { docTotal, validateDoc, type DocType, type FactDoc } from "./document.ts";

export type DocStatus = "draft" | "sent" | "accepted" | "refused" | "paid";

export type StoredDoc = {
  id: string;
  doc: FactDoc;
  status: DocStatus;
  createdAt: string;
  updatedAt: string;
  /** Date de paiement AAAA-MM-JJ, seulement pour une facture payée. */
  paidAt?: string;
  /** Facture : devis d'origine. */
  quoteId?: string;
  /** Devis : facture qui en est issue. */
  invoiceId?: string;
};

export type LastNumbers = Record<DocType, string | null>;
export type Period = { year: number; month?: number };
export type Tone = "muted" | "info" | "success" | "danger";

type Fail = { error: string };
type Changed = { docs: StoredDoc[]; saved: StoredDoc };

export const STATUSES: Record<DocType, DocStatus[]> = {
  devis: ["draft", "sent", "accepted", "refused"],
  facture: ["draft", "sent", "paid"],
};

const LABELS: Record<DocType, Partial<Record<DocStatus, string>>> = {
  devis: { draft: "Brouillon", sent: "Envoyé", accepted: "Accepté", refused: "Refusé" },
  facture: { draft: "Brouillon", sent: "À payer", paid: "Payée" },
};

const TONES: Record<DocStatus, Tone> = {
  draft: "muted",
  sent: "info",
  accepted: "success",
  refused: "muted",
  paid: "success",
};

export function statusLabel(type: DocType, status: DocStatus): string {
  return LABELS[type][status] ?? status;
}

// ---- Dates (AAAA-MM-JJ, calculées en UTC pour ne pas dépendre du fuseau) ----

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isIsoDate(s: unknown): s is string {
  if (typeof s !== "string") return false;
  const m = ISO_DATE.exec(s);
  if (!m) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function endOfMonth(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
}

/** Délai légal par défaut quand rien n'est fixé (art. L441-10 du Code de commerce). */
const DEFAULT_DELAY_DAYS = 30;

/**
 * Échéance lue dans le texte libre du document :
 * une date écrite (JJ/MM/AAAA), « N jours » (éventuellement « fin de mois »),
 * ou « À réception » qui laisse le délai légal de 30 jours. Sinon null.
 */
export function dueDate(doc: Pick<FactDoc, "date" | "due">): string | null {
  if (!isIsoDate(doc.date)) return null;
  const text = doc.due.trim().toLowerCase();
  const written = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(text);
  if (written) {
    const iso = `${written[3]}-${written[2].padStart(2, "0")}-${written[1].padStart(2, "0")}`;
    return isIsoDate(iso) ? iso : null;
  }
  const days = /(\d{1,3})\s*(jours?|days?)/.exec(text);
  if (days) {
    const due = addDays(doc.date, Number(days[1]));
    return /fin de mois|end of month/.test(text) ? endOfMonth(due) : due;
  }
  if (/r[ée]ception|receipt/.test(text)) return addDays(doc.date, DEFAULT_DELAY_DAYS);
  return null;
}

export function isOverdue(s: StoredDoc, today: string): boolean {
  if (s.doc.type !== "facture" || s.status !== "sent") return false;
  const due = dueDate(s.doc);
  return due !== null && today > due;
}

/** Statut affiché dans la liste : « En retard » et « Facturé » sont calculés. */
export function displayStatus(s: StoredDoc, today: string): { label: string; tone: Tone } {
  if (isOverdue(s, today)) return { label: "En retard", tone: "danger" };
  if (s.doc.type === "devis" && s.status === "accepted" && s.invoiceId) return { label: "Facturé", tone: "success" };
  return { label: statusLabel(s.doc.type, s.status), tone: TONES[s.status] };
}

// ---- Numéros ----

function trailing(n: string): number {
  const m = /(\d+)\D*$/.exec(n);
  return m ? Number(m[1]) : -1;
}

/** Le plus grand numéro de chaque type dans l'historique. */
export function lastNumbers(docs: StoredDoc[]): LastNumbers {
  const out: LastNumbers = { devis: null, facture: null };
  for (const s of docs) {
    const cur = out[s.doc.type];
    if (cur === null || trailing(s.doc.number) > trailing(cur)) out[s.doc.type] = s.doc.number;
  }
  return out;
}

export function numberTaken(docs: StoredDoc[], type: DocType, number: string, exceptId?: string): boolean {
  const wanted = number.trim();
  return docs.some((s) => s.id !== exceptId && s.doc.type === type && s.doc.number.trim() === wanted);
}

// ---- Changements ----

export type SaveInput = { id?: string; doc: FactDoc; markSent?: boolean; quoteId?: string };

const ANOTHER: Record<DocType, string> = { devis: "un autre devis", facture: "une autre facture" };

/** Ajoute ou met à jour un document (déjà validé par validateDoc). */
export function saveDoc(docs: StoredDoc[], input: SaveInput, newId: string, now: string): Changed | Fail {
  const { doc } = input;
  const existing = input.id ? docs.find((s) => s.id === input.id) : undefined;
  if (input.id && !existing) return { error: "Ce document n'existe plus dans le suivi. Enregistre-le comme nouveau." };
  if (numberTaken(docs, doc.type, doc.number, existing?.id)) {
    return { error: `Le numéro ${doc.number.trim()} est déjà pris par ${ANOTHER[doc.type]}.` };
  }

  const id = existing?.id ?? newId;
  let status: DocStatus;
  if (existing && STATUSES[doc.type].includes(existing.status)) {
    status = input.markSent && existing.status === "draft" ? "sent" : existing.status;
  } else {
    status = input.markSent ? "sent" : "draft";
  }

  const quote = doc.type === "facture" && input.quoteId
    ? docs.find((s) => s.id === input.quoteId && s.doc.type === "devis")
    : undefined;

  const saved: StoredDoc = {
    id,
    doc,
    status,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  if (status === "paid" && existing?.paidAt) saved.paidAt = existing.paidAt;
  const quoteId = quote?.id ?? (doc.type === "facture" ? existing?.quoteId : undefined);
  if (quoteId) saved.quoteId = quoteId;
  if (doc.type === "devis" && existing?.invoiceId) saved.invoiceId = existing.invoiceId;

  const next = docs.map((s) => {
    if (s.id === id) return saved;
    if (quote && s.id === quote.id) return { ...s, status: "accepted" as const, invoiceId: id, updatedAt: now };
    return s;
  });
  if (!existing) next.push(saved);
  return { docs: next, saved };
}

export function setStatus(docs: StoredDoc[], id: string, status: DocStatus, paidAt: string | undefined, now: string): Changed | Fail {
  const s = docs.find((d) => d.id === id);
  if (!s) return { error: "Document introuvable." };
  if (!STATUSES[s.doc.type].includes(status)) return { error: "Ce statut n'existe pas pour ce document." };
  if (status === "paid" && !isIsoDate(paidAt)) return { error: "Indique la date du paiement." };
  const saved: StoredDoc = { ...s, status, updatedAt: now };
  if (status === "paid") saved.paidAt = paidAt;
  else delete saved.paidAt;
  return { docs: docs.map((d) => (d.id === id ? saved : d)), saved };
}

/** Une facture envoyée ne se supprime pas : il faut un avoir. */
export function canDelete(s: StoredDoc): boolean {
  return s.doc.type === "devis" || s.status === "draft";
}

export function deleteDoc(docs: StoredDoc[], id: string): { docs: StoredDoc[] } | Fail {
  const s = docs.find((d) => d.id === id);
  if (!s) return { error: "Document introuvable." };
  if (!canDelete(s)) return { error: "Une facture envoyée ne peut pas être supprimée. Fais plutôt un avoir." };
  return {
    docs: docs
      .filter((d) => d.id !== id)
      .map((d) => {
        if (d.quoteId !== id && d.invoiceId !== id) return d;
        const copy = { ...d };
        if (copy.quoteId === id) delete copy.quoteId;
        if (copy.invoiceId === id) delete copy.invoiceId;
        return copy;
      }),
  };
}

// ---- Chiffres et liste ----

function inPeriod(iso: string | undefined, p: Period): boolean {
  if (!iso || !isIsoDate(iso)) return false;
  const [y, m] = iso.split("-").map(Number);
  return y === p.year && (p.month === undefined || m === p.month);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export type Summary = {
  /** Factures émises (hors brouillons) datées dans la période. */
  invoiced: number;
  /** Factures payées dans la période : le chiffre à déclarer à l'Urssaf. */
  cashed: number;
  /** En ce moment : factures envoyées pas encore payées. */
  toCash: number;
  /** Dont en retard. */
  overdue: number;
  /** En ce moment : devis envoyés sans réponse. */
  quotesPending: number;
  quotesPendingCount: number;
};

export function summarize(docs: StoredDoc[], period: Period, today: string): Summary {
  const out: Summary = { invoiced: 0, cashed: 0, toCash: 0, overdue: 0, quotesPending: 0, quotesPendingCount: 0 };
  for (const s of docs) {
    const total = docTotal(s.doc);
    if (s.doc.type === "facture") {
      if (s.status !== "draft" && inPeriod(s.doc.date, period)) out.invoiced += total;
      if (s.status === "paid" && inPeriod(s.paidAt, period)) out.cashed += total;
      if (s.status === "sent") {
        out.toCash += total;
        if (isOverdue(s, today)) out.overdue += total;
      }
    } else if (s.status === "sent") {
      out.quotesPending += total;
      out.quotesPendingCount += 1;
    }
  }
  out.invoiced = round2(out.invoiced);
  out.cashed = round2(out.cashed);
  out.toCash = round2(out.toCash);
  out.overdue = round2(out.overdue);
  out.quotesPending = round2(out.quotesPending);
  return out;
}

export type DocFilter = { type?: DocType; period?: Period; text?: string };

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function filterDocs(docs: StoredDoc[], f: DocFilter): StoredDoc[] {
  const text = f.text ? fold(f.text.trim()) : "";
  return docs
    .filter((s) => !f.type || s.doc.type === f.type)
    .filter((s) => !f.period || inPeriod(s.doc.date, f.period))
    .filter((s) => !text || fold(`${s.doc.number} ${s.doc.client.name} ${s.doc.client.contact} ${s.doc.subject}`).includes(text))
    .sort((a, b) =>
      b.doc.date.localeCompare(a.doc.date) ||
      trailing(b.doc.number) - trailing(a.doc.number) ||
      b.updatedAt.localeCompare(a.updatedAt),
    );
}

// ---- Fichier ----

export const HISTORY_VERSION = 1;

export function serializeDocs(docs: StoredDoc[]): string {
  return JSON.stringify({ version: HISTORY_VERSION, documents: docs });
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const idOk = (v: unknown): v is string => typeof v === "string" && /^[\w-]{1,64}$/.test(v);

/** Le fichier existe mais ne se lit pas : on refuse d'écrire par-dessus. */
export class HistoryUnreadable extends Error {
  constructor() {
    super("Le fichier du suivi est illisible.");
    this.name = "HistoryUnreadable";
  }
}

const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);

/**
 * Forme d'un document déjà enregistré. Il a passé validateDoc quand il a été enregistré :
 * si les règles changent plus tard, on le garde tel quel au lieu de le perdre ou de le couper.
 */
function storedShape(d: unknown): d is FactDoc {
  if (!isObj(d) || (d.type !== "devis" && d.type !== "facture") || (d.lang !== "fr" && d.lang !== "en")) return false;
  if (typeof d.number !== "string" || !isIsoDate(d.date) || typeof d.due !== "string" || typeof d.subject !== "string") return false;
  const c = d.client;
  if (!isObj(c) || !["name", "contact", "address", "email", "phone"].every((k) => typeof c[k] === "string")) return false;
  if (!Array.isArray(d.lines) || !d.lines.every((l) => isObj(l) && typeof l.description === "string" && typeof l.detail === "string" && num(l.qty) && num(l.unitPrice))) return false;
  const r = d.rights;
  if (!isObj(r) || !Array.isArray(r.supports) || typeof r.notes !== "string") return false;
  return Array.isArray(d.terms) && d.terms.every((t) => typeof t === "string");
}

/**
 * Lit le fichier de l'historique. Un fichier illisible lève HistoryUnreadable (pour ne
 * jamais repartir d'un suivi vide) ; une entrée sans queue ni tête est ignorée.
 */
export function parseStoredDocs(raw: string): StoredDoc[] {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new HistoryUnreadable();
  }
  if (!isObj(data) || !Array.isArray(data.documents)) throw new HistoryUnreadable();
  const seen = new Set<string>();
  const out: StoredDoc[] = [];
  for (const item of data.documents) {
    if (!isObj(item) || !idOk(item.id) || seen.has(item.id)) continue;
    // Déjà validé à l'enregistrement : on le garde à l'identique. Sinon (ancien format), validateDoc complète.
    let doc: FactDoc | null = storedShape(item.doc) ? item.doc : null;
    if (!doc) {
      const valid = validateDoc(item.doc);
      doc = valid.ok ? valid.doc : null;
    }
    if (!doc) continue;
    const status = item.status as DocStatus;
    if (!STATUSES[doc.type].includes(status)) continue;
    if (typeof item.createdAt !== "string" || typeof item.updatedAt !== "string") continue;
    const s: StoredDoc = { id: item.id, doc, status, createdAt: item.createdAt, updatedAt: item.updatedAt };
    if (status === "paid" && isIsoDate(item.paidAt)) s.paidAt = item.paidAt;
    if (idOk(item.quoteId)) s.quoteId = item.quoteId;
    if (idOk(item.invoiceId)) s.invoiceId = item.invoiceId;
    seen.add(s.id);
    out.push(s);
  }
  return out;
}
