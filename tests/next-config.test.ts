import { test } from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config.ts";

test("every redirect is permanent (the old pages are gone for good)", async () => {
  const redirects = await nextConfig.redirects!();
  assert.ok(redirects.length > 0);
  for (const r of redirects) {
    assert.equal("permanent" in r && r.permanent, true, `${r.source} must be permanent`);
  }
});

test("the old photo service page now points to the brands page", async () => {
  const redirects = await nextConfig.redirects!();
  const r = redirects.find((x) => x.source === "/services/photo");
  assert.ok(r, "missing /services/photo redirect");
  assert.equal(r.destination, "/marques-et-agences");
});

test("two root layouts need the global not-found page", () => {
  assert.equal(nextConfig.experimental?.globalNotFound, true);
});

test("every public page is served from a generated file that exists", async () => {
  const { existsSync } = await import("node:fs");
  const rewrites = await nextConfig.rewrites!();
  const before = Array.isArray(rewrites) ? rewrites : (rewrites.beforeFiles ?? []);
  const sources = before.map((r) => r.source);
  for (const path of ["/", "/en", "/portfolio", "/en/portfolio/biathlon-world-cup", "/marques-et-agences", "/en/quote"]) {
    assert.ok(sources.includes(path), `missing rewrite for ${path}`);
  }
  for (const r of before) {
    assert.ok(existsSync(new URL(`../public${r.destination}`, import.meta.url)), `${r.destination} is missing: run npm run site:build`);
  }
});

test("the removed client area sends visitors back to the home page", async () => {
  const redirects = await nextConfig.redirects!();
  const to = (source: string) => redirects.find((x) => x.source === source)?.destination;
  assert.equal(to("/services/photo/galerie"), "/");
  assert.equal(to("/services/photo/galerie/:path*"), "/");
  assert.equal(to("/en/client-area"), "/en");
  assert.equal(to("/en/client-area/:path*"), "/en");
});

test("the generated files are never indexed under their raw address", async () => {
  const headers = await nextConfig.headers!();
  const raw = headers.find((h) => h.source === "/_site/:path*");
  assert.ok(raw, "missing header rule for /_site");
  assert.deepEqual(raw.headers, [{ key: "X-Robots-Tag", value: "noindex" }]);
});

test("contact cards are served as vCard, so the phone offers to save the contact", async () => {
  const headers = await nextConfig.headers!();
  for (const path of ["/lionel-jouannaud.vcf", "/lionel-jouannaud-en.vcf"]) {
    const rule = headers.find((h) => h.source === path);
    assert.ok(rule, `no headers for ${path}`);
    const get = (key: string) => rule.headers.find((h) => h.key === key)?.value;
    assert.equal(get("Content-Type"), "text/vcard; charset=utf-8");
    assert.match(get("Content-Disposition") ?? "", /^inline; filename="Lionel-Jouannaud\.vcf"$/);
  }
});

test("the hidden tool is never indexed nor cached", async () => {
  const headers = await nextConfig.headers!();
  const find = (source: string) => headers.find((h) => h.source === source)?.headers ?? [];
  for (const source of ["/imp-facturation", "/api/facturation/:path*"]) {
    const h = find(source);
    assert.ok(h.some((x) => x.key === "X-Robots-Tag" && /noindex/.test(x.value) && /nofollow/.test(x.value)), `${source}: X-Robots-Tag`);
    assert.ok(h.some((x) => x.key === "Cache-Control" && x.value === "no-store"), `${source}: Cache-Control`);
  }
});
