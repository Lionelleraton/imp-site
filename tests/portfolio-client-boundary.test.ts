import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import nextConfig from "../next.config.ts";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : full.endsWith(".tsx") ? [full] : [];
  });
}

test("les composants client du portfolio n'embarquent pas le fichier de données", () => {
  // portfolio-themes.ts importe les 157 photos et sources.json (chemin local du Mac) :
  // un import de valeur dans un fichier "use client" les envoie dans le JavaScript public.
  // Tous les composants clients du site, où qu'ils soient rangés.
  const offenders = [...files("src/app"), ...files("src/site")]
    .filter((f) => readFileSync(f, "utf8").startsWith('"use client"'))
    .filter((f) => /^import (?!type )[^;]*from "@\/data\/portfolio-themes"/m.test(readFileSync(f, "utf8")));
  assert.deepEqual(offenders, []);
});

test("chaque qualité d'image demandée est autorisée par next.config", () => {
  // Une qualité absente de images.qualities est ramenée en silence à la plus proche (75 par défaut).
  const allowed = nextConfig.images?.qualities ?? [75];
  const used = files("src")
    .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/quality=\{(\d+)\}/g)].map((m) => Number(m[1])));
  assert.ok(used.length > 0);
  for (const q of used) assert.ok(allowed.includes(q), `quality ${q} absente de images.qualities ${JSON.stringify(allowed)}`);
});
