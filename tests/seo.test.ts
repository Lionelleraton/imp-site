import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTACT } from "../src/site/contact.ts";
import { faqJsonLd, siteJsonLd } from "../src/site/seo.ts";
import { FORMULES, localizedFormules } from "../src/lib/devis-pricing.ts";

test("one single contact email", () => {
  assert.equal(CONTACT.email, "lioneljouannaud@gmail.com");
  assert.equal(CONTACT.foundingYear, 2025);
});

for (const lang of ["fr", "en"] as const) {
  test(`structured data (${lang}) is consistent and complete`, () => {
    const json = JSON.stringify(siteJsonLd(lang));
    assert.ok(json.includes("lioneljouannaud@gmail.com"));
    assert.ok(!json.includes("icloud"));
    const business = siteJsonLd(lang).find((n) =>
      JSON.stringify(n["@type"]).includes("ProfessionalService"),
    ) as { makesOffer: { price: string }[]; knowsLanguage: string[] };
    assert.deepEqual(
      business.makesOffer.map((o) => Number(o.price)),
      FORMULES.map((f) => f.price),
    );
    assert.deepEqual(business.knowsLanguage, ["fr", "en"]);
    const person = siteJsonLd(lang).find((n) => n["@type"] === "Person") as {
      knowsLanguage: string[];
      name: string;
    };
    assert.equal(person.name, "Lionel Jouannaud");
    assert.deepEqual(person.knowsLanguage, ["fr", "en"]);
    assert.ok(!json.includes("—"));
  });
}

test("English offers use English names", () => {
  const en = localizedFormules("en");
  assert.equal(en.length, FORMULES.length);
  assert.deepEqual(en.map((f) => f.price), FORMULES.map((f) => f.price));
  assert.ok(en.every((f) => !/[éèàç]|Séance|Journée|Soirée/.test(f.name)), "names look French");
});

test("FAQ structured data lists every question", () => {
  const faq = faqJsonLd([
    { q: "Q1 ?", a: "A1." },
    { q: "Q2 ?", a: "A2." },
  ]) as { "@type": string; mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
  assert.equal(faq["@type"], "FAQPage");
  assert.equal(faq.mainEntity.length, 2);
  assert.equal(faq.mainEntity[1].acceptedAnswer.text, "A2.");
});
