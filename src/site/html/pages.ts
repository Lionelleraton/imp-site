// Pages publiques en HTML statique, reprises de la maquette validée par Lionel.
// Chaque fonction renvoie le document complet d'une page dans une langue.

import type { Lang } from "../../i18n/config.ts";
import { pathFor } from "../../i18n/routes.ts";
import { home } from "../../i18n/dict/home.ts";
import { brands } from "../../i18n/dict/brands.ts";
import { about } from "../../i18n/dict/about.ts";
import { portfolio } from "../../i18n/dict/portfolio.ts";
import { pricing } from "../../i18n/dict/pricing.ts";
import { quote } from "../../i18n/dict/quote.ts";
import {
  getPortfolioThemes,
  LEGACY_HASH_TO_THEME,
  type PortfolioPhoto,
  type PortfolioTheme,
} from "../../data/portfolio-themes.ts";
import {
  ASSOCIATIF_RATE,
  EXPRESS_PRICE,
  HOUR_PRICE,
  KM_INCLUDED,
  KM_PRICE,
  LICENCE_RATE,
  LINE_TEXT,
  localizedFormules,
} from "../../lib/devis-pricing.ts";
import { NUMBER_LOCALE } from "../../i18n/config.ts";
import { REFERENCES, brandsFaq } from "../brands/content.ts";
import { pricingCards, pricingOptions } from "../pricing/cards.ts";
import { faqJsonLd, PERSON_ID } from "../seo.ts";
import { CONTACT } from "../contact.ts";
import { SITE_URL } from "../../app/site-url.ts";
import type { StaticPage } from "../static-routes.ts";
import { contactHtml, saveContactLink } from "./chrome.ts";
import { documentHtml } from "./document.ts";
import { ARR, ARROW_L, ARROW_R, esc, euro, fill, img, pad, themeNameHtml, withEm } from "./util.ts";

// ---------- Photos choisies dans la maquette ----------

/** Trois photos du collage de chaque thème (grande, petite, vignette). */
const COVERS: Record<string, [string, string, string]> = {
  "biathlon-coupe-du-monde": ["02", "09", "14"],
  "biathlon-training-camp": ["11", "07", "02"],
  "trail-running": ["08", "01", "14"],
  marques: ["08", "22", "12"],
  evenementiel: ["01", "04", "02"],
  "montagne-faune": ["01", "09", "02"],
};
/** Photos du haut de l'accueil, dans l'ordre affiché. `k` : ordre d'apparition. */
const HERO: { n: string; k: number; position?: string }[] = [
  { n: "40", k: 1, position: "50% 100%" },
  { n: "01", k: 0 },
  { n: "21", k: 2 },
];
const FEATURE = ["17", "12", "29", "22", "10", "07", "30", "05", "42", "37", "45", "19", "08"];
const OFFERS: [string, string][] = [
  ["marques", "17"],
  ["marques", "40"],
  ["biathlon-training-camp", "01"],
];
const WORLD_CUP = "biathlon-coupe-du-monde";
const PULSATION_URL = "https://chamonixsport.com/data/doc/6a3535f0ca707/PulsationsN40.pdf#page=8";
const MAP = { lat: 45.9237, lng: 6.8694, coord: "45°55′ N · 6°52′ E" };

/** Thème par sa clé (slug français), quelle que soit la langue. */
function themeByKey(key: string, lang: Lang): PortfolioTheme {
  const theme = getPortfolioThemes(lang).find((t) => t.key === key);
  if (!theme) throw new Error(`Thème introuvable : ${key}`);
  return theme;
}

/** Photo n° `num` d'un thème. */
function photo(themeKey: string, num: string, lang: Lang): PortfolioPhoto {
  const theme = themeByKey(themeKey, lang);
  const found = theme.photos.find((p) => p.src.endsWith(`/${num}.jpg`));
  if (!found) throw new Error(`Photo introuvable : ${themeKey}/${num}`);
  return found;
}

const PORTRAIT = { src: "/imp-images/lionel-jouannaud.jpg", width: 900, height: 1600 };
/**
 * « Je monte avec vous » : recadrage 9:16 de l'original (montagne-faune 11, DSC06281-2)
 * centré sur le skieur, 72 % de la largeur d'origine, calé en bas pour garder les skis.
 * Sur ordinateur, le cadre plus large montre le skieur au milieu (object-position).
 */
const FIELD_PHOTO = { src: "/imp-images/ski-de-randonnee.jpg", width: 1125, height: 2000 };

// ---------- Morceaux partagés ----------

function pageHeader(label: string, titleHtml: string, introHtml = "", extra = ""): string {
  return `<header class="ph wrap">
<p class="label" data-reveal>${label}</p>
<h1 class="h1-page" data-reveal>${titleHtml}</h1>
${introHtml ? `<div class="ph-intro" data-reveal>${introHtml}</div>` : ""}
${extra}
</header>`;
}

function disc(items: readonly string[]): string {
  return (
    '<ol class="disc">' +
    items.map((x, i) => `<li data-reveal style="--d:${(i * 0.05).toFixed(2)}s"><span>${pad(i + 1)}</span>${esc(x)}</li>`).join("") +
    "</ol>"
  );
}

function marquee(): string {
  const names = REFERENCES.map((n) => `<span>${esc(n)}</span><i></i>`).join("");
  return `<div class="marquee" role="img" aria-label="${esc(REFERENCES.join(", "))}">
<div class="marquee-track" aria-hidden="true">${names}${names}</div>
</div>`;
}

function themeCount(theme: PortfolioTheme, lang: Lang): string {
  return `${theme.photos.length} ${esc(portfolio[lang].theme.photos)}`;
}

/**
 * Liste des thèmes (accueil). Sur ordinateur, un collage change au survol ;
 * sur téléphone, chaque thème montre ses trois photos en entier sous son titre.
 */
function portfolioIndex(lang: Lang): string {
  const themes = getPortfolioThemes(lang);
  const sets = themes
    .map((t, i) => {
      const [a, b, c] = COVERS[t.key].map((n) => photo(t.key, n, lang));
      return `<div class="pf-set${i === 0 ? " is-on" : ""}" data-set="${i}">${img(a, { cls: "a", alt: "" })}${img(b, { cls: "b", alt: "" })}${img(c, { cls: "c", alt: "" })}</div>`;
    })
    .join("");
  const rows = themes
    .map((t, i) => {
      const strip = COVERS[t.key]
        .map((n, k) => `<span class="pf-shot" data-reveal="clip" style="--i:${k}">${img(photo(t.key, n, lang), { alt: "" })}</span>`)
        .join("");
      return (
        `<li><a class="pf-row${i === 0 ? " is-active" : ""}" href="${pathFor("theme", lang, { slug: t.key })}" data-i="${i}">` +
        `<span class="pf-n">${pad(i + 1)}</span><span class="pf-name">${themeNameHtml(t.title)}</span>` +
        `<span class="pf-meta">${themeCount(t, lang)}</span><span class="pf-arr" aria-hidden="true">${ARROW_R}</span>` +
        `<span class="pf-strip" aria-hidden="true">${strip}</span></a></li>`
      );
    })
    .join("");
  return `<div class="pf-grid">
<div class="pf-viewer" aria-hidden="true">${sets}</div>
<ol class="pf-list">${rows}</ol>
</div>`;
}

function alternates(page: StaticPage): { fr: string; en: string } {
  const params = page.slug ? { slug: page.slug } : {};
  return { fr: pathFor(page.key, "fr", params), en: pathFor(page.key, "en", params) };
}

// ---------- Accueil ----------

function homePage(page: StaticPage): string {
  const { lang } = page;
  const t = home[lang];
  const themes = getPortfolioThemes(lang);
  const total = themes.reduce((sum, th) => sum + th.photos.length, 0);
  const worldCup = themeByKey(WORLD_CUP, lang);

  const panels = HERO.map((h, i) => {
    const p = photo(WORLD_CUP, h.n, lang);
    return `<figure class="panel" style="--k:${h.k}">${img(p, {
      alt: t.hero.alts[i],
      eager: true,
      priority: h.k === 0,
      style: h.position ? `object-position:${h.position}` : undefined,
    })}</figure>`;
  }).join("");

  const frames = FEATURE.map(
    (n, i) =>
      `<button class="frame" type="button" aria-label="${esc(fill(t.feature.enlarge, { n: i + 1 }))}">${img(photo(WORLD_CUP, n, lang), { alt: t.feature.alts[i] })}</button>`,
  ).join("");

  const offers = OFFERS.map(([theme, n], i) => {
    const o = t.offers.items[i];
    return `<article class="offer" data-reveal style="--d:${(i * 0.1).toFixed(1)}s"><figure>${img(photo(theme, n, lang), { alt: o.alt })}</figure>
<p class="n">${"ABC"[i]}</p><h3>${esc(o.title)}</h3><p>${esc(o.body)}</p><p class="refs"><span>${esc(t.offers.doneFor)}</span>${esc(o.refs)}</p></article>`;
  }).join("");

  const main = `<section class="hero" aria-labelledby="h1">
<div class="trip">${panels}</div>
<div class="hero-band wrap">
<p class="kicker"><span class="dot"></span>${esc(t.hero.kicker)}</p>
<h1 id="h1" class="h1">
<span class="line"><span>${esc(t.hero.line1)}</span></span>
<span class="line"><span>${withEm(t.hero.line2Html)}</span></span>
</h1>
<div class="hero-side">
<p>${esc(t.hero.side)}</p>
<div class="actions">
<a class="btn btn-ink" href="${pathFor("quote", lang)}">${esc(t.hero.quote)} ${ARR}</a>
<a class="btn btn-line" href="${pathFor("portfolio", lang)}">${esc(t.hero.portfolio)}</a>
</div>
</div>
</div>
</section>
<section class="proof" aria-label="${esc(t.proof.label)}">
<div class="wrap proof-grid">
<div class="fact" data-reveal><p class="fact-k">${esc(t.proof.worldCupK)}</p><p class="fact-v">${esc(t.proof.worldCupV)}</p></div>
<div class="fact" data-reveal style="--d:.08s"><p class="fact-k">${esc(t.proof.pubK)}</p><p class="fact-v">${esc(t.proof.pubV)}</p><a class="link" href="${PULSATION_URL}" target="_blank" rel="noopener" aria-label="${esc(t.proof.pubAria)}">${esc(t.proof.pubLink)} <span class="arr" aria-hidden="true">↗</span></a></div>
<div class="fact" data-reveal style="--d:.16s"><p class="fact-k">${esc(t.proof.athletesK)}</p><p class="fact-v">${esc(t.proof.athletesV)}</p></div>
</div>
${marquee()}
</section>
<section class="case" aria-labelledby="t-case">
<div class="case-grid">
<div class="case-intro">
<p class="label label-light" data-reveal>${esc(t.feature.label)}</p>
<h2 id="t-case" class="h2 h2-light" data-reveal>${withEm(t.feature.titleHtml)}</h2>
<p class="case-text" data-reveal>${esc(t.feature.text)}</p>
<a class="btn btn-paper" href="${pathFor("theme", lang, { slug: WORLD_CUP })}" data-reveal>${esc(fill(t.feature.button, { count: worldCup.photos.length }))} ${ARR}</a>
</div>
<div class="car" data-carousel data-lb-group>
<div class="car-vp" tabindex="0" role="region" aria-label="${esc(t.feature.region)}">${frames}</div>
<div class="car-ctrl">
<button class="car-btn" type="button" data-prev aria-label="${esc(t.feature.prev)}">${ARROW_L}</button>
<button class="car-btn" type="button" data-next aria-label="${esc(t.feature.next)}">${ARROW_R}</button>
<span class="car-count" data-count aria-live="polite">01 / ${pad(FEATURE.length)}</span>
<span class="car-bar" aria-hidden="true"><span data-bar></span></span>
<span class="car-hint">${esc(t.feature.hint)}</span>
</div>
</div>
</div>
</section>
<section class="sec pf" aria-labelledby="t-portfolio">
<div class="wrap">
<div class="sec-head">
<p class="label" data-reveal>${esc(t.portfolio.label)}</p>
<h2 id="t-portfolio" class="h2" data-reveal>${withEm(t.portfolio.titleHtml)}</h2>
<p class="sec-sub" data-reveal>${esc(fill(t.portfolio.sub, { count: total }))}</p>
</div>
${portfolioIndex(lang)}
<a class="link more" href="${pathFor("portfolio", lang)}" data-reveal>${esc(t.portfolio.more)} ${ARR}</a>
</div>
</section>
<section class="sec terrain" aria-labelledby="t-terrain">
<div class="wrap terrain-grid">
<figure class="terrain-img" data-reveal="clip">${img({ ...FIELD_PHOTO, alt: t.field.alt }, { style: "object-position:50% 73%" })}</figure>
<div class="terrain-txt">
<p class="label" data-reveal>${esc(t.field.label)}</p>
<h2 id="t-terrain" class="h2" data-reveal>${withEm(t.field.titleHtml)}</h2>
<p class="lead" data-reveal>${esc(t.field.lead)}</p>
${disc(t.field.items)}
</div>
</div>
</section>
<section class="sec brands" aria-labelledby="t-brands">
<div class="wrap">
<div class="sec-head">
<p class="label" data-reveal>${esc(t.offers.label)}</p>
<h2 id="t-brands" class="h2" data-reveal>${withEm(t.offers.titleHtml)}</h2>
</div>
<div class="offers">${offers}</div>
<a class="link more" href="${pathFor("brands", lang)}" data-reveal>${esc(t.offers.more)} ${ARR}</a>
</div>
</section>
<section class="sec about" aria-labelledby="t-about">
<div class="wrap about-grid about-home">
<figure class="about-img" data-reveal="clip">${img({ ...PORTRAIT, alt: about[lang].portraitAlt })}</figure>
<div class="about-txt">
<p class="label" data-reveal>${esc(t.about.label)}</p>
<h2 id="t-about" class="h2" data-reveal>${withEm(t.about.titleHtml)}</h2>
<p class="lead" data-reveal>${esc(t.about.lead)}</p>
<dl class="facts" data-reveal>
<div><dt>${esc(t.about.basedK)}</dt><dd>${esc(t.about.basedV)}</dd></div>
<div><dt>${esc(t.about.fieldK)}</dt><dd>${esc(t.about.fieldV)}</dd></div>
<div><dt>${esc(t.about.langK)}</dt><dd>${esc(t.about.langV)}</dd></div>
</dl>
<div class="about-map" data-map data-lat="${MAP.lat}" data-lng="${MAP.lng}" data-reveal>
<div class="map-canvas" role="region" aria-label="${esc(t.about.mapLabel)}"></div>
<p class="map-coord" aria-hidden="true">${MAP.coord}</p>
<a class="map-open" href="https://www.google.com/maps/search/?api=1&amp;query=Chamonix-Mont-Blanc" target="_blank" rel="noopener">${esc(t.about.mapOpen)} <span aria-hidden="true">↗</span></a>
<p class="map-hint" aria-hidden="true">${esc(t.about.mapHint)}</p>
</div>
${saveContactLink(lang, "btn-ink about-vcard")}
</div>
</div>
</section>
${contactHtml(lang, "06")}`;

  return documentHtml({
    lang,
    title: t.meta.title,
    description: t.meta.description,
    ogTitle: t.meta.ogTitle,
    ogDescription: t.meta.ogDescription,
    path: page.path,
    alternates: alternates(page),
    preload: photo(WORLD_CUP, "01", lang).src,
    page: "home",
    active: null,
    main,
  });
}

// ---------- Portfolio ----------

function portfolioPage(page: StaticPage): string {
  const { lang } = page;
  const t = portfolio[lang];
  const themes = getPortfolioThemes(lang);
  const stacks = themes
    .map((th, i) => {
      const covers = COVERS[th.key].map((n) => photo(th.key, n, lang));
      const pile = [2, 1, 0].map((j, k) => `<span class="stk-p p${k + 1}">${img(covers[j], { alt: "" })}</span>`).join("");
      return (
        `<li class="stk" data-reveal style="--d:${((i % 2) * 0.1).toFixed(1)}s"><a href="${pathFor("theme", lang, { slug: th.key })}">` +
        `<span class="stk-pile" aria-hidden="true">${pile}</span>` +
        `<span class="stk-cap"><span class="stk-n">${pad(i + 1)}</span><span class="stk-name">${themeNameHtml(th.title)}</span>` +
        `<span class="stk-meta">${themeCount(th, lang)}</span><span class="stk-arr" aria-hidden="true">${ARROW_R}</span></span></a></li>`
      );
    })
    .join("");
  // Anciennes adresses du portfolio (#trail, #ski…) vers le bon thème.
  const legacy = Object.fromEntries(
    Object.entries(LEGACY_HASH_TO_THEME).map(([hash, key]) => [hash, pathFor("theme", lang, { slug: key })]),
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t.index.jsonLdName,
    url: `${SITE_URL}${page.path}`,
    inLanguage: lang,
    author: { "@type": "Person", name: CONTACT.founder },
    hasPart: themes.map((th) => ({
      "@type": "ImageGallery",
      name: th.title,
      description: th.description,
      url: `${SITE_URL}${pathFor("theme", lang, { slug: th.key })}`,
      image: `${SITE_URL}${th.cover.src}`,
    })),
  };
  const main =
    pageHeader(esc(t.index.eyebrow), withEm(t.index.titleHtml), t.index.intro.map((p) => `<p>${esc(p)}</p>`).join("")) +
    `\n<section class="sec sec-tight stacks-sec" aria-label="${esc(t.index.themesLabel)}"><div class="wrap"><ol class="stacks">${stacks}</ol></div></section>\n` +
    contactHtml(lang);
  const cover = themes[0].cover;
  return documentHtml({
    lang,
    title: t.index.metaTitle,
    description: t.index.metaDescription,
    ogTitle: t.index.ogTitle,
    ogDescription: t.index.ogDescription,
    ogImage: { ...cover, alt: cover.alt },
    path: page.path,
    alternates: alternates(page),
    jsonLd: [jsonLd],
    page: "portfolio",
    active: "portfolio",
    main,
    data: { "legacy-hash": legacy },
  });
}

function themePage(page: StaticPage): string {
  const { lang } = page;
  const t = portfolio[lang].theme;
  const themes = getPortfolioThemes(lang);
  const index = themes.findIndex((th) => th.key === page.slug);
  const theme = themes[index];
  const next = themes[(index + 1) % themes.length];
  const bar = themes
    .map(
      (th) =>
        `<a href="${pathFor("theme", lang, { slug: th.key })}"${th.key === theme.key ? ' aria-current="page"' : ""}>${esc(th.title)}</a>`,
    )
    .join("");
  let n = 0;
  const groups = theme.series
    .map((series) => {
      const head = series.title
        ? `<h2 class="gal-title" data-reveal>${esc(series.title)} <span>${series.photos.length} ${esc(t.photos)}</span></h2>`
        : "";
      const items = series.photos
        .map((p) => {
          n += 1;
          return `<button class="gal-item" type="button" style="--c:${p.color}" data-reveal aria-label="${esc(fill(t.enlarge, { n }))}">${img(p)}</button>`;
        })
        .join("");
      return `${head}<div class="gal" id="${series.key}">${items}</div>`;
    })
    .join("");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: theme.title,
    description: theme.description,
    url: `${SITE_URL}${page.path}`,
    inLanguage: lang,
    author: { "@type": "Person", name: CONTACT.founder },
    image: theme.photos.map((p) => ({
      "@type": "ImageObject",
      contentUrl: `${SITE_URL}${p.src}`,
      name: p.alt,
      width: p.width,
      height: p.height,
      creator: { "@type": "Person", name: CONTACT.founder },
      creditText: `${CONTACT.founder}, ${CONTACT.company}`,
    })),
  };
  const main = `<header class="ph wrap ph-theme">
<p class="label" data-reveal><a href="${pathFor("portfolio", lang)}">Portfolio</a> · ${pad(index + 1)} / ${pad(themes.length)}</p>
<h1 class="h1-serif" data-reveal>${themeNameHtml(theme.title)}</h1>
<div class="ph-row" data-reveal><p class="ph-desc">${esc(theme.description)}</p><p class="ph-count">${themeCount(theme, lang)}</p></div>
</header>
<nav class="tbar" aria-label="${esc(t.barLabel)}"><div class="tbar-in">${bar}</div></nav>
<section class="sec sec-tight"><div class="wrap" data-lb-group>${groups}</div></section>
<section class="next" aria-label="${esc(t.next)}">
<a class="next-in wrap" href="${pathFor("theme", lang, { slug: next.key })}">
<span class="label">${esc(t.next)}</span>
<span class="next-name">${themeNameHtml(next.title)}</span>
<span class="next-arr" aria-hidden="true">${ARROW_R}</span>
</a>
</section>
${contactHtml(lang)}`;
  return documentHtml({
    lang,
    title: theme.seoTitle,
    description: theme.seoDescription,
    ogImage: { ...theme.cover, alt: theme.cover.alt },
    path: page.path,
    alternates: alternates(page),
    jsonLd: [jsonLd],
    page: "theme",
    active: "portfolio",
    main,
  });
}

// ---------- Marques & agences ----------

function brandsPage(page: StaticPage): string {
  const { lang } = page;
  const t = brands[lang];
  const faq = brandsFaq(lang);
  const produce = t.produce.items
    .map(
      (it, i) =>
        `<li data-reveal style="--d:${(i * 0.05).toFixed(2)}s"><span class="num">${pad(i + 1)}</span><div><h3>${esc(it.title)}</h3><p>${esc(it.body)}</p></div></li>`,
    )
    .join("");
  const steps = t.process.steps
    .map(
      (s, i) =>
        `<li data-reveal style="--d:${((i % 3) * 0.08).toFixed(2)}s"><span class="num">${pad(i + 1)}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`,
    )
    .join("");
  const refs = REFERENCES.map(
    (name) => `<li data-reveal><span class="ref-name">${esc(name)}</span><span class="ref-line">${esc(t.references.lines[name])}</span></li>`,
  ).join("");
  const qa = faq
    .map((f) => `<details class="qa" data-reveal><summary>${esc(f.q)}<span aria-hidden="true"></span></summary><p>${esc(f.a)}</p></details>`)
    .join("");
  const main =
    pageHeader(
      esc(t.eyebrow),
      withEm(t.titleHtml),
      `<p>${esc(t.intro)}</p>`,
      `<div class="actions ph-actions" data-reveal><a class="btn btn-ink" href="${pathFor("quote", lang)}">${esc(t.quote)} ${ARR}</a><a class="btn btn-line" href="${pathFor("theme", lang, { slug: "marques" })}">${esc(t.seeBrandShoots)}</a></div>`,
    ) +
    `
<section class="sec sec-tight">
<div class="wrap terrain-grid">
<figure class="terrain-img" data-reveal="clip">${img(photo("marques", "13", lang), { alt: t.produce.alt })}</figure>
<div class="terrain-txt">
<p class="label" data-reveal>${esc(t.produce.label)}</p>
<h2 class="h2 h2-sm" data-reveal>${withEm(t.produce.titleHtml)}</h2>
<ol class="produce">${produce}</ol>
</div>
</div>
</section>
<section class="band" aria-labelledby="t-field">
<div class="wrap band-grid">
<div>
<p class="label label-light" data-reveal>${esc(t.field.label)}</p>
<h2 id="t-field" class="h2 h2-sm h2-light" data-reveal>${withEm(t.field.titleHtml)}</h2>
<p class="band-text" data-reveal>${esc(t.field.intro)}</p>
</div>
<ul class="chips" data-reveal>${t.field.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
</div>
</section>
<section class="sec steps-sec" aria-labelledby="t-steps">
<div class="wrap">
<div class="sec-head sec-head-row">
<p class="label" data-reveal>${esc(t.process.label)}</p>
<h2 id="t-steps" class="h2 h2-sm" data-reveal>${withEm(t.process.titleHtml)}</h2>
</div>
<ol class="steps steps-6">${steps}</ol>
</div>
</section>
<section class="sec sec-tight brands" aria-labelledby="t-rights">
<div class="wrap rights">
<h2 id="t-rights" class="label" data-reveal>${esc(t.rights.label)}</h2>
<div class="rights-grid">
<p class="rights-main" data-reveal>${esc(t.rights.body)}</p>
<p class="rights-side" data-reveal>${esc(t.rights.licence)} <strong>${esc(t.rights.licenceStrong)}</strong>.</p>
</div>
</div>
</section>
<section class="sec" aria-labelledby="t-refs">
<div class="wrap">
<div class="sec-head">
<p class="label" data-reveal>${esc(t.references.label)}</p>
<h2 id="t-refs" class="h2 h2-sm" data-reveal>${withEm(t.references.titleHtml)}</h2>
<p class="sec-sub" data-reveal>${esc(t.references.intro)}</p>
</div>
<ul class="refs-list">${refs}</ul>
</div>
</section>
<section class="sec sec-tight" aria-labelledby="t-faq">
<div class="wrap faq-grid">
<div>
<p class="label" data-reveal>${esc(t.faq.label)}</p>
<h2 id="t-faq" class="h2 h2-sm" data-reveal>${withEm(t.faq.titleHtml)}</h2>
</div>
<div class="faq">${qa}</div>
</div>
</section>
${contactHtml(lang)}`;
  return documentHtml({
    lang,
    title: t.metaTitle,
    description: t.metaDescription,
    path: page.path,
    alternates: alternates(page),
    jsonLd: [faqJsonLd(faq)],
    page: "brands",
    active: "brands",
    main,
  });
}

// ---------- À propos ----------

function aboutPage(page: StaticPage): string {
  const { lang } = page;
  const t = about[lang];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}${page.path}`,
    inLanguage: lang,
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: CONTACT.founder,
      jobTitle: t.jobTitle,
      image: `${SITE_URL}${PORTRAIT.src}`,
      knowsLanguage: ["fr", "en"],
      sameAs: [CONTACT.instagramUrl],
    },
  };
  const main = `<section class="ph-about">
<div class="wrap about-grid about-top">
<figure class="about-img" data-reveal="clip">${img({ ...PORTRAIT, alt: t.portraitAlt }, { eager: true })}</figure>
<div class="about-txt">
<p class="label" data-reveal>${esc(t.eyebrow)}</p>
<h1 class="h1-page" data-reveal>${withEm(t.titleHtml)}</h1>
<p class="role" data-reveal>${esc(t.role)}</p>
<dl class="facts facts-4" data-reveal>
<div><dt>${esc(t.facts.basedK)}</dt><dd>${esc(t.facts.basedV)}</dd></div>
<div><dt>${esc(t.facts.fieldK)}</dt><dd>${esc(t.facts.fieldV)}</dd></div>
<div><dt>${esc(t.facts.langK)}</dt><dd>${esc(t.facts.langV)}</dd></div>
<div><dt>${esc(t.facts.sinceK)}</dt><dd>2022</dd></div>
</dl>
<div class="actions" data-reveal>${saveContactLink(lang, "btn-ink")}</div>
</div>
</div>
</section>
<section class="sec sec-tight">
<div class="wrap prose-grid">
<h2 class="label" data-reveal>${esc(t.proseLabel)}</h2>
<div class="prose">${t.paragraphs.map((p) => `<p data-reveal>${esc(p)}</p>`).join("")}</div>
</div>
</section>
<section class="sec sec-tight terrain">
<div class="wrap terrain-grid">
<figure class="terrain-img" data-reveal="clip">${img(photo("montagne-faune", "02", lang), { alt: t.field.alt })}</figure>
<div class="terrain-txt">
<p class="label" data-reveal>${esc(t.field.label)}</p>
<h2 class="h2 h2-sm" data-reveal>${withEm(t.field.titleHtml)}</h2>
${disc(t.field.items)}
</div>
</div>
</section>
<section class="proof proof-about" aria-label="${esc(t.referencesLabel)}">${marquee()}</section>
<section class="sec sec-tight">
<div class="wrap actions about-links">
<a class="btn btn-ink" href="${pathFor("portfolio", lang)}">${esc(t.links.portfolio)} ${ARR}</a>
<a class="btn btn-line" href="${pathFor("brands", lang)}">${esc(t.links.brands)}</a>
</div>
</section>
${contactHtml(lang)}`;
  return documentHtml({
    lang,
    title: t.metaTitle,
    description: t.metaDescription,
    ogImage: { ...PORTRAIT, alt: t.portraitAlt },
    path: page.path,
    alternates: alternates(page),
    jsonLd: [jsonLd],
    preload: PORTRAIT.src,
    page: "about",
    active: "about",
    main,
  });
}

// ---------- Tarifs ----------

function pricingPage(page: StaticPage): string {
  const { lang } = page;
  const t = pricing[lang];
  const quotePath = pathFor("quote", lang);
  const cards = pricingCards(lang)
    .map(
      (c, i) =>
        `<article class="plan" data-reveal style="--d:${((i % 3) * 0.08).toFixed(2)}s">` +
        `<p class="plan-tag">${esc(c.tag)}</p><h3>${esc(c.name)}</h3>` +
        `<p class="plan-price">${esc(c.price)} <span>${esc(t.priceSuffix)}</span></p>` +
        (c.note ? `<p class="plan-note">${esc(c.note)}</p>` : "") +
        `<dl><div><dt>${esc(t.forLabel)}</dt><dd>${esc(c.target)}</dd></div><div><dt>${esc(t.deliverLabel)}</dt><dd>${esc(c.deliver)}</dd></div></dl>` +
        `<a class="link" href="${quotePath}?f=${c.id}">${esc(t.estimateWith)} ${ARR}</a></article>`,
    )
    .join("");
  const opts = pricingOptions(lang)
    .map((o) => `<li data-reveal><span>${esc(o.label)}</span><strong>${esc(o.price)}${o.note ? ` <small>${esc(o.note)}</small>` : ""}</strong></li>`)
    .join("");
  const steps = t.process
    .map(
      (s, i) =>
        `<li data-reveal style="--d:${((i % 3) * 0.08).toFixed(2)}s"><span class="num">${pad(i + 1)}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`,
    )
    .join("");
  const rate = lang === "fr" ? `−${Math.round(ASSOCIATIF_RATE * 100)} %` : `−${Math.round(ASSOCIATIF_RATE * 100)}%`;
  const main =
    pageHeader(
      esc(t.eyebrow),
      withEm(t.titleHtml),
      `<p>${esc(t.intro)}</p>`,
      `<div class="actions ph-actions" data-reveal><a class="btn btn-ink" href="${quotePath}">${esc(t.quote)} ${ARR}</a></div>`,
    ) +
    `
<section class="sec sec-tight" aria-labelledby="t-plans">
<div class="wrap">
<h2 id="t-plans" class="label" data-reveal>${esc(t.formulesLabel)}</h2>
<div class="plans">${cards}</div>
</div>
</section>
<section class="band" aria-labelledby="t-inclus">
<div class="wrap band-grid">
<div>
<p class="label label-light" data-reveal>${esc(t.inclusLabel)}</p>
<h2 id="t-inclus" class="h2 h2-sm h2-light" data-reveal>${withEm(t.inclusTitleHtml)}</h2>
</div>
<ul class="checks" data-reveal>${t.inclus.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
</div>
</section>
<section class="sec sec-tight" aria-labelledby="t-opts">
<div class="wrap opts-grid">
<div>
<p class="label" data-reveal>${esc(t.optionsLabel)}</p>
<h2 id="t-opts" class="h2 h2-sm" data-reveal>${withEm(t.optionsTitleHtml)}</h2>
</div>
<ul class="opts">${opts}</ul>
</div>
</section>
<section class="sec steps-sec" aria-labelledby="t-process">
<div class="wrap">
<div class="sec-head sec-head-row">
<p class="label" data-reveal>${esc(t.processLabel)}</p>
<h2 id="t-process" class="h2 h2-sm" data-reveal>${withEm(t.processTitleHtml)}</h2>
</div>
<ol class="steps steps-6">${steps}</ol>
</div>
</section>
<section class="sec sec-tight brands" aria-labelledby="t-asso">
<div class="wrap asso" data-reveal>
<p class="asso-rate">${rate}</p>
<div>
<h2 id="t-asso" class="asso-title">${esc(t.associatif.title)}</h2>
<p>${esc(t.associatif.body)}</p>
</div>
</div>
</section>
<section class="sec sec-tight" aria-labelledby="t-conds">
<div class="wrap">
<h2 id="t-conds" class="label" data-reveal>${esc(t.conditionsLabel)}</h2>
<div class="conds">${t.conditions.map((c) => `<div class="cond" data-reveal><h3>${esc(c.heading)}</h3><p>${esc(c.body)}</p></div>`).join("")}</div>
<h2 class="label label-gap" data-reveal>${esc(t.cancellationLabel)}</h2>
<ol class="canc">${t.cancellation.map((c) => `<li data-reveal><span>${esc(c.when)}</span><p>${esc(c.what)}</p></li>`).join("")}</ol>
</div>
</section>
<section class="contact cta-quote" aria-labelledby="t-cta">
<div class="wrap">
<p class="label" data-reveal>${esc(t.cta.label)}</p>
<h2 id="t-cta" class="mega mega-sm" data-reveal><span class="line"><span>${esc(t.cta.line1)}</span></span><span class="line"><span><em>${esc(t.cta.line2)}</em></span></span></h2>
<div class="contact-row" data-reveal>
<p class="contact-lead">${esc(t.cta.body)}</p>
<div class="actions"><a class="btn btn-paper" href="${quotePath}">${esc(t.cta.quote)} ${ARR}</a></div>
</div>
</div>
</section>`;
  return documentHtml({
    lang,
    title: t.metaTitle,
    description: t.metaDescription,
    path: page.path,
    alternates: alternates(page),
    page: "pricing",
    active: "pricing",
    main,
  });
}

// ---------- Estimation devis ----------

/** Réglages du simulateur, lus par quote-calc.js et site.js (mêmes prix que le serveur). */
export function quoteConfig(lang: Lang) {
  const f = quote[lang].form;
  return {
    lang,
    locale: NUMBER_LOCALE[lang],
    formules: Object.fromEntries(
      localizedFormules(lang).map((x) => [x.id, { name: x.name, deliver: x.deliver, price: x.price }]),
    ),
    hour: HOUR_PRICE,
    express: EXPRESS_PRICE,
    licence: LICENCE_RATE,
    km: KM_PRICE,
    kmIncluded: KM_INCLUDED,
    associatif: ASSOCIATIF_RATE,
    lines: LINE_TEXT[lang],
    text: {
      pickFormula: f.pickFormula,
      travelIncluded: f.travelIncluded,
      chooseFirst: f.chooseFirst,
      missing: f.missing,
      sending: f.sending,
      submit: f.submit,
      sendFailed: f.sendFailed,
      network: f.network,
    },
  };
}

function quotePage(page: StaticPage): string {
  const { lang } = page;
  const t = quote[lang];
  const f = t.form;
  const fl = f.fields;
  const pct = (rate: number) => (lang === "fr" ? `${Math.round(rate * 100)} %` : `${Math.round(rate * 100)}%`);
  const choices = localizedFormules(lang)
    .map(
      (x) =>
        `<label class="choice"><input type="radio" name="formule" value="${x.id}">` +
        `<span class="choice-main"><strong>${esc(x.name.split(" · ")[0])}</strong><span>${esc(x.tag)} · ${esc(x.deliver)}</span></span>` +
        `<span class="choice-price">${euro(x.price, lang)}</span></label>`,
    )
    .join("");
  const presetKm = [0, 160, 200, 440];
  const presets = presetKm
    .map(
      (km, i) =>
        `<label class="pill"><input type="radio" name="km" value="${km}"${i === 0 ? " checked" : ""}><span>${esc(f.presets[i])}</span></label>`,
    )
    .join("");
  const field = (name: string, label: string, ph: string, type: string, ac: string, required = false) =>
    `<label class="field"><span>${esc(label)}${required ? " *" : ""}</span><input type="${type}" name="${name}" placeholder="${esc(ph)}" autocomplete="${ac}"${required ? " required" : ""}></label>`;
  const fields = [
    field("name", fl.name, fl.namePh, "text", "name", true),
    field("structure", fl.structure, fl.structurePh, "text", "organization"),
    field("email", fl.email, fl.emailPh, "email", "email", true),
    field("phone", fl.phone, fl.phonePh, "tel", "tel"),
    field("eventDate", fl.date, fl.datePh, "text", "off"),
    field("place", fl.place, fl.placePh, "text", "off"),
  ].join("");
  const zero = euro(0, lang);
  const main =
    pageHeader(
      esc(t.page.eyebrow),
      withEm(t.page.titleHtml),
      `<p>${esc(t.page.intro)}</p>`,
      `<p class="notice" data-reveal><strong>${esc(t.page.noticeStrong)}</strong>${esc(t.page.notice)}</p>`,
    ) +
    `
<section class="sec sec-tight">
<form class="wrap dv-grid" id="devis-form" novalidate>
<div class="dv-steps">
<fieldset class="dv-step" data-reveal>
<legend>${esc(f.step1)}</legend>
<div class="choices">${choices}</div>
</fieldset>
<fieldset class="dv-step" data-reveal>
<legend>${esc(f.step2)}</legend>
<label class="check"><input type="checkbox" name="express"><span>${esc(f.express)}</span><b>+${euro(EXPRESS_PRICE, lang)}</b></label>
<label class="check"><input type="checkbox" name="licence"><span>${esc(f.licence)}</span><b>+${pct(LICENCE_RATE)}</b></label>
<label class="check"><input type="checkbox" name="associatif"><span>${esc(f.associatif)}</span><b>−${pct(ASSOCIATIF_RATE)}</b></label>
<div class="opt-row">
<div><span class="opt-label">${esc(f.extraHours)}</span><span class="opt-sub">${esc(fill(f.perHour, { price: euro(HOUR_PRICE, lang) }))}</span></div>
<div class="stepper"><button type="button" data-h="-1" aria-label="${esc(f.removeHour)}">−</button><output name="hours" aria-live="polite">0</output><button type="button" data-h="1" aria-label="${esc(f.addHour)}">+</button></div>
</div>
<div class="opt-block">
<span class="opt-label">${esc(f.travel)}</span><span class="opt-sub">${esc(fill(f.travelNote, { price: euro(KM_PRICE, lang) }))}</span>
<div class="pills">${presets}<label class="pill"><input type="radio" name="km" value="other"><span>${esc(f.kmOther)}</span></label></div>
<label class="field field-km" hidden><span>${esc(f.kmUnit)}</span><input type="number" name="kmOther" min="0" max="2000" inputmode="numeric" placeholder="${esc(f.kmPlaceholder)}"></label>
</div>
</fieldset>
<fieldset class="dv-step" data-reveal>
<legend>${esc(f.step3)}</legend>
<div class="fields">${fields}
<label class="field field-wide"><span>${esc(fl.message)}</span><textarea name="message" rows="4" placeholder="${esc(fl.messagePh)}"></textarea></label>
<label class="hp" aria-hidden="true"><span>${esc(fl.website)}</span><input type="text" name="website" tabindex="-1" autocomplete="off"></label>
</div>
<button class="btn btn-ink btn-wide" type="submit"><span data-submit>${esc(f.submit)}</span> ${ARR}</button>
<p class="dv-msg" role="alert" hidden></p>
</fieldset>
</div>
<aside class="dv-sum" id="estimation" aria-label="${esc(f.summaryTitle)}">
<p class="label label-light">${esc(f.summaryTitle)}</p>
<ul class="dv-lines" data-lines><li class="dv-empty">${esc(f.pickFormula)}</li></ul>
<div class="dv-total"><span>${esc(f.total)}</span><strong data-total>${zero}</strong></div>
<p class="dv-vat">${esc(f.vatNote)}</p>
<p class="dv-disc"><strong>${esc(f.disclaimerStrong)}</strong> ${esc(f.disclaimer)}</p>
</aside>
</form>
<div class="wrap dv-done" id="devis-done" tabindex="-1" hidden>
<p class="label">${esc(f.success.label)} <span data-number></span></p>
<h2 class="h2 h2-sm">${esc(f.success.title)}</h2>
<p class="lead">${esc(f.success.before)}<strong data-done-total></strong>${esc(f.success.after)}</p>
<div class="actions"><a class="btn btn-line" href="${pathFor("portfolio", lang)}">${esc(home[lang].hero.portfolio)}</a></div>
</div>
</section>
<a class="dv-bar" href="#estimation" aria-label="${esc(f.barLabel)}"><span>${esc(f.total)}</span><strong data-total>${zero}</strong></a>`;
  return documentHtml({
    lang,
    title: t.page.metaTitle,
    description: t.page.metaDescription,
    path: page.path,
    alternates: alternates(page),
    page: "quote",
    active: "quote",
    main,
    scripts: ["/quote-calc.js"],
    data: { "quote-config": quoteConfig(lang) },
  });
}

/** Document HTML complet d'une page statique. */
export function renderStaticPage(page: StaticPage): string {
  switch (page.key) {
    case "home":
      return homePage(page);
    case "portfolio":
      return portfolioPage(page);
    case "theme":
      return themePage(page);
    case "brands":
      return brandsPage(page);
    case "about":
      return aboutPage(page);
    case "pricing":
      return pricingPage(page);
    case "quote":
      return quotePage(page);
  }
}
