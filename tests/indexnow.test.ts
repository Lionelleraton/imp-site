// IndexNow : Bing (source principale de ChatGPT pour le web) est prévenu des pages du site.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { INDEXNOW_KEY, indexNowPayload } from "../src/site/indexnow.ts";
import { buildSitemap } from "../src/site/sitemap-entries.ts";

test("the IndexNow key is published at the root of the site, with the key as its only content", () => {
  assert.match(INDEXNOW_KEY, /^[a-f0-9]{32}$/);
  const file = new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url);
  assert.ok(existsSync(file), `public/${INDEXNOW_KEY}.txt missing`);
  assert.equal(readFileSync(file, "utf8"), INDEXNOW_KEY);
});

test("the IndexNow message lists every page of the sitemap, on the public domain", () => {
  const payload = indexNowPayload();
  assert.equal(payload.host, "www.inmotionperformance.com");
  assert.equal(payload.key, INDEXNOW_KEY);
  assert.equal(payload.keyLocation, `https://www.inmotionperformance.com/${INDEXNOW_KEY}.txt`);
  assert.deepEqual(payload.urlList, buildSitemap().map((e) => e.url));
  for (const url of payload.urlList) assert.match(url, /^https:\/\/www\.inmotionperformance\.com\//);
});
