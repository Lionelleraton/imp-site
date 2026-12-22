import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { REFERENCES, brandCases, brandsFaq } from "../src/site/brands/content.ts";
import { brands } from "../src/i18n/dict/brands.ts";
import { about } from "../src/i18n/dict/about.ts";
import { faqJsonLd } from "../src/site/seo.ts";
import { getTheme } from "../src/data/portfolio-themes.ts";
import { pathFor } from "../src/i18n/routes.ts";

const LANGS = ["fr", "en"] as const;

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

test("the reference row lists the brands Lionel named, in order", () => {
  assert.deepEqual(REFERENCES, [
    "Rossignol",
    "Mynéral",
    "Shokz",
    "Püls Agency",
    "Moov 360",
    "British Biathlon",
    "Comité Mont-Blanc",
    "Syncrom",
    "Nordic Monster Test",
    "Ravanel & Co",
  ]);
});

test("about: Ravanel & Co comes with the Nordic Monster Test, and no claim of working mostly in the mountains", () => {
  const fr = about.fr.paragraphs.join(" ");
  const en = about.en.paragraphs.join(" ");
  assert.match(fr, /Nordic Monster Test avec Ravanel & Co/);
  assert.match(en, /Nordic Monster Test with Ravanel & Co/);
  assert.doesNotMatch(fr, /surtout en montagne/);
  assert.doesNotMatch(en, /mostly in the mountains|Most of my work happens in the mountains/i);
  assert.match(fr, /Je travaille là où l'on me demande/);
  assert.match(en, /I work wherever I am needed/);
});

for (const lang of LANGS) {
  test(`${lang}: the FAQ has the 7 planned questions and valid FAQPage markup`, () => {
    const faq = brandsFaq(lang);
    assert.equal(faq.length, 7);
    const ld = faqJsonLd(faq) as { "@type": string; mainEntity: { acceptedAnswer: { text: string } }[] };
    assert.equal(ld["@type"], "FAQPage");
    assert.equal(ld.mainEntity.length, 7);
    for (const q of ld.mainEntity) assert.ok(q.acceptedAnswer.text.length > 20);
    assert.ok(!faq.some((f) => /\{\w+\}/.test(f.a)), "unfilled placeholder");
  });

  test(`${lang}: the four case studies link to an existing portfolio series`, () => {
    const marques = getTheme("marques");
    assert.ok(marques);
    const seriesKeys = marques.series.map((s) => s.key);
    const cases = brandCases(lang);
    assert.deepEqual(cases.map((c) => c.brand), ["Mynéral", "Rossignol", "Syncrom", "Nordic Monster Test"]);
    for (const c of cases) {
      assert.ok(seriesKeys.includes(c.series), c.series);
      assert.equal(c.href, `${pathFor("theme", lang, { slug: "marques" })}#${c.series}`);
    }
  });

  test(`${lang}: no fixed delivery delay anywhere on the two pages`, () => {
    const all = [...strings(brands[lang]), ...strings(about[lang]), ...brandsFaq(lang).flatMap((f) => [f.q, f.a])];
    const bad = all.filter((s) =>
      /(livr|deliver)[^.]*\b\d+\s?(h|heures?|hours?|jours?|days?|semaines?|weeks?)\b/i.test(s),
    );
    assert.deepEqual(bad, []);
  });

  test(`${lang}: the about page says 2025 and both languages`, () => {
    const text = strings(about[lang]).join(" ");
    assert.match(text, /2025/);
    assert.match(text, lang === "fr" ? /français et anglais/ : /French and English/);
  });
}

test("the portrait is published for the about page and the structured data", () => {
  assert.ok(existsSync("public/imp-images/lionel-jouannaud.jpg"));
});
