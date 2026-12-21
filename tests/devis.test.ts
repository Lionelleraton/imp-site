import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FORMULES,
  computeQuote,
  formatEuro,
  type DevisSelection,
} from "../src/lib/devis-pricing.ts";
import { buildDevisPdf } from "../src/lib/devis-pdf.ts";
import { pricingCards, pricingOptions } from "../src/site/pricing/cards.ts";

const FULL: DevisSelection = {
  formuleId: "journee",
  express: true,
  licence: true,
  associatif: true,
  extraHours: 2,
  kmAllerRetour: 200,
};

test("the English quote has the same total as the French one", () => {
  const fr = computeQuote(FULL, "fr");
  const en = computeQuote(FULL, "en");
  assert.equal(en.total, fr.total);
  assert.equal(en.lines.length, fr.lines.length);
  assert.deepEqual(en.lines.map((l) => l.amount), fr.lines.map((l) => l.amount));
});

test("the English quote has English labels", () => {
  const labels = computeQuote(FULL, "en").lines.map((l) => l.label);
  assert.deepEqual(labels, [
    "Full day · up to 8 h",
    "Non-profit rate (−15%)",
    "Extra hours × 2",
    "Express delivery (20 photos the same evening)",
    "Advertising / print licence (+30%)",
    "Travel, return trip from Chamonix (200 km)",
  ]);
});

test("French stays the default", () => {
  assert.deepEqual(computeQuote(FULL), computeQuote(FULL, "fr"));
  assert.equal(computeQuote(FULL).lines[0].label, "Journée · jusqu'à 8 h");
  assert.equal(formatEuro(750), formatEuro(750, "fr"));
});

test("euro amounts follow the language", () => {
  assert.match(formatEuro(750, "fr"), /^750\s€$/);
  assert.equal(formatEuro(750, "en"), "€750");
  assert.equal(formatEuro(12.5, "en"), "€12.50");
});

for (const lang of ["fr", "en"] as const) {
  test(`the PDF is built in ${lang}`, async () => {
    const pdf = await buildDevisPdf({
      lang,
      number: "INM-20261221-1234",
      createdAt: "2026-12-21T10:00:00.000Z",
      name: "Alex Martin",
      email: "alex@example.com",
      phone: "+44 20 7946 0000",
      structure: "Brand Ltd",
      eventDate: "14 February 2027",
      place: "Chamonix",
      selection: FULL,
    });
    assert.ok(pdf.byteLength > 2000);
    assert.equal(Buffer.from(pdf.slice(0, 5)).toString(), "%PDF-");
  });
}

for (const lang of ["fr", "en"] as const) {
  test(`pricing cards in ${lang} read their prices from FORMULES`, () => {
    const cards = pricingCards(lang);
    assert.deepEqual(cards.map((c) => c.id), FORMULES.map((f) => f.id));
    assert.deepEqual(cards.map((c) => c.price), FORMULES.map((f) => formatEuro(f.price, lang)));
  });

  test(`pricing options in ${lang} read their prices from the pricing constants`, () => {
    const options = pricingOptions(lang);
    assert.equal(options.length, 5);
    assert.equal(options[0].price, formatEuro(100, lang));
  });
}

test("English pricing cards are in English", () => {
  const cards = pricingCards("en");
  assert.equal(cards[0].name, "Short session");
  assert.equal(cards[0].tag, "2 h on location");
  assert.equal(cards[4].note, "3 h version: €540");
  assert.equal(pricingCards("fr")[4].note, `Version 3 h : ${formatEuro(540, "fr")} TTC`);
});
