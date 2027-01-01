import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultTerms, docTotal } from "../src/lib/facturation/document.ts";
import { PRESETS } from "../src/lib/facturation/presets.ts";
import type { StoredDoc } from "../src/lib/facturation/history.ts";
import {
  duplicateOf,
  formToDoc,
  freshForm,
  fromStored,
  mergeLast,
  parseAmount,
  refreshSuggested,
  suggestNumber,
  toInput,
  toInvoice,
  withLang,
  withPreset,
  withType,
  type FormState,
} from "../src/lib/facturation/form.ts";

const TODAY = "2026-12-30";
const none = { devis: null, facture: null };

function filled(): FormState {
  const f = freshForm("devis", "fr", TODAY, { devis: "1202", facture: "2620" });
  f.client.name = "Client";
  f.lines = [
    { id: "a", description: "Journée photo et vidéo", detail: "", qty: "6", unitPrice: "800" },
    { id: "b", description: "Remise", detail: "", qty: "1", unitPrice: "-150,50" },
  ];
  return f;
}

test("amounts typed the French way are understood", () => {
  assert.equal(parseAmount("1 200,50"), 1200.5);
  assert.equal(parseAmount("1.5"), 1.5);
  assert.equal(parseAmount("-15"), -15);
  assert.equal(parseAmount("12 €"), 12);
  assert.ok(Number.isNaN(parseAmount("")));
  assert.ok(Number.isNaN(parseAmount("abc")));
  assert.equal(toInput(0.5), "0,5");
  assert.equal(toInput(1800), "1800");
});

test("a fresh form proposes the number after the last one", () => {
  assert.equal(freshForm("devis", "fr", TODAY, { devis: "1210", facture: null }).number, "1211");
  assert.equal(freshForm("facture", "fr", TODAY, { devis: null, facture: "2630" }).number, "2631");
});

test("numbering carries on from the last IMP documents when nothing is known yet", () => {
  // Dernier devis IMP : 1202, dernière facture IMP : 2620.
  assert.equal(freshForm("devis", "fr", TODAY, none).number, "1203");
  assert.equal(freshForm("facture", "fr", TODAY, none).number, "2621");
  assert.equal(suggestNumber(null, "devis"), "1203");
  assert.equal(suggestNumber(null, "facture"), "2621");
});

test("numbering never goes back below the last IMP documents", () => {
  assert.equal(suggestNumber("1100", "devis"), "1203");
  assert.equal(suggestNumber("12", "facture"), "2621");
  assert.equal(suggestNumber("1203", "devis"), "1204");
});

test("the form becomes a document with numbers", () => {
  const doc = formToDoc(filled());
  assert.deepEqual(doc.lines[1], { description: "Remise", detail: "", qty: 1, unitPrice: -150.5 });
  assert.equal(docTotal(doc), 4649.5);
  assert.ok(!("id" in doc.lines[0]));
});

test("switching to an invoice swaps the default terms and the suggested number", () => {
  const last = { devis: "1202", facture: "2620" };
  const f = withType(filled(), "facture", last);
  assert.equal(f.type, "facture");
  assert.equal(f.number, "2621");
  assert.deepEqual(f.terms, defaultTerms("facture", "fr"));
});

test("switching type keeps a number or terms typed by hand", () => {
  const f = filled();
  f.number = "SPECIAL-1";
  f.terms = ["Mes conditions"];
  const g = withType(f, "facture", { devis: "1202", facture: "2620" });
  assert.equal(g.number, "SPECIAL-1");
  assert.deepEqual(g.terms, ["Mes conditions"]);
});

test("switching to English translates the default due date and terms only", () => {
  const f = withLang(filled(), "en");
  assert.equal(f.due, "On receipt");
  assert.deepEqual(f.terms, defaultTerms("devis", "en"));
  assert.equal(f.lines[0].description, "Journée photo et vidéo", "typed lines are left alone");
  const custom = filled();
  custom.due = "15 janvier 2027";
  assert.equal(withLang(custom, "en").due, "15 janvier 2027");
});

test("turning a quote into an invoice keeps the client and the lines", () => {
  const f = filled();
  f.date = "2026-11-02";
  const inv = toInvoice(f, { devis: "1203", facture: "2620" }, TODAY);
  assert.equal(inv.type, "facture");
  assert.equal(inv.number, "2621");
  assert.equal(inv.date, TODAY);
  assert.equal(inv.client.name, "Client");
  assert.deepEqual(inv.lines, f.lines);
  assert.deepEqual(inv.terms, defaultTerms("facture", "fr"));
});

test("turning a quote into an invoice never reuses the quote number", () => {
  const f = filled();
  f.number = "1203";
  const inv = toInvoice(f, none, TODAY);
  assert.notEqual(inv.number, "1203");
  assert.equal(inv.number, "2621");
  assert.equal(toInvoice(f, { devis: "1203", facture: "2625" }, TODAY).number, "2626");
});

const preset = (id: string) => PRESETS.find((p) => p.id === id)!;

test("adding the advertising rights line also ticks the advertising usage", () => {
  const f0 = freshForm("devis", "fr", "2026-12-30", { devis: null, facture: null });
  const off = { ...f0, rights: { ...f0.rights, enabled: false, supports: [] } };
  const f1 = withPreset(withPreset(off, preset("journee-photo-video"), "a"), preset("licence"), "b");
  assert.equal(f1.lines.length, 2);
  assert.equal(f1.lines[1].unitPrice, "240");
  assert.equal(f1.rights.enabled, true);
  assert.deepEqual(f1.rights.supports, ["ads"]);
  // Pas de doublon si l'usage est déjà coché.
  const f2 = withPreset(f1, preset("licence"), "c");
  assert.deepEqual(f2.rights.supports, ["ads"]);
});

test("other ready-made lines leave the usage rights alone", () => {
  const f0 = freshForm("devis", "fr", "2026-12-30", { devis: null, facture: null });
  const f1 = withPreset(f0, preset("film"), "a");
  assert.deepEqual(f1.rights, f0.rights);
  assert.equal(f1.lines[0].id, "a");
});

function storedQuote(): StoredDoc {
  const d = formToDoc(filled());
  return { id: "q1", doc: { ...d, number: "1203" }, status: "sent", createdAt: "2027-01-01T00:00:00.000Z", updatedAt: "2027-01-01T00:00:00.000Z" };
}

let n = 0;
const ids = () => `x${++n}`;

test("a saved document opens in the form, linked to its history entry", () => {
  const f = fromStored({ ...storedQuote(), quoteId: undefined }, ids);
  assert.equal(f.docId, "q1");
  assert.equal(f.number, "1203");
  assert.equal(f.lines.length, 2);
  assert.equal(f.lines[1].unitPrice, "-150,5");
  assert.deepEqual(formToDoc(f), storedQuote().doc, "the history link never goes into the document itself");
});

test("a duplicate is a new document with the next number and today's date", () => {
  const f = duplicateOf(storedQuote(), { devis: "1210", facture: null }, "2027-02-01", ids);
  assert.equal(f.docId, undefined);
  assert.equal(f.number, "1211");
  assert.equal(f.date, "2027-02-01");
  assert.equal(f.client.name, "Client");
});

test("an invoice made from a saved quote remembers the quote and is a new document", () => {
  const f = toInvoice(fromStored(storedQuote(), ids), { devis: "1203", facture: "2625" }, "2027-02-01");
  assert.equal(f.docId, undefined);
  assert.equal(f.quoteId, "q1");
  assert.equal(f.number, "2626");
});

test("changing the type of a saved document starts a new one", () => {
  const f = withType(fromStored(storedQuote(), ids), "facture", none);
  assert.equal(f.docId, undefined);
  assert.equal(f.type, "facture");
});

test("numbers known on this device and in the history are merged", () => {
  assert.deepEqual(mergeLast({ devis: "1205", facture: null }, { devis: "1203", facture: "2621" }), { devis: "1205", facture: "2621" });
  assert.deepEqual(mergeLast(none, none), none);
});

test("a suggested number is updated when the history knows a later one, a typed one is kept", () => {
  const f = freshForm("devis", "fr", TODAY, none);
  assert.equal(f.number, "1203");
  assert.equal(refreshSuggested(f, none, { devis: "1207", facture: null }).number, "1208");
  assert.equal(refreshSuggested({ ...f, number: "1300" }, none, { devis: "1207", facture: null }).number, "1300");
  assert.equal(refreshSuggested({ ...f, docId: "q1" }, none, { devis: "1207", facture: null }).number, "1203");
});

test("a draft kept on the device before the history existed still works", () => {
  const old = JSON.parse(JSON.stringify(filled())) as FormState;
  assert.equal(old.docId, undefined);
  assert.equal(formToDoc(old).lines.length, 2);
});
