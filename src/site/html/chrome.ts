// En-tête, menu, bloc contact, pied de page et bandeau cookies, en HTML.
// Utilisés par les pages statiques et par les pages Next restantes (légal,
// page introuvable) pour que l'habillage soit identique partout.
// Module léger : pas de données du portfolio.

import type { Lang } from "../../i18n/config.ts";
import { pathFor } from "../../i18n/routes.ts";
import { chrome } from "../../i18n/dict/chrome.ts";
import { CONTACT } from "../contact.ts";
import { VCARD_PATH } from "../vcard.ts";
import { ARR, esc } from "./util.ts";

export type Active = "portfolio" | "brands" | "about" | "pricing" | "quote" | null;

/** Mesure d'audience, chargée seulement après accord. */
export const GA_ID = "G-18PPKGV9T3";
/** Clé du choix cookies dans le navigateur. */
export const CONSENT_KEY = "imp-cookie-consent";

const LOGO = '<img src="/brand/logo-black.svg" alt="InMotion Performance" width="2103" height="357">';

function navItems(lang: Lang): [Exclude<Active, "quote" | null>, string, string][] {
  const n = chrome[lang].nav;
  return [
    ["portfolio", pathFor("portfolio", lang), n.portfolio],
    ["brands", pathFor("brands", lang), n.brands],
    ["about", pathFor("about", lang), n.about],
    ["pricing", pathFor("pricing", lang), n.pricing],
  ];
}

/** Sélecteur de langue : FR / EN, la langue courante en gras, l'autre en lien. */
function langSwitch(lang: Lang, altHref: string): string {
  const t = chrome[lang].lang;
  const other: Lang = lang === "fr" ? "en" : "fr";
  const link = `<a href="${altHref}" hreflang="${other}" lang="${other}" aria-label="${esc(t[other])}">${other.toUpperCase()}</a>`;
  const cur = `<b aria-current="true">${lang.toUpperCase()}</b>`;
  const [a, b] = lang === "fr" ? [cur, link] : [link, cur];
  return `<span class="lang" role="group" aria-label="${esc(t.label)}">${a}<span aria-hidden="true">/</span>${b}</span>`;
}

/** En-tête fixe et menu plein écran du téléphone. `altHref` : la même page dans l'autre langue. */
export function headerHtml(lang: Lang, active: Active, altHref: string): string {
  const t = chrome[lang];
  const cur = (k: Active) => (k === active ? ' aria-current="page"' : "");
  const items = navItems(lang);
  const links = items.map(([k, href, label]) => `<a href="${href}"${cur(k)}>${esc(label)}</a>`).join("");
  const mlinks = items
    .map(([k, href, label], i) => `<a href="${href}" style="--i:${i}"${cur(k)}>${esc(label)}</a>`)
    .join("");
  const quote = pathFor("quote", lang);
  return `<a class="skip" href="#contenu">${esc(t.skip)}</a>
<header class="top" id="top">
<div class="top-in">
<a class="brand" href="${pathFor("home", lang)}" aria-label="${esc(t.homeLabel)}">${LOGO}</a>
<nav class="nav" aria-label="${esc(t.navLabel)}">${links}</nav>
<div class="top-right">
${langSwitch(lang, altHref)}
<a class="btn btn-ink btn-sm${active === "quote" ? " is-current" : ""}" href="${quote}">${esc(t.quote)}</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="${esc(t.menu.open)}"><span></span><span></span></button>
</div>
</div>
</header>
<div class="menu" id="menu" aria-hidden="true">
<nav aria-label="${esc(t.menu.nav)}">${mlinks}</nav>
<div class="menu-foot">
<a class="btn btn-signal" href="${quote}">${esc(t.quote)}</a>
${langSwitch(lang, altHref)}
</div>
</div>`;
}

const CONTACT_ICON =
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M19 8v6M16 11h6"/></svg>';

/**
 * Bouton « Enregistrer le contact » : ouvre la fiche .vcf, que le téléphone
 * propose d'ajouter à ses contacts. Pas d'attribut download : sur iPhone,
 * il enverrait le fichier dans Téléchargements au lieu d'ouvrir la fiche.
 */
export function saveContactLink(lang: Lang, cls: string): string {
  return `<a class="btn ${cls}" href="${VCARD_PATH[lang]}" type="text/vcard">${CONTACT_ICON}${esc(chrome[lang].saveContact)}</a>`;
}

/** Bloc « Un projet ? Parlons-en. » en bas de page. `n` : numéro de section (accueil). */
export function contactHtml(lang: Lang, n?: string): string {
  const t = chrome[lang].contact;
  const label = n ? `${n} · ${t.label}` : t.label;
  return `<section class="contact" id="contact" aria-labelledby="t-contact">
<div class="wrap">
<p class="label" data-reveal>${esc(label)}</p>
<h2 id="t-contact" class="mega" data-reveal>
<span class="line"><span>${esc(t.line1)}</span></span>
<span class="line"><span><em>${esc(t.line2)}</em></span></span>
</h2>
<div class="contact-row" data-reveal>
<p class="contact-lead">${esc(t.lead)}</p>
<div class="actions">
<a class="btn btn-paper" href="${pathFor("quote", lang)}">${esc(t.quote)} ${ARR}</a>
<a class="link" href="${pathFor("pricing", lang)}">${esc(t.pricing)}</a>
</div>
</div>
<p class="note">${esc(t.note)} ${esc(t.write)} <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
</div>
</section>`;
}

export function footerHtml(lang: Lang): string {
  const t = chrome[lang];
  const f = t.footer;
  const nav = navItems(lang)
    .map(([, href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join("\n");
  const phone = lang === "fr" ? "06 65 62 00 84" : CONTACT.phone;
  return `<footer class="foot">
<div class="wrap foot-grid">
<div>
<img class="foot-logo" src="/brand/logo-black.svg" alt="InMotion Performance" width="2103" height="357" loading="lazy">
<p>${esc(f.role)}<br>${esc(f.based)}</p>
</div>
<nav aria-label="${esc(f.navLabel)}">
${nav}
<a href="${pathFor("quote", lang)}">${esc(t.quote)}</a>
</nav>
<div class="foot-legal">
<a href="mailto:${CONTACT.email}">${CONTACT.email}</a>
<a href="tel:${CONTACT.phoneE164}">${phone}</a>
<a href="${CONTACT.instagramUrl}" target="_blank" rel="noopener">Instagram @${CONTACT.instagramHandle}</a>
${saveContactLink(lang, "btn-sm foot-vcard")}
</div>
<div class="foot-legal">
<a href="${pathFor("legalNotice", lang)}">${esc(f.legalNotice)}</a>
<a href="${pathFor("terms", lang)}">${esc(f.terms)}</a>
<a href="${pathFor("privacy", lang)}">${esc(f.privacy)}</a>
<button type="button" class="foot-btn" data-cookie-prefs>${esc(f.cookies)}</button>
<p>© 2026 ${CONTACT.company}</p>
</div>
</div>
</footer>`;
}

/** Bandeau cookies, caché tant que site.js ne l'affiche pas. */
export function cookieBannerHtml(lang: Lang): string {
  const c = chrome[lang].cookieBanner;
  return `<div class="cc" id="cookie-banner" role="dialog" aria-live="polite" aria-label="${esc(c.label)}" hidden>
<p class="cc-txt"><strong>${esc(c.title)}</strong> ${esc(c.body)} <a href="${pathFor("privacy", lang)}">${esc(c.more)}</a></p>
<div class="cc-actions">
<button type="button" class="btn btn-line btn-sm" data-consent="refused">${esc(c.refuse)}</button>
<button type="button" class="btn btn-ink btn-sm" data-consent="accepted">${esc(c.accept)}</button>
</div>
</div>`;
}

/** Réglages lus par site.js (textes des interactions, mesure d'audience). */
export function siteConfig(lang: Lang): Record<string, string> {
  const t = chrome[lang];
  return {
    lang,
    menuOpen: t.menu.open,
    menuClose: t.menu.close,
    ...t.ui,
    ga: GA_ID,
    consentKey: CONSENT_KEY,
  };
}
