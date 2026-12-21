import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DIR = "src/i18n/dict";

function shape(value: unknown, at: string, out: string[]) {
  if (Array.isArray(value)) {
    out.push(`${at}[${value.length}]`);
    value.forEach((v, i) => shape(v, `${at}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const key of Object.keys(value).sort()) shape((value as Record<string, unknown>)[key], `${at}.${key}`, out);
  } else {
    out.push(`${at}:${typeof value}`);
  }
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const modules = readdirSync(DIR).filter((f) => f.endsWith(".ts"));

test("there is at least one dictionary", () => {
  assert.ok(modules.length > 0);
});

for (const file of modules) {
  test(`${file}: French and English have the same keys`, async () => {
    const mod = await import(pathToFileURL(path.resolve(DIR, file)).href);
    const dicts = Object.entries(mod).filter(
      ([, v]) => v && typeof v === "object" && "fr" in (v as object) && "en" in (v as object),
    );
    assert.ok(dicts.length > 0, `${file} exports no { fr, en } dictionary`);
    for (const [name, dict] of dicts) {
      const fr: string[] = [];
      const en: string[] = [];
      shape((dict as Record<string, unknown>).fr, name, fr);
      shape((dict as Record<string, unknown>).en, name, en);
      assert.deepEqual(en, fr, `${file} ${name}`);
    }
  });

  test(`${file}: copy follows the writing rules`, async () => {
    const mod = await import(pathToFileURL(path.resolve(DIR, file)).href);
    const bad = strings(mod).filter((s) => /—|_|\b72\s?h\b/i.test(s));
    assert.deepEqual(bad, []);
  });
}
