import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { renderHome, HOME_FILES } from "../scripts/home/render.ts";
import { homeStrings } from "../scripts/home/strings.ts";
import { REFERENCES } from "../src/site/brands/content.ts";

const LANGS = ["fr", "en"] as const;
const SITE = "https://www.inmotionperformance.com";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

function keysDeep(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return [`${prefix}[${value.length}]`, ...value.flatMap((v, i) => keysDeep(v, `${prefix}.${i}`))];
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => [`${prefix}.${k}`, ...keysDeep(v, `${prefix}.${k}`)]);
  return [];
}

test("FR and EN home strings have the same shape and no long dash or underscore", () => {
  assert.deepEqual(keysDeep(homeStrings.en), keysDeep(homeStrings.fr));
  for (const lang of LANGS) {
    const bad = strings(homeStrings[lang]).filter((s) => /—|_|72\s?h/.test(s));
    assert.deepEqual(bad, [], lang);
  }
});

for (const lang of LANGS) {
  const html = renderHome(lang);

  test(`${lang}: the committed home file is the generator's output`, () => {
    assert.ok(existsSync(HOME_FILES[lang]), HOME_FILES[lang]);
    assert.equal(readFileSync(HOME_FILES[lang], "utf8"), html, "run: npm run home:build");
  });

  test(`${lang}: language, canonical and hreflang`, () => {
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    const canonical = lang === "fr" ? `${SITE}/` : `${SITE}/en`;
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
    assert.ok(html.includes(`<link rel="alternate" hreflang="fr" href="${SITE}/">`));
    assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${SITE}/en">`));
    assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${SITE}/">`));
  });

  test(`${lang}: no old language attributes, no Google Fonts, no unfilled placeholder`, () => {
    assert.doesNotMatch(html, /data-fr=|data-en=/);
    assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
    assert.doesNotMatch(html, /\{\{\w+\}\}/);
    assert.doesNotMatch(html, /—/);
  });

  test(`${lang}: copyright shows a single year`, () => {
    assert.ok(html.includes("© 2026 InMotion Performance"));
    assert.doesNotMatch(html, /2025-/);
  });

  test(`${lang}: hero photo has a srcset and is preloaded with high priority`, () => {
    assert.match(html, /<link rel="preload" as="image"[^>]*imagesrcset="[^"]*hero-champions-640\.jpg 640w/);
    assert.match(html, /<img[^>]*class="kenburns"[^>]*srcset="[^"]*1600w/);
    assert.match(html, /<img[^>]*class="kenburns"[^>]*fetchpriority="high"/);
  });

  test(`${lang}: same menu as the rest of the site, language switch to the other home`, () => {
    const nav = html.slice(html.indexOf('<nav class="nav"'), html.indexOf("</nav>"));
    const hrefs = [...nav.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    const expected =
      lang === "fr"
        ? ["/", "/portfolio", "/marques-et-agences", "/a-propos", "/tarifs", "/services/photo/galerie", "/devis", "/en"]
        : ["/en", "/en/portfolio", "/en/brands-and-agencies", "/en/about", "/en/pricing", "/en/client-area", "/en/quote", "/"];
    assert.deepEqual(hrefs, expected);
  });

  test(`${lang}: every reference, the portrait and the site JSON-LD`, () => {
    for (const name of REFERENCES) assert.ok(html.includes(`<span>${name}</span>`), name);
    assert.match(html, /src="\/imp-images\/lionel-jouannaud\.jpg"/);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) =>
      JSON.parse(m[1]),
    );
    const types = ld.map((n: { "@type": string | string[] }) => n["@type"]).flat();
    assert.ok(types.includes("ProfessionalService") && types.includes("Person") && types.includes("WebSite"));
  });
}
