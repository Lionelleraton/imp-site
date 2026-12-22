// Document HTML complet d'une page statique : balises pour Google et les
// réseaux sociaux, données structurées, habillage commun et scripts.

import { OG_LOCALE, type Lang } from "../../i18n/config.ts";
import { chrome } from "../../i18n/dict/chrome.ts";
import { siteJsonLd } from "../seo.ts";
import { SITE_URL } from "../../app/site-url.ts";
import { cookieBannerHtml, footerHtml, headerHtml, siteConfig, type Active } from "./chrome.ts";
import { esc, scriptJson } from "./util.ts";

const SITE_NAME = "InMotion Performance";

export type DocOptions = {
  lang: Lang;
  title: string;
  description: string;
  /** Adresse canonique (chemin) de la page. */
  path: string;
  /** Même page dans chaque langue. */
  alternates: { fr: string; en: string };
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: { src: string; width: number; height: number; alt: string };
  jsonLd?: object[];
  /** Image à précharger en priorité (photo du haut de page). */
  preload?: string;
  /** Classe ajoutée au <body> (page-home, page-quote…). */
  page: string;
  active: Active;
  main: string;
  /** Scripts propres à la page, chargés avant site.js. */
  scripts?: string[];
  /** Données JSON propres à la page (id → valeur). */
  data?: Record<string, unknown>;
};

/** Sans JavaScript, tout reste visible (les apparitions animées sont désactivées). */
const NOSCRIPT =
  "<noscript><style>[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}[data-reveal] img{transform:none!important}.panel{clip-path:none!important}.panel img{transform:none!important}.line>span,.hero-side{transform:none!important;opacity:1!important}</style></noscript>";

export function documentHtml(o: DocOptions): string {
  const t = chrome[o.lang];
  const title = o.title.includes(SITE_NAME) ? o.title : `${o.title} | ${SITE_NAME}`;
  const url = (p: string) => `${SITE_URL}${p === "/" ? "/" : p}`;
  const image = o.ogImage ?? { src: "/hero-social.jpg", width: 1200, height: 800, alt: t.site.ogAlt };
  const other: Lang = o.lang === "fr" ? "en" : "fr";
  const jsonLd = [siteJsonLd(o.lang), ...(o.jsonLd ?? [])]
    .map((node) => `<script type="application/ld+json">${scriptJson(node)}</script>`)
    .join("\n");
  const data = Object.entries(o.data ?? {})
    .map(([id, value]) => `<script type="application/json" id="${id}">${scriptJson(value)}</script>`)
    .join("\n");
  const scripts = [...(o.scripts ?? []), "/site.js"].map((src) => `<script src="${src}" defer></script>`).join("\n");

  return `<!DOCTYPE html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Fichier généré par scripts/site/build.mjs : ne pas modifier à la main. -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${url(o.path)}">
<link rel="alternate" hreflang="fr" href="${url(o.alternates.fr)}">
<link rel="alternate" hreflang="en" href="${url(o.alternates.en)}">
<link rel="alternate" hreflang="x-default" href="${url(o.alternates.fr)}">
<meta name="author" content="Lionel Jouannaud">
<meta name="theme-color" content="#F2F0EB">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:locale" content="${OG_LOCALE[o.lang]}">
<meta property="og:locale:alternate" content="${OG_LOCALE[other]}">
<meta property="og:title" content="${esc(o.ogTitle ?? title)}">
<meta property="og:description" content="${esc(o.ogDescription ?? o.description)}">
<meta property="og:url" content="${url(o.path)}">
<meta property="og:image" content="${SITE_URL}${image.src}">
<meta property="og:image:width" content="${image.width}">
<meta property="og:image:height" content="${image.height}">
<meta property="og:image:alt" content="${esc(image.alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/icon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" href="/fonts/archivo-latin-wdth-normal.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/fonts/instrument-serif-latin-400-italic.woff2" crossorigin>
${o.preload ? `<link rel="preload" as="image" href="${o.preload}" fetchpriority="high">\n` : ""}<link rel="stylesheet" href="/site.css">
${NOSCRIPT}
${jsonLd}
</head>
<body class="is-loading page-${o.page}">
${headerHtml(o.lang, o.active, o.alternates[other])}
<main id="contenu">
${o.main}
</main>
${footerHtml(o.lang)}
${cookieBannerHtml(o.lang)}
<script type="application/json" id="site-config">${scriptJson(siteConfig(o.lang))}</script>
${data ? `${data}\n` : ""}${scripts}
</body>
</html>
`;
}
