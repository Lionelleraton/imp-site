// Le simulateur du site (public/quote-calc.js) doit donner exactement les
// mêmes lignes et le même total que le devis calculé par le serveur.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { computeQuote, type DevisSelection } from "../src/lib/devis-pricing.ts";
import { quoteConfig } from "../src/site/html/pages.ts";

type Line = { key: string; label: string; amount: number; detail?: string };
type Calc = { estimate: (sel: DevisSelection, cfg: unknown) => { lines: Line[]; total: number; valid: boolean } };

function loadCalc(): Calc {
  const sandbox: { QuoteCalc?: Calc } = {};
  vm.runInNewContext(readFileSync(new URL("../public/quote-calc.js", import.meta.url), "utf8"), sandbox);
  assert.ok(sandbox.QuoteCalc, "quote-calc.js expose QuoteCalc");
  return sandbox.QuoteCalc;
}

const CASES: DevisSelection[] = [
  { formuleId: "", express: false, licence: false, associatif: false, extraHours: 0, kmAllerRetour: 0 },
  { formuleId: "seance-courte", express: false, licence: false, associatif: false, extraHours: 0, kmAllerRetour: 0 },
  { formuleId: "journee", express: true, licence: true, associatif: true, extraHours: 3, kmAllerRetour: 440 },
  { formuleId: "demi-journee", express: false, licence: false, associatif: true, extraHours: 0, kmAllerRetour: 31 },
  { formuleId: "shooting-produits", express: false, licence: true, associatif: false, extraHours: 20, kmAllerRetour: 5000 },
  { formuleId: "soiree-marque", express: true, licence: false, associatif: true, extraHours: 1, kmAllerRetour: 157 },
];

for (const lang of ["fr", "en"] as const) {
  test(`le simulateur ${lang} donne les mêmes lignes et le même total que le serveur`, () => {
    const calc = loadCalc();
    const cfg = JSON.parse(JSON.stringify(quoteConfig(lang)));
    for (const sel of CASES) {
      const server = computeQuote(sel, lang);
      // Copie JSON : les objets créés dans le bac à sable vm n'ont pas les mêmes prototypes.
      const client = JSON.parse(JSON.stringify(calc.estimate(sel, cfg))) as ReturnType<Calc["estimate"]>;
      assert.equal(client.valid, server.valid, JSON.stringify(sel));
      assert.equal(client.total, server.total, JSON.stringify(sel));
      assert.deepEqual(
        client.lines.map((l) => [l.label, l.amount]),
        server.lines.map((l) => [l.label, l.amount]),
        JSON.stringify(sel),
      );
    }
  });
}
