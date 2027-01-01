import { test } from "node:test";
import assert from "node:assert/strict";
import {
  defaultTerms,
  docTotal,
  emptyDoc,
  formatDocDate,
  formatQty,
  lineTotal,
  nextNumber,
  pdfFileName,
  RIGHTS_SUPPORT_GROUPS,
  RIGHTS_SUPPORTS,
  rightsParagraphs,
  validateDoc,
  type FactDoc,
  type RightsSupport,
} from "../src/lib/facturation/document.ts";
import { PRESETS, presetLine } from "../src/lib/facturation/presets.ts";
import { FORMULES } from "../src/lib/devis-pricing.ts";
import { formatEuro } from "../src/lib/pdf-common.ts";

function sample(overrides: Partial<FactDoc> = {}): FactDoc {
  return {
    ...emptyDoc("devis", "fr", "2026-12-30"),
    number: "1203",
    subject: "Séjour trail, 6 jours",
    client: { name: "Rossignol Chamonix", contact: "", address: "101 av. Michel Croz\n74400 Chamonix", email: "", phone: "" },
    lines: [
      { description: "Journée photo et vidéo", detail: "", qty: 6, unitPrice: 800 },
      { description: "Film monté de 3 à 5 minutes", detail: "", qty: 1, unitPrice: 1200 },
    ],
    ...overrides,
  };
}

test("a line total is quantity times unit price, rounded to the cent", () => {
  assert.equal(lineTotal({ description: "x", detail: "", qty: 3, unitPrice: 33.333 }), 100);
  assert.equal(lineTotal({ description: "x", detail: "", qty: 1.5, unitPrice: 0.5 }), 0.75);
});

test("the document total adds every line, discounts included", () => {
  const doc = sample();
  assert.equal(docTotal(doc), 6000);
  doc.lines.push({ description: "Remise", detail: "", qty: 1, unitPrice: -500 });
  assert.equal(docTotal(doc), 5500);
});

test("a valid document passes and its text is trimmed", () => {
  const res = validateDoc({ ...sample(), number: "  1203 ", terms: ["  Ligne 1 ", "", "Ligne 2"] });
  assert.ok(res.ok, res.ok ? "" : res.error);
  assert.equal(res.doc.number, "1203");
  assert.deepEqual(res.doc.terms, ["Ligne 1", "Ligne 2"]);
});

const rejections: [string, unknown, RegExp][] = [
  ["not an object", "hello", /invalide/i],
  ["no number", { ...sample(), number: " " }, /numéro/i],
  ["bad date", { ...sample(), date: "30/12/2026" }, /date/i],
  ["no client name", { ...sample(), client: { ...sample().client, name: "" } }, /nom du client/i],
  ["invoice without address", { ...sample({ type: "facture" }), client: { ...sample().client, address: "" } }, /adresse du client est obligatoire/i],
  ["no line", { ...sample(), lines: [] }, /au moins une ligne/i],
  ["line without description", { ...sample(), lines: [{ description: " ", detail: "", qty: 1, unitPrice: 10 }] }, /description/i],
  ["zero quantity", { ...sample(), lines: [{ description: "A", detail: "", qty: 0, unitPrice: 10 }] }, /quantité/i],
  ["price not a number", { ...sample(), lines: [{ description: "A", detail: "", qty: 1, unitPrice: Number.NaN }] }, /prix/i],
  ["too many lines", { ...sample(), lines: Array.from({ length: 61 }, () => ({ description: "A", detail: "", qty: 1, unitPrice: 1 })) }, /60 lignes/i],
  ["unknown use", { ...sample(), rights: { ...sample().rights, supports: ["cinema"] } }, /usage/i],
  ["rights without any use", { ...sample(), rights: { ...sample().rights, enabled: true, supports: [] } }, /au moins un usage/i],
  ["unknown type", { ...sample(), type: "avoir" }, /type/i],
  ["terms too long", { ...sample(), terms: Array.from({ length: 5 }, () => "x".repeat(400)) }, /conditions sont trop longues/i],
];
for (const [name, input, message] of rejections) {
  test(`a document is refused: ${name}`, () => {
    const res = validateDoc(input);
    assert.equal(res.ok, false);
    if (!res.ok) assert.match(res.error, message);
  });
}

test("the next number follows the last one", () => {
  assert.equal(nextNumber("1202"), "1203");
  assert.equal(nextNumber("DEV-2026-009"), "DEV-2026-010");
  assert.equal(nextNumber("0999"), "1000");
  assert.equal(nextNumber("A9"), "A10");
  assert.equal(nextNumber("sans chiffre"), "sans chiffre");
  assert.equal(nextNumber(""), "");
});

test("the file name follows the IMP model", () => {
  assert.equal(pdfFileName(sample()), "Devis N°1203 - Rossignol Chamonix - InMotion Performance.pdf");
  assert.equal(pdfFileName(sample({ type: "facture" })), "Facture N°1203 - Rossignol Chamonix - InMotion Performance.pdf");
  assert.equal(pdfFileName(sample({ lang: "en" })), "Quote No 1203 - Rossignol Chamonix - InMotion Performance.pdf");
  assert.equal(pdfFileName(sample({ lang: "en", type: "facture" })), "Invoice No 1203 - Rossignol Chamonix - InMotion Performance.pdf");
  const odd = sample({ number: "12/03" });
  odd.client.name = 'A:B*C?"D"';
  assert.equal(pdfFileName(odd), "Devis N°12-03 - A B C D - InMotion Performance.pdf");
});

test("usage rights are written out in French", () => {
  const p = rightsParagraphs(
    { enabled: true, supports: ["ads", "social", "web"], duration: "1y", zone: "world", exclusive: false, credit: true, notes: "Pas de retouche du logo." },
    "fr"
  );
  assert.deepEqual(p, [
    "Cession des droits de reproduction et de représentation des images livrées, pour les usages suivants : réseaux sociaux (publications), site internet et blog, publicité en ligne (posts sponsorisés, bannières, vidéos).",
    "Durée : 1 an à compter de la livraison. Zone : monde.",
    "Cession non exclusive : le photographe reste libre d'exploiter ces images, notamment pour sa propre promotion (portfolio, site internet, réseaux sociaux, concours).",
    "Crédit photo demandé lors de la diffusion.",
    "Pas de retouche du logo.",
    "Toute autre utilisation fera l'objet d'un accord écrit.",
  ]);
});

test("exclusivity and photo credit each change the French text", () => {
  const base = { enabled: true, supports: ["social"] as RightsSupport[], duration: "1y" as const, zone: "world" as const, notes: "" };
  const p = rightsParagraphs({ ...base, exclusive: true, credit: false }, "fr");
  assert.deepEqual(p.slice(2, 4), [
    "Cession exclusive : pendant toute la durée de la cession, le photographe s'interdit de céder ces images à un autre client. Il garde le droit de les montrer pour sa propre promotion (portfolio, site internet, réseaux sociaux) après leur première diffusion par le client.",
    "Diffusion possible sans crédit photo.",
  ]);
  const q = rightsParagraphs({ ...base, exclusive: false, credit: true }, "fr");
  assert.notEqual(p[2], q[2]);
  assert.notEqual(p[3], q[3]);
});

test("usage rights are written out in English", () => {
  const p = rightsParagraphs(
    { enabled: true, supports: ["press"], duration: "legal", zone: "france", exclusive: true, credit: false, notes: "" },
    "en"
  );
  assert.deepEqual(p, [
    "Assignment of reproduction and display rights for the delivered images, for the following uses: press relations (press releases, press kits).",
    "Duration: the full term of copyright protection. Territory: France.",
    "Exclusive: for the whole duration of the assignment, the photographer will not license these images to any other client. The photographer keeps the right to show them for self-promotion (portfolio, website, social media) once the client has first published them.",
    "No photo credit required.",
    "Any other use requires a written agreement.",
  ]);
});

test("every usage a client may need can be ticked, in both languages", () => {
  const ids = Object.keys(RIGHTS_SUPPORTS);
  for (const id of ["social", "web", "ecommerce", "newsletter", "ads", "press", "pressAds", "publishing", "print", "ooh", "pos", "packaging", "video", "merch", "internal", "sales", "partners"]) {
    assert.ok(ids.includes(id), id);
  }
  for (const label of Object.values(RIGHTS_SUPPORTS)) assert.ok(label.fr && label.en);
  // Chaque usage appartient à un seul groupe de l'écran de saisie.
  const grouped = RIGHTS_SUPPORT_GROUPS.flatMap((g) => g.supports);
  assert.deepEqual([...grouped].sort(), [...ids].sort());
});

test("older documents with the first six usages stay valid", () => {
  const v = validateDoc({ ...sample(), rights: { ...sample().rights, supports: ["social", "web", "ads", "press", "print", "internal"] } });
  assert.ok(v.ok);
});

test("no rights block when usage rights are switched off", () => {
  assert.deepEqual(rightsParagraphs({ ...sample().rights, enabled: false }, "fr"), []);
});

test("default terms: a quote asks for approval, an invoice carries the late payment mentions", () => {
  const devis = defaultTerms("devis", "fr").join(" ");
  assert.match(devis, /293 B/);
  assert.match(devis, /30 jours/);
  assert.match(devis, /Bon pour accord/);
  const facture = defaultTerms("facture", "fr").join(" ");
  assert.match(facture, /293 B/);
  assert.match(facture, /40 €/);
  assert.match(facture, /L441-10/);
  assert.match(facture, /escompte/);
  assert.match(defaultTerms("facture", "en").join(" "), /€40/);
  assert.match(defaultTerms("devis", "en").join(" "), /30 days/);
});

test("quantities and dates are shown the French way", () => {
  assert.equal(formatQty(6, "fr"), "6");
  assert.equal(formatQty(1.5, "fr"), "1,5");
  assert.equal(formatQty(1.5, "en"), "1.5");
  assert.equal(formatDocDate("2026-12-30"), "30/12/2026");
});

test("a new document starts with today's date, the usual due date and the default terms", () => {
  const doc = emptyDoc("facture", "fr", "2026-12-30");
  assert.equal(doc.date, "2026-12-30");
  assert.equal(doc.due, "À réception");
  assert.deepEqual(doc.terms, defaultTerms("facture", "fr"));
  assert.equal(emptyDoc("devis", "en", "2026-12-30").due, "On receipt");
  assert.equal(doc.rights.enabled, true);
});

test("ready-made lines: photo packages keep the site prices", () => {
  for (const f of FORMULES) {
    const p = PRESETS.find((x) => x.id === f.id);
    assert.ok(p, `missing preset ${f.id}`);
    assert.equal(p.unitPrice, f.price);
  }
  assert.equal(new Set(PRESETS.map((p) => p.id)).size, PRESETS.length);
});

test("ready-made lines from the brief", () => {
  const byId = (id: string) => PRESETS.find((p) => p.id === id)!;
  assert.equal(byId("journee-photo-video").unitPrice, 800);
  assert.equal(byId("film").unitPrice, 1200);
  for (const id of ["clips", "temoignages", "drone", "photos-triees"]) assert.equal(byId(id).unitPrice, 0, id);
});

test("advertising rights add 30 % of the lines already entered", () => {
  const licence = PRESETS.find((p) => p.id === "licence")!;
  const line = presetLine(licence, "fr", sample().lines);
  assert.equal(line.unitPrice, 1800);
  assert.equal(line.qty, 1);
  assert.equal(line.detail, `30 % de ${formatEuro(6000, "fr")}`);
  const remise = presetLine(PRESETS.find((p) => p.id === "remise-asso")!, "en", sample().lines);
  assert.equal(remise.unitPrice, -900);
  assert.equal(remise.detail, `15% of ${formatEuro(6000, "en")}`);
});

test("a ready-made line is written in the document language", () => {
  const p = PRESETS.find((x) => x.id === "film")!;
  assert.equal(presetLine(p, "fr", []).description, "Film monté de 3 à 5 minutes");
  assert.equal(presetLine(p, "en", []).description, "Edited film, 3 to 5 minutes");
});

test("no long dash or underscore in the texts printed on documents", () => {
  const texts = [
    ...PRESETS.flatMap((p) => [p.label.fr, p.label.en, p.detail.fr, p.detail.en]),
    ...(["devis", "facture"] as const).flatMap((t) => [...defaultTerms(t, "fr"), ...defaultTerms(t, "en")]),
    ...(["fr", "en"] as const).flatMap((l) => [
      ...rightsParagraphs({ enabled: true, supports: Object.keys(RIGHTS_SUPPORTS) as RightsSupport[], duration: "6m", zone: "europe", exclusive: false, credit: true, notes: "" }, l),
      ...rightsParagraphs({ enabled: true, supports: ["social"], duration: "6m", zone: "europe", exclusive: true, credit: false, notes: "" }, l),
    ]),
  ];
  for (const t of texts) assert.doesNotMatch(t, /—|_/, t);
});
