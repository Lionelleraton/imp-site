// Génère l'accueil statique d'une langue à partir de template.html et strings.ts.
// Utilisé par build.mjs (écriture des fichiers) et par tests/home.test.ts
// (vérifie que public/home.html et public/en/home.html sont à jour).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { OG_LOCALE, type Lang } from "../../src/i18n/config.ts";
import { pathFor } from "../../src/i18n/routes.ts";
import { chrome } from "../../src/i18n/dict/chrome.ts";
import { about } from "../../src/i18n/dict/about.ts";
import { siteJsonLd } from "../../src/site/seo.ts";
import { CONTACT } from "../../src/site/contact.ts";
import { REFERENCES } from "../../src/site/brands/content.ts";
import { localizedFormules, formatEuro } from "../../src/lib/devis-pricing.ts";
import { SITE_URL } from "../../src/app/site-url.ts";
import { homeStrings } from "./strings.ts";

const file = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export const HOME_FILES: Record<Lang, string> = {
  fr: file("../../public/home.html"),
  en: file("../../public/en/home.html"),
};

/** Largeurs de la photo d'accueil générées par build.mjs (2000 = l'original). */
export const HERO_WIDTHS = [640, 1080, 1600] as const;
export const HERO_SOURCE = "/imp-images/hero-champions.jpg";
export const heroFile = (width: number) => `/imp-images/hero-champions-${width}.jpg`;

/** Polices copiées depuis @fontsource par build.mjs dans public/fonts. */
export const FONT_FILES = [
  "@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2",
  "@fontsource-variable/archivo/files/archivo-latin-ext-wght-normal.woff2",
  "@fontsource/space-mono/files/space-mono-latin-400-normal.woff2",
  "@fontsource/space-mono/files/space-mono-latin-ext-400-normal.woff2",
  "@fontsource/space-mono/files/space-mono-latin-700-normal.woff2",
  "@fontsource/space-mono/files/space-mono-latin-ext-700-normal.woff2",
];

const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT =
  "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

function fontFace(family: string, weight: string, fileName: string, range: string): string {
  return `@font-face{font-family:"${family}";font-style:normal;font-display:swap;font-weight:${weight};src:url(/fonts/${fileName}) format("woff2");unicode-range:${range}}`;
}

const FONT_FACES = [
  fontFace("Archivo", "100 900", "archivo-latin-ext-wght-normal.woff2", LATIN_EXT),
  fontFace("Archivo", "100 900", "archivo-latin-wght-normal.woff2", LATIN),
  fontFace("Space Mono", "400", "space-mono-latin-ext-400-normal.woff2", LATIN_EXT),
  fontFace("Space Mono", "400", "space-mono-latin-400-normal.woff2", LATIN),
  fontFace("Space Mono", "700", "space-mono-latin-ext-700-normal.woff2", LATIN_EXT),
  fontFace("Space Mono", "700", "space-mono-latin-700-normal.woff2", LATIN),
].join("\n");

const ARROW =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg>';

/** Échappe un texte pour le HTML (contenu et attributs). */
function esc(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** JSON sûr à l'intérieur d'une balise <script>. */
function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function langSwitch(lang: Lang): string {
  const names = chrome[lang].lang;
  const items = (["fr", "en"] as const).map((l) =>
    l === lang
      ? `<span class="cur" aria-current="true" title="${esc(names[l])}">${l.toUpperCase()}</span>`
      : `<a href="${pathFor("home", l)}" hreflang="${l}" lang="${l}" title="${esc(names[l])}" aria-label="${esc(names[l])}">${l.toUpperCase()}</a>`,
  );
  return `<div class="lang" role="group" aria-label="${esc(names.label)}">${items.join('<span class="sep" aria-hidden="true">/</span>')}</div>`;
}

function values(lang: Lang): Record<string, string> {
  const t = homeStrings[lang];
  const c = chrome[lang];
  const p = (key: Parameters<typeof pathFor>[0], params?: Parameters<typeof pathFor>[2]) => pathFor(key, lang, params);
  const theme = (slug: string) => p("theme", { slug });
  const url = (l: Lang) => (l === "fr" ? `${SITE_URL}/` : `${SITE_URL}/en`);
  const heroSrcset = [...HERO_WIDTHS.map((w) => `${heroFile(w)} ${w}w`), `${HERO_SOURCE} 2000w`].join(", ");
  const phoneDisplay = lang === "fr" ? "06 65 62 00 84" : CONTACT.phone;

  const navLinks = [
    [p("portfolio"), c.nav.portfolio],
    [p("brands"), c.nav.brands],
    [p("about"), c.nav.about],
    [p("pricing"), c.nav.pricing],
    [p("clientArea"), c.nav.clientArea],
  ]
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join("\n      ");

  const cardTargets = [theme("biathlon-coupe-du-monde"), theme("montagne-faune"), p("brands")];
  const cardImages = [
    "/portfolio/biathlon-coupe-du-monde/03.jpg",
    "/portfolio/montagne-faune/02.jpg",
    "/portfolio/evenementiel/05.jpg",
  ];
  const serviceCards = t.services.cards
    .map(
      (card, i) => `      <article class="svc reveal${i ? ` d${i}` : ""}">
        <div class="svc-media"><span class="num">0${i + 1}</span><img src="${cardImages[i]}" alt="${esc(card.alt)}" loading="lazy" decoding="async"></div>
        <div class="svc-body"><h3>${esc(card.title)}</h3>
          <p>${esc(card.body)}</p>
          <a class="svc-link" href="${cardTargets[i]}">${esc(card.link)} ${ARROW}</a>
        </div>
      </article>`,
    )
    .join("\n");

  const pricingList = t.pricing.list
    .map((item) => `        <li>${CHECK}<span>${esc(item)}</span></li>`)
    .join("\n");

  const formules = localizedFormules(lang)
    .map(
      (f) =>
        `          <li style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:11px 0;border-top:1px solid var(--line)"><span style="color:var(--muted)">${esc(f.name)}</span><strong style="font-weight:700;white-space:nowrap">${esc(formatEuro(f.price, lang))}</strong></li>`,
    )
    .join("\n");

  const stats = t.about.stats
    .map((s) => `        <div class="stat"><div class="n">${esc(s.n)}</div><div class="l">${esc(s.l)}</div></div>`)
    .join("\n");

  const footerNav = [
    [p("home"), t.footer.home],
    [p("portfolio"), c.nav.portfolio],
    [p("brands"), t.footer.brands],
    [p("about"), c.nav.about],
    [p("pricing"), c.nav.pricing],
    [p("clientArea"), c.nav.clientArea],
    [p("quote"), c.quote],
  ]
    .map(([href, label]) => `      <a href="${href}">${esc(label)}</a>`)
    .join("\n");

  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Jouannaud;Lionel;;;",
    `FN:${CONTACT.founder}`,
    `ORG:${CONTACT.company}`,
    `TITLE:${t.vcard.title}`,
    `TEL;TYPE=CELL:${CONTACT.phoneE164}`,
    `EMAIL:${CONTACT.email}`,
    `URL:${url(lang)}`,
    "ADR;TYPE=WORK:;;;Chamonix;;;France",
    `NOTE:${t.vcard.note}`,
    "END:VCARD",
  ].join("\r\n");

  return {
    lang,
    title: esc(t.meta.title),
    description: esc(t.meta.description),
    canonical: url(lang),
    urlFr: url("fr"),
    urlEn: url("en"),
    ogLocale: OG_LOCALE[lang],
    ogLocaleAlt: OG_LOCALE[lang === "fr" ? "en" : "fr"],
    ogTitle: esc(t.meta.ogTitle),
    ogDescription: esc(t.meta.ogDescription),
    ogImageAlt: esc(c.site.ogAlt),
    siteUrl: SITE_URL,
    heroSrcset,
    jsonLd: `<script type="application/ld+json">${scriptJson(siteJsonLd(lang))}</script>`,
    fontFaces: FONT_FACES,
    navLabel: esc(t.navLabel),
    mobileNavLabel: esc(c.menu.nav),
    homePath: p("home"),
    homeLabel: esc(c.homeLabel),
    navLinks,
    quotePath: p("quote"),
    navQuote: esc(c.quote),
    navContact: esc(c.contact),
    langSwitch: langSwitch(lang),
    menuLabel: esc(t.menuLabel),
    heroAlt: esc(t.hero.alt),
    heroKicker: esc(t.hero.kicker),
    heroTitleHtml: t.hero.titleHtml,
    heroSub: esc(t.hero.sub),
    heroQuote: esc(t.hero.quote),
    portfolioPath: p("portfolio"),
    heroPortfolio: esc(t.hero.portfolio),
    heroScroll: esc(t.hero.scroll),
    marquee: [...t.marquee, ...t.marquee].map((w) => `<span>${esc(w)}</span>`).join(""),
    introTitleHtml: t.intro.titleHtml,
    introLead: esc(t.intro.lead),
    servicesEyebrow: esc(t.services.eyebrow),
    servicesTitle: esc(t.services.title),
    serviceCards,
    pricingEyebrow: esc(t.pricing.eyebrow),
    pricingTitle: esc(t.pricing.title),
    pricingBody: esc(t.pricing.body),
    pricingList,
    pricingQuote: esc(t.pricing.quote),
    pricingBoxTitle: esc(t.pricing.boxTitle),
    formules,
    pricingVat: esc(t.pricing.vat),
    pricingPath: p("pricing"),
    pricingAll: esc(t.pricing.all),
    refEyebrow: esc(t.references.eyebrow),
    refBlurb: esc(t.references.blurb),
    brandRow: REFERENCES.map((name) => `<span>${esc(name)}</span>`).join(""),
    brandsPath: p("brands"),
    refLink: esc(t.references.link),
    portraitAlt: esc(about[lang].portraitAlt),
    aboutTag: esc(t.about.tag),
    aboutEyebrow: esc(t.about.eyebrow),
    aboutTitle: esc(t.about.title),
    aboutBodyHtml: t.about.bodyHtml,
    aboutPath: p("about"),
    aboutLink: esc(t.about.link),
    stats,
    contactEyebrow: esc(t.contact.eyebrow),
    contactTitle: esc(t.contact.title),
    contactSub: esc(t.contact.sub),
    email: CONTACT.email,
    callSubject: encodeURIComponent(t.contact.callSubject),
    contactCall: esc(t.contact.call),
    contactQuote: esc(t.contact.quote),
    contactSave: esc(t.contact.save),
    instagramUrl: CONTACT.instagramUrl,
    instagramHandle: CONTACT.instagramHandle,
    contactPhone: esc(t.contact.phone),
    phoneE164: CONTACT.phoneE164,
    phoneDisplay,
    contactLocation: esc(t.contact.location),
    contactLocationValue: esc(t.contact.locationValue),
    footerBlurb: esc(t.footer.blurb),
    footerLanguages: esc(c.footer.languages),
    footerNavTitle: esc(t.footer.navTitle),
    footerNav,
    footerContactTitle: esc(t.footer.contactTitle),
    footerCall: esc(t.footer.call),
    copyright: "© 2025-2026 InMotion Performance",
    footerPhotos: esc(t.footer.photos),
    footerLegalLabel: esc(t.footer.legalLabel),
    legalNotice: esc(c.footer.legalNotice),
    terms: esc(c.footer.terms),
    privacy: esc(c.footer.privacy),
    cookies: esc(c.footer.cookies),
    homeScriptJson: scriptJson({
      portfolio: p("portfolio"),
      vcard,
      clipboard: [CONTACT.founder, phoneDisplay, CONTACT.email, `@${CONTACT.instagramHandle}`].join("\n"),
      copied: t.contact.copied,
      phone: CONTACT.phoneE164,
    }),
    cookieLabel: esc(c.cookieBanner.label),
    cookieTitle: esc(c.cookieBanner.title),
    cookieBody: esc(c.cookieBanner.body),
    cookieMore: esc(c.cookieBanner.more),
    cookieRefuse: esc(c.cookieBanner.refuse),
    cookieAccept: esc(c.cookieBanner.accept),
  };
}

/** HTML complet de l'accueil dans une langue. Toute clé manquante ou inutilisée est une erreur. */
export function renderHome(lang: Lang): string {
  const template = readFileSync(file("./template.html"), "utf8");
  const map = values(lang);
  const used = new Set<string>();
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    if (!(key in map)) throw new Error(`Accueil : texte manquant pour {{${key}}}`);
    used.add(key);
    return map[key];
  });
  const unused = Object.keys(map).filter((key) => !used.has(key));
  if (unused.length) throw new Error(`Accueil : valeurs inutilisées : ${unused.join(", ")}`);
  return html;
}
