import { test } from "node:test";
import assert from "node:assert/strict";
import {
  THEME_SLUGS,
  alternatesFor,
  langFromPath,
  pathFor,
  switchLangPath,
} from "../src/i18n/routes.ts";

test("every page with two languages round-trips through the language switch", () => {
  const pairs: [string, string][] = [
    ["/", "/en"],
    ["/portfolio", "/en/portfolio"],
    ["/marques-et-agences", "/en/brands-and-agencies"],
    ["/a-propos", "/en/about"],
    ["/tarifs", "/en/pricing"],
    ["/devis", "/en/quote"],
    ["/services/photo/galerie", "/en/client-area"],
  ];
  for (const [fr, en] of pairs) {
    assert.equal(switchLangPath(fr, "en"), en, `${fr} -> en`);
    assert.equal(switchLangPath(en, "fr"), fr, `${en} -> fr`);
  }
});

test("theme pages switch to the translated slug and back", () => {
  assert.equal(Object.keys(THEME_SLUGS).length, 6);
  assert.equal(switchLangPath("/portfolio/marques", "en"), "/en/portfolio/brands");
  assert.equal(switchLangPath("/en/portfolio/brands", "fr"), "/portfolio/marques");
  for (const [fr, en] of Object.entries(THEME_SLUGS)) {
    assert.equal(switchLangPath(`/portfolio/${fr}`, "en"), `/en/portfolio/${en}`);
    assert.equal(switchLangPath(`/en/portfolio/${en}`, "fr"), `/portfolio/${fr}`);
  }
});

test("a client gallery keeps its code when switching language", () => {
  assert.equal(switchLangPath("/services/photo/galerie/ABC-1", "en"), "/en/client-area/ABC-1");
  assert.equal(switchLangPath("/en/client-area/ABC-1", "fr"), "/services/photo/galerie/ABC-1");
});

test("pages without an equivalent lead to the home page of the other language", () => {
  assert.equal(switchLangPath("/cgu", "en"), "/en");
  assert.equal(switchLangPath("/mentions-legales", "en"), "/en");
  assert.equal(switchLangPath("/services/photo/galerie/admin", "en"), "/en");
  assert.equal(switchLangPath("/nimporte-quoi", "en"), "/en");
  assert.equal(switchLangPath("/en/whatever", "fr"), "/");
  assert.equal(switchLangPath("/en/portfolio/unknown", "fr"), "/");
});

test("switching to the current language keeps the page", () => {
  assert.equal(switchLangPath("/tarifs", "fr"), "/tarifs");
  assert.equal(switchLangPath("/en/pricing", "en"), "/en/pricing");
});

test("trailing slashes do not break the switch", () => {
  assert.equal(switchLangPath("/tarifs/", "en"), "/en/pricing");
  assert.equal(switchLangPath("/en/", "fr"), "/");
});

test("language is read from the path", () => {
  assert.equal(langFromPath("/"), "fr");
  assert.equal(langFromPath("/tarifs"), "fr");
  assert.equal(langFromPath("/en"), "en");
  assert.equal(langFromPath("/en/pricing"), "en");
  assert.equal(langFromPath("/entreprise"), "fr");
});

test("pathFor builds localized paths, legal pages stay French", () => {
  assert.equal(pathFor("theme", "en", { slug: "evenementiel" }), "/en/portfolio/events");
  assert.equal(pathFor("theme", "fr", { slug: "evenementiel" }), "/portfolio/evenementiel");
  assert.equal(pathFor("clientGallery", "en", { code: "A B" }), "/en/client-area/A%20B");
  assert.equal(pathFor("terms", "en"), "/cgu");
});

test("alternates link both languages with French as default", () => {
  assert.deepEqual(alternatesFor("pricing", "en"), {
    canonical: "/en/pricing",
    languages: { fr: "/tarifs", en: "/en/pricing", "x-default": "/tarifs" },
  });
  assert.deepEqual(alternatesFor("theme", "fr", { slug: "marques" }), {
    canonical: "/portfolio/marques",
    languages: {
      fr: "/portfolio/marques",
      en: "/en/portfolio/brands",
      "x-default": "/portfolio/marques",
    },
  });
  assert.deepEqual(alternatesFor("privacy", "fr"), {
    canonical: "/confidentialite",
    languages: { fr: "/confidentialite", "x-default": "/confidentialite" },
  });
});
