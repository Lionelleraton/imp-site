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
  assert.deepEqual(counts, [48, 20, 18, 42, 7, 22]);
  assert.equal(
    counts.reduce((a, b) => a + b, 0),
    157,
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
    [15, 16, 7, 4],
  );
  assert.deepEqual(
    marques.series.map((s) => s.title),
    ["Mynéral", "Rossignol", "Syncrom", "Nordic Monster Test"],
  );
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
