import { test } from "node:test";
import assert from "node:assert/strict";
import { galleryRedirectPath } from "../src/site/galerie/redirect.ts";
import { gallery } from "../src/i18n/dict/gallery.ts";
import robots from "../src/app/robots.ts";

test("after a valid code, French visitors go to the French gallery", () => {
  assert.equal(galleryRedirectPath("RAE-17", "fr"), "/services/photo/galerie/RAE-17");
});

test("after a valid code, English visitors go to the English client area", () => {
  assert.equal(galleryRedirectPath("RAE-17", "en"), "/en/client-area/RAE-17");
  assert.equal(galleryRedirectPath("Été 2026", "en"), "/en/client-area/%C3%89t%C3%A9%202026");
});

test("every access error has its own English wording", () => {
  const fr = gallery.fr.api;
  const en = gallery.en.api;
  assert.deepEqual(Object.keys(en), Object.keys(fr));
  for (const key of Object.keys(fr) as (keyof typeof fr)[]) {
    assert.notEqual(en[key], fr[key], key);
  }
});

test("byte sizes use the units of each language", () => {
  assert.deepEqual(gallery.fr.viewer.units, ["o", "Ko", "Mo", "Go", "To"]);
  assert.deepEqual(gallery.en.viewer.units, ["B", "KB", "MB", "GB", "TB"]);
});

test("search engines stay out of both client areas", () => {
  const rules = robots().rules;
  const list = (Array.isArray(rules) ? rules : [rules]).flatMap((r) =>
    Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : [],
  );
  assert.ok(list.includes("/services/photo/galerie/"), list.join(", "));
  assert.ok(list.includes("/en/client-area/"), list.join(", "));
});
