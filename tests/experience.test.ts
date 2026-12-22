import { test } from "node:test";
import assert from "node:assert/strict";
import { about } from "../src/i18n/dict/about.ts";
import { brands } from "../src/i18n/dict/brands.ts";
import { home } from "../src/i18n/dict/home.ts";
import { buildLlmsTxt } from "../src/site/llms.ts";
import { getPortfolioThemes } from "../src/data/portfolio-themes.ts";
import { REFERENCES } from "../src/site/brands/content.ts";
import { siteJsonLd } from "../src/site/seo.ts";

// Faits donnés par Lionel le 21/12/2026. Ils doivent être écrits en toutes
// lettres pour que Google et les assistants IA puissent les confirmer.

const aboutText = (lang: "fr" | "en") => about[lang].paragraphs.join(" ");

test("the 2026 World Cup for the Great Britain team is stated on About, the home, llms.txt and the site data", () => {
  assert.match(aboutText("fr"), /accrédité de l'équipe de Grande-Bretagne \(British Biathlon\) à la Coupe du monde de biathlon du Grand-Bornand/);
  assert.match(aboutText("en"), /accredited photographer for the Great Britain team \(British Biathlon\) at the Biathlon World Cup in Le Grand-Bornand/);
  assert.match(`${home.fr.proof.worldCupK} ${home.fr.proof.worldCupV}`, /Coupe du monde 2026.*équipe de Grande-Bretagne au Grand-Bornand/);
  assert.match(`${home.en.proof.worldCupK} ${home.en.proof.worldCupV}`, /World Cup 2026.*Great Britain team in Le Grand-Bornand/);
  const llms = buildLlmsTxt();
  assert.match(llms, /Great Britain team/);
  assert.match(llms, /équipe de Grande-Bretagne/);
  assert.match(JSON.stringify(siteJsonLd("fr")), /Coupe du monde de biathlon du Grand-Bornand 2026/);
  assert.match(JSON.stringify(siteJsonLd("en")), /2026 Biathlon World Cup in Le Grand-Bornand/);
});

test("Comité Mont-Blanc camps, the 2026 return of the champions and Pulsation are stated", () => {
  for (const text of [aboutText("fr"), aboutText("en"), buildLlmsTxt()]) {
    assert.match(text, /Comité Mont-Blanc/);
    assert.match(text, /Pulsation/);
  }
  assert.match(aboutText("fr"), /Retour des champions/);
  assert.match(aboutText("en"), /Return of the Champions/);
});

test("he has photographed sport since 2022", () => {
  assert.match(aboutText("fr"), /depuis 2022/);
  assert.match(aboutText("en"), /since 2022/);
});

test("no UTMB claim anywhere (Lionel has not covered it)", () => {
  for (const lang of ["fr", "en"] as const) {
    for (const t of getPortfolioThemes(lang)) assert.doesNotMatch(t.description, /UTMB/);
  }
  assert.doesNotMatch(buildLlmsTxt(), /UTMB/);
});

test("every reference has Lionel's one-line description, in both languages, and llms.txt lists them", () => {
  for (const lang of ["fr", "en"] as const) {
    assert.deepEqual(Object.keys(brands[lang].references.lines).sort(), [...REFERENCES].sort());
  }
  assert.match(brands.fr.references.lines["Mynéral"], /casquettes/);
  assert.match(brands.en.references.lines["Rossignol"], /social runs/i);
  assert.match(buildLlmsTxt(), /- Nordic Monster Test: event shoot/i);
});
