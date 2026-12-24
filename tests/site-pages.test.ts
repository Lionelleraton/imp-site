// Pages publiques générées en HTML statique (npm run site:build).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { staticPages } from "../src/site/static-routes.ts";
import { renderStaticPage } from "../src/site/html/pages.ts";
import { home } from "../src/i18n/dict/home.ts";
import { REFERENCES } from "../src/site/brands/content.ts";

const SITE = "https://www.inmotionperformance.com";
const PAGES = staticPages();
const html = new Map(PAGES.map((p) => [p.path, renderStaticPage(p)]));
const url = (path: string) => `${SITE}${path}`;

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

test("24 pages: 7 pages and 6 themes in each language", () => {
  assert.equal(PAGES.length, 24);
  assert.equal(new Set(PAGES.map((p) => p.path)).size, 24);
});

test("the committed files are the generator's output", () => {
  for (const p of PAGES) {
    const file = new URL(`../public${p.file}`, import.meta.url);
    assert.ok(existsSync(file), `${p.file} missing: run npm run site:build`);
    assert.equal(readFileSync(file, "utf8"), html.get(p.path), `${p.file} is stale: run npm run site:build`);
  }
});

test("every page: language, canonical and hreflang pointing to the same page in both languages", () => {
  for (const p of PAGES) {
    const page = html.get(p.path)!;
    const twin = PAGES.find((q) => q.key === p.key && q.slug === p.slug && q.lang !== p.lang)!;
    const fr = p.lang === "fr" ? p : twin;
    const en = p.lang === "en" ? p : twin;
    assert.ok(page.includes(`<html lang="${p.lang}">`), p.path);
    assert.ok(page.includes(`<link rel="canonical" href="${url(p.path)}">`), p.path);
    assert.ok(page.includes(`<link rel="alternate" hreflang="fr" href="${url(fr.path)}">`), p.path);
    assert.ok(page.includes(`<link rel="alternate" hreflang="en" href="${url(en.path)}">`), p.path);
    assert.ok(page.includes(`<link rel="alternate" hreflang="x-default" href="${url(fr.path)}">`), p.path);
  }
});

test("every page has one h1, a unique title and a unique description", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const [path, page] of html) {
    assert.equal(page.match(/<h1[ >]/g)?.length, 1, `${path}: one h1`);
    const title = page.match(/<title>([^<]+)<\/title>/)?.[1] ?? "";
    const description = page.match(/<meta name="description" content="([^"]+)">/)?.[1] ?? "";
    assert.ok(title && !titles.has(title), `${path}: unique title`);
    assert.ok(description.length > 50 && !descriptions.has(description), `${path}: unique description`);
    titles.add(title);
    descriptions.add(description);
  }
});

test("no Google Fonts, no unfilled placeholder, no long dash, a single copyright year", () => {
  for (const [path, page] of html) {
    assert.doesNotMatch(page, /fonts\.googleapis\.com|fonts\.gstatic\.com/, path);
    // Les données JSON du simulateur contiennent des modèles {n} et {km} voulus.
    const visible = page.replace(/<script type="application\/json"[\s\S]*?<\/script>/g, "");
    assert.doesNotMatch(visible, /\{\w+\}|undefined|\[object Object\]/, path);
    assert.doesNotMatch(page, /—/, path);
    assert.ok(page.includes("© 2026 InMotion Performance"), path);
    assert.doesNotMatch(page, /2025-|2025–/, path);
  }
});

test("same menu on every page, with the language switch to the same page", () => {
  for (const p of PAGES) {
    const page = html.get(p.path)!;
    const nav = page.slice(page.indexOf('<nav class="nav"'), page.indexOf("</nav>"));
    const hrefs = [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(
      hrefs,
      p.lang === "fr"
        ? ["/portfolio", "/marques-et-agences", "/a-propos", "/tarifs"]
        : ["/en/portfolio", "/en/brands-and-agencies", "/en/about", "/en/pricing"],
      p.path,
    );
    assert.ok(page.includes(`href="${p.lang === "fr" ? "/devis" : "/en/quote"}"`), `${p.path}: quote button`);
    const twin = PAGES.find((q) => q.key === p.key && q.slug === p.slug && q.lang !== p.lang)!;
    assert.ok(page.includes(`<a href="${twin.path}" hreflang="${twin.lang}"`), `${p.path}: language switch`);
  }
});

test("no client area link anywhere (removed for now)", () => {
  for (const [path, page] of html) assert.doesNotMatch(page, /client-area|services\/photo\/galerie|Espace client/i, path);
});

test("home: hero photo preloaded with high priority, references, portrait, Pulsation link, site JSON-LD", () => {
  for (const lang of ["fr", "en"] as const) {
    const page = html.get(lang === "fr" ? "/" : "/en")!;
    assert.match(page, /<link rel="preload" as="image" href="\/portfolio\/biathlon-coupe-du-monde\/01\.jpg" fetchpriority="high">/);
    assert.match(page, /<img[^>]*fetchpriority="high"[^>]*src="\/portfolio\/biathlon-coupe-du-monde\/01\.jpg"/);
    for (const name of REFERENCES) assert.ok(page.includes(`<span>${name.replace(/&/g, "&amp;")}</span>`), name);
    assert.match(page, /src="\/imp-images\/lionel-jouannaud\.jpg"/);
    assert.match(page, /href="https:\/\/chamonixsport\.com\/data\/doc\/6a3535f0ca707\/PulsationsN40\.pdf#page=8"/);
    const ld = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]));
    const types = ld.map((n: { "@type": string | string[] }) => n["@type"]).flat();
    assert.ok(types.includes("ProfessionalService") && types.includes("Person") && types.includes("WebSite"), lang);
  }
});

test("home: sections in order, « À la une » first, then the portfolio, then the rest", () => {
  for (const lang of ["fr", "en"] as const) {
    const page = html.get(lang === "fr" ? "/" : "/en")!;
    const ids = ["t-case", "t-portfolio", "t-terrain", "t-brands", "t-about"];
    const at = ids.map((id) => page.indexOf(`aria-labelledby="${id}"`));
    assert.ok(at.every((i) => i > 0), `${lang}: ${at}`);
    assert.deepEqual([...at].sort((a, b) => a - b), at, lang);
  }
  assert.equal(home.fr.feature.label, "01 · À la une");
  assert.equal(home.fr.portfolio.label, "02 · Portfolio");
  assert.equal(home.en.feature.label, "01 · Featured");
  assert.equal(home.en.portfolio.label, "02 · Portfolio");
});

test("« Enregistrer le contact »: in the footer of every page, under the map on the home page, on the about page", () => {
  const vcf = (lang: string) => (lang === "fr" ? "/lionel-jouannaud.vcf" : "/lionel-jouannaud-en.vcf");
  for (const p of PAGES) {
    const page = html.get(p.path)!;
    const footer = page.slice(page.indexOf("<footer"));
    assert.ok(footer.includes(`href="${vcf(p.lang)}"`), p.path);
    assert.ok(!page.includes(`${vcf(p.lang)}" download`), `${p.path}: download breaks the iPhone contact sheet`);
  }
  for (const [path, lang, label] of [["/", "fr", "Enregistrer le contact"], ["/en", "en", "Save contact"]] as const) {
    const page = html.get(path)!;
    const about = page.slice(page.indexOf('aria-labelledby="t-about"'));
    const section = about.slice(0, about.indexOf("</section>"));
    const map = section.indexOf('class="about-map"');
    const btn = section.indexOf(`href="${vcf(lang)}"`);
    assert.ok(map > 0 && btn > map, `${path}: button under the map`);
    assert.ok(section.includes(label), path);
  }
  for (const [path, lang] of [["/a-propos", "fr"], ["/en/about", "en"]] as const) {
    const page = html.get(path)!;
    const top = page.slice(page.indexOf('class="ph-about"'));
    assert.ok(top.slice(0, top.indexOf("</section>")).includes(`href="${vcf(lang)}"`), path);
  }
});

test("home on phone: every theme has its own row of three photos, loaded only when needed", () => {
  for (const lang of ["fr", "en"] as const) {
    const page = html.get(lang === "fr" ? "/" : "/en")!;
    const strips = [...page.matchAll(/<span class="pf-strip" aria-hidden="true">([\s\S]*?)<\/span><\/a>/g)].map((m) => m[1]);
    assert.equal(strips.length, 6, lang);
    for (const strip of strips) {
      const imgs = strip.match(/<img [^>]*>/g) ?? [];
      assert.equal(imgs.length, 3, strip);
      for (const tag of imgs) assert.match(tag, /loading="lazy"[^>]*src="\/portfolio\/[^"]+" alt="" width="\d+" height="\d+"/, tag);
    }
  }
});

test("home, « Je monte avec vous »: the photo recentred on the skier, 9:16, framed on him on computer too", () => {
  const file = new URL("../public/imp-images/ski-de-randonnee.jpg", import.meta.url);
  assert.ok(existsSync(file), "public/imp-images/ski-de-randonnee.jpg missing");
  for (const lang of ["fr", "en"] as const) {
    const page = html.get(lang === "fr" ? "/" : "/en")!;
    const fig = page.match(/<figure class="terrain-img"[^>]*>(<img [^>]*>)<\/figure>/)![1];
    assert.match(fig, /style="object-position:50% 73%"/);
    assert.match(fig, /src="\/imp-images\/ski-de-randonnee\.jpg"[^>]*width="1125" height="2000"/);
  }
});

test("home: Lionel Jouannaud named in the page title and in the first sentence, Person data complete", () => {
  for (const lang of ["fr", "en"] as const) {
    const page = html.get(lang === "fr" ? "/" : "/en")!;
    const title = page.match(/<title>([^<]*)<\/title>/)![1];
    assert.match(title, lang === "fr" ? /^Lionel Jouannaud, photographe sport et outdoor à Chamonix/ : /^Lionel Jouannaud, sports and outdoor photographer in Chamonix/);
    assert.match(home[lang].hero.side, /Lionel Jouannaud/);
    const ld = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]));
    const person = ld.find((n: { "@type": string }) => n["@type"] === "Person");
    assert.equal(person.url, `${SITE}${lang === "fr" ? "/a-propos" : "/en/about"}`);
    assert.match(person.description, /Chamonix/);
    assert.ok(Array.isArray(person.knowsAbout) && person.knowsAbout.length >= 4, lang);
  }
});

test("home: the chosen titles and the field disciplines", () => {
  assert.equal(home.fr.hero.line1, "Au plus près");
  assert.equal(home.fr.field.titleHtml, "Je monte <em>avec vous</em>");
  assert.deepEqual(home.fr.field.items, ["Trail", "Randonnée", "Ski de fond", "Ski de randonnée", "Escalade", "Itinérance"]);
});

test("visible copy has no long dash, no underscore and no fixed delivery delay", () => {
  for (const lang of ["fr", "en"] as const) {
    const bad = strings(home[lang]).filter((s) => /—|_|72\s?h/.test(s));
    assert.deepEqual(bad, [], lang);
  }
});

test("quote page: estimate notice, honeypot, and the simulator script with its prices", () => {
  for (const path of ["/devis", "/en/quote"]) {
    const page = html.get(path)!;
    assert.match(page, /class="notice"/);
    assert.match(page, /name="website" tabindex="-1"/);
    assert.match(page, /<script src="\/quote-calc\.js" defer><\/script>\s*<script src="\/site\.js" defer><\/script>/);
    const cfg = JSON.parse(page.match(/<script type="application\/json" id="quote-config">([\s\S]*?)<\/script>/)![1]);
    assert.equal(cfg.formules.journee.price, 750);
  }
});

test("theme pages list every photo of the theme with a size, for the lightbox", () => {
  const page = html.get("/portfolio/biathlon-coupe-du-monde")!;
  assert.equal(page.match(/class="gal-item"/g)?.length, 48);
  assert.doesNotMatch(page, /<img(?![^>]*width=)[^>]*>/);
});

// Les photos choisies à la main sont repérées par leur numéro dans le thème :
// retirer une photo décale les numéros. On vérifie qu'elles montrent toujours
// la même photo d'origine (celle que décrit leur texte alternatif).
import photosBySlug from "../src/data/portfolio-photos.json" with { type: "json" };

test("home: the hand-picked offer photos still show the same original photos", () => {
  const manifest = photosBySlug as Record<string, Record<string, { file: string; src: string }[]>>;
  const srcOf = (theme: string, file: string) => {
    const found = Object.values(manifest[theme]).flat().find((p) => p.file === file);
    assert.ok(found, `${theme}: ${file}`);
    return found.src;
  };
  const picks: [string, string, string, string][] = [
    ["Portrait d'une athlète en veste Rossignol", "Portrait of an athlete in a Rossignol jacket", "marques", "DSC06312.jpg"],
    ["Nordic Monster Test, ambiance de l'événement", "Nordic Monster Test, the event atmosphere", "marques", "Sans titre-1.png"],
  ];
  for (const [fr, en, theme, file] of picks) {
    const src = srcOf(theme, file);
    assert.ok(html.get("/")!.includes(`src="${src}" alt="${fr}"`), `FR ${fr} → ${src}`);
    assert.ok(html.get("/en")!.includes(`src="${src}" alt="${en}"`), `EN ${en} → ${src}`);
  }
});
