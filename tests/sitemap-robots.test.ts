import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSitemap } from "../src/site/sitemap-entries.ts";
import robots from "../src/app/robots.ts";
import { buildLlmsTxt } from "../src/site/llms.ts";
import { getPortfolioThemes } from "../src/data/portfolio-themes.ts";
import { CONTACT } from "../src/site/contact.ts";

const SITE = "https://www.inmotionperformance.com";
const entries = buildSitemap();
const byUrl = new Map(entries.map((e) => [e.url, e]));

test("every page that exists in both languages is listed twice, with fr, en and x-default alternates", () => {
  const pairs: [string, string][] = [
    ["/", "/en"],
    ["/portfolio", "/en/portfolio"],
    ["/marques-et-agences", "/en/brands-and-agencies"],
    ["/a-propos", "/en/about"],
    ["/tarifs", "/en/pricing"],
    ["/devis", "/en/quote"],
    ["/portfolio/marques", "/en/portfolio/brands"],
    ["/portfolio/biathlon-coupe-du-monde", "/en/portfolio/biathlon-world-cup"],
  ];
  for (const [fr, en] of pairs) {
    for (const path of [fr, en]) {
      const entry = byUrl.get(`${SITE}${path}`);
      assert.ok(entry, `missing ${path}`);
      assert.deepEqual(entry.alternates?.languages, {
        fr: `${SITE}${fr}`,
        en: `${SITE}${en}`,
        "x-default": `${SITE}${fr}`,
      });
    }
  }
});

test("no private, redirected or duplicate address in the sitemap", () => {
  const urls = entries.map((e) => e.url);
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    assert.doesNotMatch(url, /\/services\/photo|client-area|\/galleries|home\.html|\/api\//, url);
  }
  assert.ok(byUrl.get(`${SITE}/mentions-legales`));
});

test("every theme page declares all of its photos as images", () => {
  for (const lang of ["fr", "en"] as const) {
    for (const theme of getPortfolioThemes(lang)) {
      const prefix = lang === "en" ? "/en/portfolio/" : "/portfolio/";
      const entry = byUrl.get(`${SITE}${prefix}${theme.slug}`);
      assert.ok(entry, theme.slug);
      const photos = theme.series.flatMap((s) => s.photos).map((p) => `${SITE}${p.src}`);
      assert.deepEqual(entry.images, photos);
    }
  }
});

test("robots.txt welcomes search and AI crawlers and keeps the client areas private", () => {
  const r = robots();
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
  const agents = rules.flatMap((rule) => (Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent]));
  for (const bot of ["*", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "ClaudeBot", "Google-Extended", "Bingbot"]) {
    assert.ok(agents.includes(bot), bot);
  }
  for (const rule of rules) {
    assert.equal(rule.allow, "/");
    for (const path of ["/services/photo/galerie/", "/en/client-area/", "/galleries/"]) {
      assert.ok((rule.disallow as string[]).includes(path), `${rule.userAgent} ${path}`);
    }
  }
  assert.equal(r.sitemap, `${SITE}/sitemap.xml`);
});

test("llms.txt presents the business in both languages with the contact and key pages", () => {
  const txt = buildLlmsTxt();
  assert.match(txt, /^# InMotion Performance\n/);
  assert.ok(txt.includes(CONTACT.email));
  assert.match(txt, /français/i);
  assert.match(txt, /English/);
  for (const path of ["/portfolio", "/en/portfolio", "/marques-et-agences", "/en/brands-and-agencies", "/tarifs", "/en/pricing", "/devis", "/en/quote", "/a-propos", "/en/about"]) {
    assert.ok(txt.includes(`(${SITE}${path})`), path);
  }
  assert.doesNotMatch(txt, /—|72\s?h/);
});

test("the hidden quotes and invoices tool is listed nowhere", () => {
  assert.ok(!entries.some((e) => e.url.includes("facturation")), "not in the sitemap");
  // robots.txt est public : y citer l'adresse la révélerait.
  assert.doesNotMatch(JSON.stringify(robots()), /imp-facturation/);
  assert.doesNotMatch(buildLlmsTxt(), /facturation/);
});
