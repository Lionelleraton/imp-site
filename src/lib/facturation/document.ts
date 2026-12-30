// Modèle des devis et factures de l'outil caché (/imp-facturation).
// Utilisé par l'écran de saisie (navigateur) ET par le serveur, qui revalide
// tout avant de fabriquer le PDF. Aucun import Node ici.

import { NUMBER_LOCALE, type Lang } from "../../i18n/config.ts";

export type DocType = "devis" | "facture";
export type RightsSupport = "social" | "web" | "ads" | "press" | "print" | "internal";
export type RightsDuration = "6m" | "1y" | "2y" | "3y" | "5y" | "legal";
export type RightsZone = "france" | "europe" | "world";

export type FactLine = { description: string; detail: string; qty: number; unitPrice: number };
export type FactClient = { name: string; contact: string; address: string; email: string; phone: string };
export type FactRights = {
  enabled: boolean;
  supports: RightsSupport[];
  duration: RightsDuration;
  zone: RightsZone;
  exclusive: boolean;
  credit: boolean;
  notes: string;
};
export type FactDoc = {
  type: DocType;
  lang: Lang;
  number: string;
  /** Date d'émission, AAAA-MM-JJ. */
  date: string;
  due: string;
  subject: string;
  client: FactClient;
  lines: FactLine[];
  rights: FactRights;
  terms: string[];
};

export const MAX_LINES = 60;
export const MAX_TERMS_CHARS = 1500;

// ── Libellés des droits d'utilisation (écran et PDF) ──
export const RIGHTS_SUPPORTS: Record<RightsSupport, Record<Lang, string>> = {
  social: { fr: "réseaux sociaux", en: "social media" },
  web: { fr: "site internet", en: "website" },
  ads: { fr: "publicité, y compris sponsorisée", en: "advertising, including paid media" },
  press: { fr: "presse et relations presse", en: "press and PR" },
  print: { fr: "imprimés (catalogues, affiches, PLV)", en: "print (catalogues, posters, point of sale)" },
  internal: { fr: "communication interne", en: "internal communication" },
};

export const RIGHTS_DURATIONS: Record<RightsDuration, Record<Lang, string>> = {
  "6m": { fr: "6 mois", en: "6 months" },
  "1y": { fr: "1 an", en: "1 year" },
  "2y": { fr: "2 ans", en: "2 years" },
  "3y": { fr: "3 ans", en: "3 years" },
  "5y": { fr: "5 ans", en: "5 years" },
  legal: { fr: "durée légale des droits d'auteur", en: "full term of copyright" },
};

export const RIGHTS_ZONES: Record<RightsZone, Record<Lang, string>> = {
  france: { fr: "France", en: "France" },
  europe: { fr: "Europe", en: "Europe" },
  world: { fr: "monde", en: "worldwide" },
};

const DUE_DEFAULT: Record<Lang, string> = { fr: "À réception", en: "On receipt" };

export function defaultDue(lang: Lang): string {
  return DUE_DEFAULT[lang];
}

const TERMS: Record<DocType, Record<Lang, string[]>> = {
  devis: {
    fr: [
      "TVA non applicable, art. 293 B du Code général des impôts.",
      "Devis valable 30 jours à compter de sa date.",
      "Pour l'accepter : le retourner daté et signé avec la mention « Bon pour accord ».",
      "Acompte de 30 % à la signature, solde à la livraison.",
    ],
    en: [
      "VAT not applicable, article 293 B of the French tax code.",
      "Quote valid for 30 days from its date.",
      "To accept it: return it dated and signed with the words \"Approved\".",
      "30% deposit on signature, balance on delivery.",
    ],
  },
  facture: {
    fr: [
      "TVA non applicable, art. 293 B du Code général des impôts.",
      "Paiement par virement bancaire à la date d'échéance indiquée.",
      "Tout retard de paiement entraîne des pénalités égales à trois fois le taux d'intérêt légal et une indemnité forfaitaire de 40 € pour frais de recouvrement (art. L441-10 et D441-5 du Code de commerce).",
      "Pas d'escompte en cas de paiement anticipé.",
    ],
    en: [
      "VAT not applicable, article 293 B of the French tax code.",
      "Payment by bank transfer by the due date shown.",
      "Late payment incurs penalties of three times the French legal interest rate and a fixed €40 recovery fee (articles L441-10 and D441-5 of the French commercial code).",
      "No discount for early payment.",
    ],
  },
};

export function defaultTerms(type: DocType, lang: Lang): string[] {
  return [...TERMS[type][lang]];
}

export function emptyDoc(type: DocType, lang: Lang, today: string): FactDoc {
  return {
    type,
    lang,
    number: "",
    date: today,
    due: DUE_DEFAULT[lang],
    subject: "",
    client: { name: "", contact: "", address: "", email: "", phone: "" },
    lines: [],
    rights: { enabled: true, supports: ["social", "web"], duration: "1y", zone: "world", exclusive: false, credit: true, notes: "" },
    terms: defaultTerms(type, lang),
  };
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function lineTotal(l: FactLine): number {
  return round2(l.qty * l.unitPrice);
}

export function docTotal(doc: Pick<FactDoc, "lines">): number {
  return round2(doc.lines.reduce((sum, l) => sum + lineTotal(l), 0));
}

/** Numéro suivant : on augmente le dernier groupe de chiffres en gardant sa largeur. */
export function nextNumber(prev: string): string {
  const m = /^(.*?)(\d+)(\D*)$/.exec(prev);
  if (!m) return prev;
  const [, head, digits, tail] = m;
  const next = String(Number(digits) + 1).padStart(digits.length, "0");
  return `${head}${next}${tail}`;
}

const FILE_PREFIX: Record<DocType, Record<Lang, string>> = {
  devis: { fr: "Devis N°", en: "Quote No " },
  facture: { fr: "Facture N°", en: "Invoice No " },
};

/** Nom du fichier, sur le modèle « Devis N°1201 - Rossignol Chamonix - InMotion Performance.pdf ». */
export function pdfFileName(doc: Pick<FactDoc, "type" | "lang" | "number" | "client">): string {
  const clean = (s: string, sub: string) =>
    s.replace(/[\\/:*?"<>|]+/g, sub).replace(/\s+/g, " ").trim();
  return `${FILE_PREFIX[doc.type][doc.lang]}${clean(doc.number, "-")} - ${clean(doc.client.name, " ")} - InMotion Performance.pdf`;
}

export function formatQty(n: number, lang: Lang): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[lang], { maximumFractionDigits: 2 }).format(n);
}

/** AAAA-MM-JJ vers JJ/MM/AAAA (même format en français et en anglais britannique). */
export function formatDocDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Texte du bloc « Droits d'utilisation » (vide si désactivé). */
export function rightsParagraphs(rights: FactRights, lang: Lang): string[] {
  if (!rights.enabled) return [];
  const uses = rights.supports.map((s) => RIGHTS_SUPPORTS[s][lang]).join(", ");
  const zone = RIGHTS_ZONES[rights.zone][lang];
  const out: string[] = [];
  if (lang === "fr") {
    const duree =
      rights.duration === "legal"
        ? "toute la durée de protection des droits d'auteur"
        : `${RIGHTS_DURATIONS[rights.duration].fr} à compter de la livraison`;
    out.push(`Cession des droits de reproduction et de représentation des images livrées, pour les usages suivants : ${uses}.`);
    out.push(`Durée : ${duree}. Zone : ${zone}. ${rights.exclusive ? "Avec exclusivité." : "Sans exclusivité."}`);
    if (rights.credit) out.push("Crédit photo demandé lors de la diffusion.");
    if (rights.notes.trim()) out.push(rights.notes.trim());
    out.push("Toute autre utilisation fera l'objet d'un accord écrit.");
  } else {
    const duration =
      rights.duration === "legal"
        ? "the full term of copyright protection"
        : `${RIGHTS_DURATIONS[rights.duration].en} from delivery`;
    out.push(`Assignment of reproduction and display rights for the delivered images, for the following uses: ${uses}.`);
    out.push(`Duration: ${duration}. Territory: ${zone}. ${rights.exclusive ? "Exclusive." : "Non-exclusive."}`);
    if (rights.credit) out.push("Photo credit requested when published.");
    if (rights.notes.trim()) out.push(rights.notes.trim());
    out.push("Any other use requires a written agreement.");
  }
  return out;
}

// ── Validation (le serveur ne fait confiance à rien de ce qui arrive) ──

type Result = { ok: true; doc: FactDoc } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = <T extends string>(v: unknown, values: readonly T[]): v is T => typeof v === "string" && values.includes(v as T);

export function validateDoc(input: unknown): Result {
  const fail = (error: string): Result => ({ ok: false, error });
  if (!isObj(input)) return fail("Document invalide.");

  if (!oneOf(input.type, ["devis", "facture"] as const)) return fail("Type de document inconnu.");
  if (!oneOf(input.lang, ["fr", "en"] as const)) return fail("Langue inconnue.");
  const type = input.type;
  const lang = input.lang;

  const number = str(input.number, 40);
  if (!number) return fail("Indique le numéro du document.");

  const date = str(input.date, 10);
  const parsed = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!parsed || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return fail("La date n'est pas valide.");

  const c = isObj(input.client) ? input.client : {};
  const client: FactClient = {
    name: str(c.name, 120),
    contact: str(c.contact, 120),
    address: str(c.address, 300),
    email: str(c.email, 120),
    phone: str(c.phone, 40),
  };
  if (!client.name) return fail("Indique le nom du client.");
  if (type === "facture" && !client.address) return fail("L'adresse du client est obligatoire sur une facture.");

  if (!Array.isArray(input.lines) || input.lines.length === 0) return fail("Ajoute au moins une ligne.");
  if (input.lines.length > MAX_LINES) return fail(`Pas plus de ${MAX_LINES} lignes par document.`);
  const lines: FactLine[] = [];
  for (const [i, raw] of input.lines.entries()) {
    const l = isObj(raw) ? raw : {};
    const n = i + 1;
    const description = str(l.description, 200);
    if (!description) return fail(`Ligne ${n} : ajoute une description.`);
    const qty = l.qty;
    if (typeof qty !== "number" || !Number.isFinite(qty) || qty <= 0 || qty > 100000) return fail(`Ligne ${n} : la quantité doit être un nombre positif.`);
    const unitPrice = l.unitPrice;
    if (typeof unitPrice !== "number" || !Number.isFinite(unitPrice) || Math.abs(unitPrice) > 1000000) return fail(`Ligne ${n} : le prix n'est pas valide.`);
    lines.push({ description, detail: str(l.detail, 300), qty, unitPrice });
  }

  const r = isObj(input.rights) ? input.rights : {};
  const supportIds = Object.keys(RIGHTS_SUPPORTS) as RightsSupport[];
  const supportsRaw = Array.isArray(r.supports) ? r.supports : [];
  if (!supportsRaw.every((s) => oneOf(s, supportIds))) return fail("Usage inconnu dans les droits d'utilisation.");
  const rights: FactRights = {
    enabled: r.enabled === true,
    supports: supportIds.filter((s) => supportsRaw.includes(s)),
    duration: oneOf(r.duration, Object.keys(RIGHTS_DURATIONS) as RightsDuration[]) ? r.duration : "1y",
    zone: oneOf(r.zone, Object.keys(RIGHTS_ZONES) as RightsZone[]) ? r.zone : "world",
    exclusive: r.exclusive === true,
    credit: r.credit === true,
    notes: str(r.notes, 600),
  };
  if (rights.enabled && rights.supports.length === 0) return fail("Coche au moins un usage dans les droits d'utilisation.");

  const terms = (Array.isArray(input.terms) ? input.terms : [])
    .map((t) => str(t, 400))
    .filter(Boolean)
    .slice(0, 10);
  // Les termes vont en bas de la dernière page : ils doivent y tenir.
  if (terms.join("").length > MAX_TERMS_CHARS) return fail("Les conditions sont trop longues (1 500 caractères au plus).");

  return {
    ok: true,
    doc: {
      type,
      lang,
      number,
      date,
      due: str(input.due, 80),
      subject: str(input.subject, 200),
      client,
      lines,
      rights,
      terms,
    },
  };
}
