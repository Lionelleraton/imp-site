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
