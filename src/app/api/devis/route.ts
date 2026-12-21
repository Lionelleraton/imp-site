import { CONTACT } from "@/site/contact";
import os from "node:os";
import path from "node:path";
import { appendFile, mkdir } from "node:fs/promises";
import { NextResponse } from "next/server";
import {
  computeQuote,
  formatEuro,
  getFormule,
  type DevisSelection,
} from "@/lib/devis-pricing";
import { buildDevisPdf } from "@/lib/devis-pdf";
import { NUMBER_LOCALE, type Lang } from "@/i18n/config";

export const runtime = "nodejs";

// Émetteur du devis.
const EMETTEUR = {
  name: "InMotion Performance",
  contact: "Lionel Jouannaud",
  address: "215 chemin des Favrands, 74400 Chamonix-Mont-Blanc",
  email: CONTACT.email,
  phone: "+33 6 65 62 00 84",
  siren: "953 801 511",
};

// Messages renvoyés au navigateur, dans la langue du formulaire.
const ERRORS: Record<
  Lang,
  { rate: string; badRequest: string; name: string; email: string; formule: string; selection: string; notSent: string }
> = {
  fr: {
    rate: "Trop de tentatives. Réessayez dans une minute.",
    badRequest: "Requête invalide.",
    name: "Nom invalide.",
    email: "Email invalide.",
    formule: "Veuillez choisir une formule.",
    selection: "Sélection invalide.",
    notSent: `L'estimation n'a pas pu être transmise. Écrivez-moi directement à ${CONTACT.email}.`,
  },
  en: {
    rate: "Too many attempts. Please try again in a minute.",
    badRequest: "Invalid request.",
    name: "Invalid name.",
    email: "Invalid email.",
    formule: "Please choose a package.",
    selection: "Invalid selection.",
    notSent: `Your estimate could not be sent. Please email me directly at ${CONTACT.email}.`,
  },
};

const LANG_LABEL: Record<Lang, string> = { fr: "Français", en: "Anglais" };

// Anti-spam : rate-limit en mémoire (best-effort par instance).
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const rateLimitHits = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateLimitHits.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  recent.push(now);
  rateLimitHits.set(ip, recent);
  return recent.length > RATE_LIMIT_MAX;
}

function sanitize(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function devisNumber(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INM-${ymd}-${rand}`;
}

type DevisLead = {
  lang: Lang;
  number: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  structure: string;
  eventDate: string;
  place: string;
  message: string;
  selection: DevisSelection;
  total: number;
};

const QUOTE_TEXT: Record<
  Lang,
  {
    title: string;
    date: string;
    indicative: string;
    issuer: string;
    client: string;
    wishedDate: string;
    place: string;
    service: string;
    vat: string;
    clientMessage: string;
    conditions: string;
    conditionsList: string[];
  }
> = {
  fr: {
    title: "ESTIMATION",
    date: "Date : ",
    indicative: "Estimation indicative, ne constitue pas un devis définitif.",
    issuer: "ÉMETTEUR",
    client: "CLIENT",
    wishedDate: "Date souhaitée : ",
    place: "Lieu : ",
    service: "PRESTATION",
    vat: "TVA non applicable, art. 293 B du CGI.",
    clientMessage: "Message du client :",
    conditions: "CONDITIONS",
    conditionsList: [
      "Estimation à confirmer : ne constitue pas un devis définitif.",
      "Réservation : acompte de 30 % à la signature, solde à la livraison.",
      "Déplacement : inclus jusqu'à 30 km, puis 0,50 €/km aller-retour.",
      "Remontées, hébergement et repas éventuels facturés au réel.",
      "RIB communiqué à la validation du devis.",
    ],
  },
  en: {
    title: "ESTIMATE",
    date: "Date: ",
    indicative: "Indicative estimate, not a final quote.",
    issuer: "FROM",
    client: "CLIENT",
    wishedDate: "Preferred date: ",
    place: "Location: ",
    service: "SERVICE",
    vat: "VAT not applicable, article 293 B of the French tax code.",
    clientMessage: "Your message:",
    conditions: "TERMS",
    conditionsList: [
      "Estimate to be confirmed: it is not a final quote.",
      "Booking: 30% deposit on signature, balance on delivery.",
      "Travel: included up to 30 km, then €0.50/km return trip.",
      "Lift passes, accommodation and meals, if any, charged at cost.",
      "Bank details sent once the quote is approved.",
    ],
  },
};

function buildQuoteText(lead: DevisLead, lang: Lang): string {
  const T = QUOTE_TEXT[lang];
  const sep = lang === "fr" ? " : " : ": ";
  const quote = computeQuote(lead.selection, lang);
  const lines = quote.lines
    .map((l) => `  • ${l.label}${sep}${formatEuro(l.amount, lang)}`)
    .join("\n");
  return [
    `${T.title} ${lead.number}`,
    `${T.date}${new Date(lead.createdAt).toLocaleDateString(NUMBER_LOCALE[lang])}`,
    T.indicative,
    "",
    T.issuer,
    `${EMETTEUR.name}, ${EMETTEUR.contact}`,
    EMETTEUR.address,
    `${EMETTEUR.email} · ${EMETTEUR.phone}`,
    `SIREN ${EMETTEUR.siren}`,
    "",
    T.client,
    `${lead.name}${lead.structure ? `, ${lead.structure}` : ""}`,
    lead.email,
    lead.phone || "",
    lead.eventDate ? `${T.wishedDate}${lead.eventDate}` : "",
    lead.place ? `${T.place}${lead.place}` : "",
    "",
    T.service,
    lines,
    "",
    `TOTAL${sep}${formatEuro(quote.total, lang)}`,
    T.vat,
    "",
    lead.message ? `${T.clientMessage}\n${lead.message}\n` : "",
    T.conditions,
    ...T.conditionsList,
  ]
    .filter((l) => l !== "")
    .join("\n");
}

// Notification via webhook (Zapier / Make / n8n / Discord…), si configuré.
// Permet de recevoir les devis sans dépendre de Resend.
async function sendWebhook(lead: DevisLead, quoteText: string): Promise<boolean> {
  const url = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (!url) return false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "devis_submitted", lead, quoteText }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

type EmailOpts = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  attachments?: { filename: string; content: string }[];
};

async function sendEmail(opts: EmailOpts): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;
  // Domaine inmotionperformance.com vérifié sur Resend : on envoie depuis lui.
  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "InMotion Performance <contact@inmotionperformance.com>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [opts.to],
        subject: opts.subject,
        text: opts.text,
        ...(opts.html ? { html: opts.html } : {}),
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
        ...(opts.attachments ? { attachments: opts.attachments } : {}),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const CLIENT_HTML: Record<
  Lang,
  {
    estimate: string;
    total: string;
    vat: string;
    hello: (name: string) => string;
    intro: (num: string) => string;
  }
> = {
  fr: {
    estimate: "Estimation",
    total: "Total estimé",
    vat: "TVA non applicable, art. 293 B du CGI · <strong>estimation indicative, non contractuelle</strong>.",
    hello: (name) => `Bonjour ${name},`,
    intro: (num) =>
      `Merci pour votre demande. Voici votre <strong>estimation ${num}</strong>. Il s'agit d'une estimation indicative qui ne vous engage pas et ne constitue pas un devis définitif. Je reviens vers vous sous 24 h ouvrées pour la confirmer ensemble. Le PDF est en pièce jointe.`,
  },
  en: {
    estimate: "Estimate",
    total: "Estimated total",
    vat: "VAT not applicable, article 293 B of the French tax code · <strong>indicative estimate, not binding</strong>.",
    hello: (name) => `Hello ${name},`,
    intro: (num) =>
      `Thank you for your request. Here is your <strong>estimate ${num}</strong>. It is an indicative estimate: it does not commit you and is not a final quote. I will get back to you within 24 working hours to confirm it together. The PDF is attached.`,
  },
};

// Corps HTML propre pour l'e-mail (récap + mention du PDF joint).
// Le mail de Lionel est toujours en français ; celui du client est dans sa langue.
function buildHtml(lead: DevisLead, forClient: boolean): string {
  const lang: Lang = forClient ? lead.lang : "fr";
  const H = CLIENT_HTML[lang];
  const euro = (n: number) => formatEuro(n, lang);
  const quote = computeQuote(lead.selection, lang);
  const rows = quote.lines
    .map(
      (l) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eceef0;color:#233036">${escapeHtml(
          l.label
        )}</td><td style="padding:8px 0;border-bottom:1px solid #eceef0;text-align:right;font-weight:600;color:#233036;white-space:nowrap">${euro(
          l.amount
        )}</td></tr>`
    )
    .join("");

  const quoteTable = `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
        <tr><td style="padding:14px 0 0;font-weight:700;font-size:15px">${H.total}</td><td style="padding:14px 0 0;text-align:right;font-weight:700;font-size:18px;color:#244357">${euro(
          quote.total
        )}</td></tr>
      </table>
      <p style="font-size:12px;color:#6b7076;margin:6px 0 20px">${H.vat}</p>`;

  const header = `<div style="background:#244357;color:#fff;padding:22px 24px;border-radius:14px 14px 0 0">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.75">${H.estimate} ${lead.number}</div>
      <div style="font-size:20px;font-weight:700;margin-top:4px">InMotion Performance</div>
    </div>`;

  if (!forClient) {
    // ── E-mail reçu par Lionel : fiche contact complète + récap. ──
    const contactRow = (label: string, value: string) =>
      value
        ? `<tr><td style="padding:6px 14px 6px 0;color:#6b7076;font-size:13px;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:6px 0;color:#233036;font-size:14px;font-weight:600">${value}</td></tr>`
        : "";
    const contactCard = `<table style="width:100%;border-collapse:collapse">
        ${contactRow("Nom", escapeHtml(lead.name))}
        ${contactRow("Structure", escapeHtml(lead.structure))}
        ${contactRow("Email", `<a href="mailto:${escapeHtml(lead.email)}" style="color:#244357">${escapeHtml(lead.email)}</a>`)}
        ${contactRow("Téléphone", lead.phone ? `<a href="tel:${escapeHtml(lead.phone.replace(/\s+/g, ""))}" style="color:#244357">${escapeHtml(lead.phone)}</a>` : "")}
        ${contactRow("Date souhaitée", escapeHtml(lead.eventDate))}
        ${contactRow("Lieu", escapeHtml(lead.place))}
        ${contactRow("Langue du client", LANG_LABEL[lead.lang])}
      </table>`;
    const messageBlock = lead.message
      ? `<div style="margin:16px 0 0"><div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6b7076;margin-bottom:6px">Message du client</div>
         <div style="background:#f6f7f8;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.55;color:#233036;white-space:pre-wrap">${escapeHtml(lead.message)}</div></div>`
      : "";
    return `<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;color:#233036">
      ${header}
      <div style="border:1px solid #eceef0;border-top:0;border-radius:0 0 14px 14px;padding:24px">
        <p style="font-size:14px;line-height:1.6;margin:0 0 6px"><strong>Nouvelle demande de devis</strong> via le site (estimation à confirmer).</p>
        <div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6b7076;margin:18px 0 8px">Contact à rappeler</div>
        ${contactCard}
        ${messageBlock}
        <div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6b7076;margin:22px 0 8px">Prestation estimée</div>
        ${quoteTable}
        <p style="font-size:13px;color:#6b7076;margin:0">Le PDF de l'estimation est en pièce jointe. Réponds directement à cet e-mail pour écrire au client.</p>
      </div>
    </div>`;
  }

  // ── E-mail reçu par le client. ──
  const intro = `${H.hello(escapeHtml(lead.name))}<br><br>${H.intro(lead.number)}`;
  return `<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;color:#233036">
    ${header}
    <div style="border:1px solid #eceef0;border-top:0;border-radius:0 0 14px 14px;padding:24px">
      <p style="font-size:14px;line-height:1.6;margin:0 0 18px">${intro}</p>
      ${quoteTable}
      <p style="font-size:13px;line-height:1.6;color:#6b7076;margin:0">Lionel Jouannaud, InMotion Performance<br>
      <a href="mailto:${EMETTEUR.email}" style="color:#244357">${EMETTEUR.email}</a> · ${EMETTEUR.phone}</p>
    </div>
  </div>`;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;"
  );
}

async function archiveLead(lead: DevisLead): Promise<void> {
  const dir =
    process.env.CONTACT_LEADS_DIR?.trim() ??
    path.join(os.tmpdir(), "imp-site-devis");
  try {
    await mkdir(dir, { recursive: true });
    await appendFile(
      path.join(dir, `${lead.createdAt.slice(0, 10)}-devis.ndjson`),
      `${JSON.stringify(lead)}\n`,
      "utf8"
    );
  } catch {
    // best-effort
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: ERRORS.fr.badRequest }, { status: 400 });
  }
  const lang: Lang = body.lang === "en" ? "en" : "fr";
  const err = ERRORS[lang];

  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json({ error: err.rate }, { status: 429 });
  }

  // Honeypot (champ caché "website").
  if (sanitize(body.website)) {
    return NextResponse.json({ ok: true, number: devisNumber() });
  }

  const name = sanitize(body.name);
  const email = sanitize(body.email);
  const phone = sanitize(body.phone);
  const structure = sanitize(body.structure);
  const eventDate = sanitize(body.eventDate);
  const place = sanitize(body.place);
  const message = sanitize(body.message);

  if (!name || name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: err.name }, { status: 400 });
  }
  if (!isValidEmail(email) || email.length > 180) {
    return NextResponse.json({ error: err.email }, { status: 400 });
  }

  const sel = (body.selection ?? {}) as Partial<DevisSelection>;
  const selection: DevisSelection = {
    formuleId: (sel.formuleId as DevisSelection["formuleId"]) ?? "",
    express: Boolean(sel.express),
    licence: Boolean(sel.licence),
    associatif: Boolean(sel.associatif),
    extraHours: Number(sel.extraHours) || 0,
    kmAllerRetour: Number(sel.kmAllerRetour) || 0,
  };

  if (!selection.formuleId || !getFormule(selection.formuleId)) {
    return NextResponse.json({ error: err.formule }, { status: 400 });
  }

  // Recalcul autoritatif côté serveur.
  const quote = computeQuote(selection);
  if (!quote.valid) {
    return NextResponse.json({ error: err.selection }, { status: 400 });
  }

  const lead: DevisLead = {
    lang,
    number: devisNumber(),
    createdAt: new Date().toISOString(),
    name,
    email,
    phone,
    structure,
    eventDate,
    place,
    message,
    selection,
    total: quote.total,
  };

  // Récap texte : en français pour Lionel, dans la langue du client pour sa copie.
  const quoteText = buildQuoteText(lead, "fr");
  const clientQuoteText = buildQuoteText(lead, lang);

  // PDF du devis (pièce jointe pro). Sans PDF, on envoie quand même le récap.
  let attachments: { filename: string; content: string }[] | undefined;
  try {
    const pdf = await buildDevisPdf(lead);
    attachments = [
      {
        filename: `${lang === "fr" ? "Devis" : "Quote"}-${lead.number}.pdf`,
        content: Buffer.from(pdf).toString("base64"),
      },
    ];
  } catch {
    attachments = undefined;
  }

  // 1) Notification à l'éditeur via e-mail (Resend) et/ou webhook.
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const [emailNotif, webhookNotif] = await Promise.all([
    to
      ? sendEmail({
          to,
          subject: `Demande de devis : ${name}${phone ? ` · ${phone}` : ""} (${formatEuro(quote.total)})`,
          text: `Nouvelle demande de devis via le site (estimation à confirmer).\n\nCONTACT\n${name}${structure ? `, ${structure}` : ""}\nEmail : ${email}\nTéléphone : ${phone || "non renseigné"}\nLangue du client : ${LANG_LABEL[lang]}\n${eventDate ? `Date souhaitée : ${eventDate}\n` : ""}${place ? `Lieu : ${place}\n` : ""}${message ? `\nMessage :\n${message}\n` : ""}\n${quoteText}`,
          html: buildHtml(lead, false),
          replyTo: email, // répondre directement au client
          attachments,
        })
      : Promise.resolve(false),
    sendWebhook(lead, quoteText),
  ]);
  const notif = emailNotif || webhookNotif;

  // 2) Copie du devis au client (avec le PDF).
  const copyToClient = await sendEmail({
    to: email,
    subject:
      lang === "fr"
        ? `Votre estimation ${EMETTEUR.name} · ${lead.number}`
        : `Your ${EMETTEUR.name} estimate · ${lead.number}`,
    text:
      lang === "fr"
        ? `Bonjour ${name},\n\nVoici votre estimation (PDF en pièce jointe). Il s'agit d'une estimation indicative : elle ne vous engage pas et ne constitue pas un devis définitif. Je reviens vers vous sous 24 h ouvrées pour la confirmer ensemble.\n\n${clientQuoteText}\n\nÀ très vite,\n${EMETTEUR.contact}, ${EMETTEUR.name}`
        : `Hello ${name},\n\nHere is your estimate (PDF attached). It is an indicative estimate: it does not commit you and is not a final quote. I will get back to you within 24 working hours to confirm it together.\n\n${clientQuoteText}\n\nSpeak soon,\n${EMETTEUR.contact}, ${EMETTEUR.name}`,
    html: buildHtml(lead, true),
    replyTo: to || EMETTEUR.email, // le client peut répondre directement à Lionel
    attachments,
  });

  await archiveLead(lead);

  if (!notif) {
    // Aucun canal de notification n'a abouti : le lead reste archivé localement,
    // mais on signale qu'il faut configurer l'envoi côté serveur.
    // (côté serveur : configurer RESEND_API_KEY + CONTACT_TO_EMAIL, ou CONTACT_WEBHOOK_URL)
    return NextResponse.json({ error: err.notSent }, { status: 503 });
  }

  return NextResponse.json({
    ok: true,
    number: lead.number,
    total: quote.total,
    emailedToClient: copyToClient,
  });
}
