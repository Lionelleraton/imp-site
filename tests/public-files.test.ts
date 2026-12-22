// Ce qui part sur le site public ne doit rien révéler de l'ordinateur de Lionel.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : /\.(html|js|css)$/.test(full) ? [full] : [];
  });
}

test("no local Mac path in the pages, scripts and styles served to visitors", () => {
  // sources.json (chemins des photos originales) ne sert qu'au script du portfolio.
  const offenders = [...files("public/_site"), "public/site.js", "public/site.css", "public/quote-calc.js"].filter((f) =>
    /\/Users\/|Desktop|PHOTOS/.test(readFileSync(f, "utf8")),
  );
  assert.deepEqual(offenders, []);
});
