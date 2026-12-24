import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  PORTFOLIO_THEMES,
  LEGACY_HASH_TO_THEME,
  getTheme,
  getNextTheme,
} from "../src/data/portfolio-themes.ts";

const SLUGS = [
  "biathlon-coupe-du-monde",
  "biathlon-training-camp",
  "trail-running",
  "marques",
  "evenementiel",
  "montagne-faune",
];

test("has six themes in order", () => {
  assert.deepEqual(
    PORTFOLIO_THEMES.map((t) => t.slug),
    SLUGS,
  );
});

test("the second theme is the biathlon training camp", () => {
  const theme = PORTFOLIO_THEMES[1];
  assert.equal(theme.title, "Biathlon · Training camp");
  assert.ok(theme.photos.every((p) => p.src.startsWith("/portfolio/biathlon-training-camp/")));
  assert.ok(theme.photos.every((p) => p.alt.startsWith("Biathlon · Training camp, photo ")));
});

test("photo counts match the spec", () => {
  const counts = PORTFOLIO_THEMES.map((t) => t.photos.length);
  assert.deepEqual(counts, [48, 20, 18, 41, 18, 22]);
  assert.equal(
    counts.reduce((a, b) => a + b, 0),
    167,
  );
});

test("marques series order and counts", () => {
  const marques = getTheme("marques");
  assert.ok(marques);
  assert.deepEqual(
    marques.series.map((s) => s.key),
    ["myneral", "rossignol", "syncrom", "nordic-monster-test"],
  );
  assert.deepEqual(
    marques.series.map((s) => s.photos.length),
    [15, 16, 6, 4],
  );
  assert.deepEqual(
    marques.series.map((s) => s.title),
    ["Mynéral", "Rossignol", "Syncrom", "Nordic Monster Test"],
  );
});

test("événementiel: the Retour des champions, then the brand event", () => {
  const fr = getTheme("evenementiel");
  assert.ok(fr);
  assert.deepEqual(
    fr.series.map((s) => s.key),
    ["retour-des-champions", "evenement-de-marque"],
  );
  assert.deepEqual(
    fr.series.map((s) => s.photos.length),
    [7, 11],
  );
  assert.deepEqual(
    fr.series.map((s) => s.title),
    ["Retour des champions", "Événement de marque"],
  );
  assert.equal(fr.series[0].photos[0].alt, "Retour des champions, photo 1");
  assert.equal(fr.series[1].photos[10].alt, "Événement de marque, photo 11");
  assert.match(fr.description, /événement de marque/);

  const en = getTheme("events", "en");
  assert.ok(en);
  assert.deepEqual(
    en.series.map((s) => s.title),
    ["Return of the champions", "Brand event"],
  );
  assert.equal(en.series[1].photos[0].alt, "Brand event, photo 1");
  assert.match(en.description, /brand event/);
});

test("every photo file exists", () => {
  for (const theme of PORTFOLIO_THEMES) {
    for (const photo of [...theme.photos, theme.cover, ...theme.slides]) {
      assert.ok(existsSync("public" + photo.src), `${theme.slug}: ${photo.src}`);
    }
    assert.equal(theme.slides.length, 4, theme.slug);
    assert.equal(theme.cover.src, theme.photos[0].src, theme.slug);
  }
});

test("no forbidden characters in visible copy", () => {
  for (const theme of PORTFOLIO_THEMES) {
    const texts = [
      theme.title,
      theme.description,
      theme.seoTitle,
      theme.seoDescription,
      ...theme.series.map((s) => s.title ?? ""),
      ...theme.photos.map((p) => p.alt),
    ];
    for (const text of texts) {
      assert.ok(!text.includes("—"), `tiret long : ${text}`);
      assert.ok(!text.includes("_"), `underscore : ${text}`);
    }
  }
});

test("getNextTheme loops", () => {
  assert.equal(getNextTheme("biathlon-coupe-du-monde").slug, "biathlon-training-camp");
  assert.equal(getNextTheme("montagne-faune").slug, "biathlon-coupe-du-monde");
});

test("legacy hashes map to existing themes", () => {
  assert.deepEqual(Object.keys(LEGACY_HASH_TO_THEME).sort(), [
    "evenement",
    "faune",
    "marque",
    "nuit",
    "paysage",
    "ski",
    "trail",
    "voyage",
  ]);
  for (const slug of Object.values(LEGACY_HASH_TO_THEME)) {
    assert.ok(getTheme(slug), slug);
  }
  assert.equal(LEGACY_HASH_TO_THEME.marque, "marques");
  assert.equal(LEGACY_HASH_TO_THEME.trail, "trail-running");
});

// ── Version anglaise ──
import { getPortfolioThemes } from "../src/data/portfolio-themes.ts";

const EN_SLUGS = [
  "biathlon-world-cup",
  "biathlon-training-camp",
  "trail-running",
  "brands",
  "events",
  "mountain-wildlife",
];

test("English themes have English slugs, in the same order", () => {
  assert.deepEqual(getPortfolioThemes("en").map((t) => t.slug), EN_SLUGS);
  assert.deepEqual(
    getPortfolioThemes("en").map((t) => t.key),
    PORTFOLIO_THEMES.map((t) => t.slug),
  );
});

test("English themes show exactly the same photos as French ones", () => {
  const en = getPortfolioThemes("en");
  PORTFOLIO_THEMES.forEach((fr, i) => {
    assert.deepEqual(en[i].photos.map((p) => p.src), fr.photos.map((p) => p.src));
  });
});

test("English copy is in English", () => {
  const en = getPortfolioThemes("en");
  assert.deepEqual(en.map((t) => t.title), [
    "Biathlon · World Cup",
    "Biathlon · Training camp",
    "Trail & Running",
    "Brands",
    "Events",
    "Mountain & Wildlife",
  ]);
  for (const t of en) {
    assert.match(t.seoTitle, /photographer \| InMotion Performance$/);
    assert.doesNotMatch(`${t.description} ${t.seoDescription}`, /\b(et|les|des|du|photographe)\b/i);
    for (const p of t.photos) assert.doesNotMatch(p.alt, /^Shooting /);
  }
});

test("English lookups use English slugs", () => {
  assert.equal(getTheme("brands", "en")?.key, "marques");
  assert.equal(getTheme("marques", "en"), undefined);
  assert.equal(getNextTheme("brands", "en").slug, "events");
  assert.equal(getTheme("marques")?.slug, "marques");
});
