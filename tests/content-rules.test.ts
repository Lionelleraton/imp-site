import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /\.(tsx?|html|mjs)$/.test(full) ? [full] : [];
  });
}

const SITE_FILES = [
  ...files("src"),
  ...files("scripts/home").filter(() => true),
  "public/home.html",
  ...(statSync("public/en", { throwIfNoEntry: false }) ? ["public/en/home.html"] : []),
].filter((f) => statSync(f, { throwIfNoEntry: false }));

// Adresses techniques qui ne sont jamais affichées comme contact :
// expéditeurs par défaut du service d'envoi de mails, exemple de saisie.
const TECHNICAL = new Set(["onboarding@resend.dev", "contact@inmotionperformance.com", "vous@email.com", "you@email.com"]);

test("one single email address on the whole site", () => {
  const offenders: string[] = [];
  for (const f of SITE_FILES) {
    // "\n" dans une chaîne JavaScript colle un « n » devant l'adresse.
    const text = readFileSync(f, "utf8").replaceAll("\\n", " ");
    const emails = text.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [];
    for (const e of emails) {
      const email = e.toLowerCase();
      if (email !== "lioneljouannaud@gmail.com" && !TECHNICAL.has(email)) offenders.push(`${f}: ${e}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("no fixed delivery time promised anywhere", () => {
  const offenders = SITE_FILES.filter((f) => /\b72\s?h\b|72 heures|72 hours/i.test(readFileSync(f, "utf8")));
  assert.deepEqual(offenders, []);
});
