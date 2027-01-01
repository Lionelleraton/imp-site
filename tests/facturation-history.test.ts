import { test } from "node:test";
import assert from "node:assert/strict";

import { emptyDoc, type FactDoc } from "../src/lib/facturation/document.ts";
import {
  STATUSES,
  canDelete,
  deleteDoc,
  displayStatus,
  dueDate,
  filterDocs,
  isOverdue,
  lastNumbers,
  numberTaken,
  parseStoredDocs,
  saveDoc,
  setStatus,
  statusLabel,
  summarize,
  type StoredDoc,
} from "../src/lib/facturation/history.ts";

const NOW = "2027-01-15T10:00:00.000Z";

function doc(type: "devis" | "facture", number: string, over: Partial<FactDoc> = {}): FactDoc {
  const d = emptyDoc(type, "fr", over.date ?? "2027-01-10");
  return {
    ...d,
    number,
    client: { ...d.client, name: "Rossignol", address: "Chamonix" },
    lines: [{ description: "Journée photo", detail: "", qty: 1, unitPrice: 750 }],
    ...over,
  };
}

function stored(id: string, d: FactDoc, over: Partial<StoredDoc> = {}): StoredDoc {
  return { id, doc: d, status: "sent", createdAt: NOW, updatedAt: NOW, ...over };
}

function saved(r: ReturnType<typeof saveDoc>) {
  assert.ok(!("error" in r), "error" in r ? r.error : "");
  return r;
}

test("each document type has its own statuses and French labels", () => {
  assert.deepEqual(STATUSES.devis, ["draft", "sent", "accepted", "refused"]);
  assert.deepEqual(STATUSES.facture, ["draft", "sent", "paid"]);
  assert.equal(statusLabel("devis", "sent"), "Envoyé");
  assert.equal(statusLabel("devis", "accepted"), "Accepté");
  assert.equal(statusLabel("facture", "sent"), "À payer");
  assert.equal(statusLabel("facture", "paid"), "Payée");
  assert.equal(statusLabel("facture", "draft"), "Brouillon");
});

test("the due date is read from the usual wordings", () => {
  assert.equal(dueDate(doc("facture", "2621", { date: "2027-01-10", due: "À réception" })), "2027-02-09");
  assert.equal(dueDate(doc("facture", "2621", { date: "2027-01-10", due: "On receipt" })), "2027-02-09");
  assert.equal(dueDate(doc("facture", "2621", { date: "2027-01-10", due: "30 jours" })), "2027-02-09");
  assert.equal(dueDate(doc("facture", "2621", { date: "2027-01-10", due: "45 jours fin de mois" })), "2027-02-28");
  assert.equal(dueDate(doc("facture", "2621", { date: "2027-01-10", due: "28/02/2027" })), "2027-02-28");
  assert.equal(dueDate(doc("facture", "2621", { date: "2027-01-10", due: "à voir" })), null);
});

test("an unpaid invoice is late once its due date has passed", () => {
  const s = stored("a", doc("facture", "2621", { date: "2027-01-10", due: "15/01/2027" }));
  assert.equal(isOverdue(s, "2027-01-15"), false);
  assert.equal(isOverdue(s, "2027-01-16"), true);
  assert.equal(isOverdue({ ...s, status: "paid", paidAt: "2027-01-20" }, "2027-02-01"), false);
  assert.equal(isOverdue({ ...s, status: "draft" }, "2027-02-01"), false);
  assert.equal(isOverdue(stored("b", doc("devis", "1203", { due: "15/01/2027" })), "2027-02-01"), false);
});

test("the list shows late invoices and invoiced quotes plainly", () => {
  const late = stored("f", doc("facture", "2621", { date: "2026-11-02", due: "30 jours" }));
  assert.deepEqual(displayStatus(late, "2027-01-15"), { label: "En retard", tone: "danger" });
  assert.deepEqual(displayStatus({ ...late, status: "paid", paidAt: "2027-01-02" }, "2027-01-15"), { label: "Payée", tone: "success" });
  const q = stored("q", doc("devis", "1203"), { status: "accepted", invoiceId: "f" });
  assert.deepEqual(displayStatus(q, "2027-01-15"), { label: "Facturé", tone: "success" });
  assert.deepEqual(displayStatus({ ...q, status: "sent", invoiceId: undefined }, "2027-01-15"), { label: "Envoyé", tone: "info" });
  assert.deepEqual(displayStatus({ ...q, status: "draft", invoiceId: undefined }, "2027-01-15"), { label: "Brouillon", tone: "muted" });
});

test("the last number of each type comes from the history", () => {
  const docs = [
    stored("a", doc("devis", "1203")),
    stored("b", doc("devis", "1210")),
    stored("c", doc("devis", "1205")),
    stored("d", doc("facture", "2621")),
  ];
  assert.deepEqual(lastNumbers(docs), { devis: "1210", facture: "2621" });
  assert.deepEqual(lastNumbers([]), { devis: null, facture: null });
});

test("a number is taken only by another document of the same type", () => {
  const docs = [stored("a", doc("devis", "1203")), stored("b", doc("facture", "2621"))];
  assert.equal(numberTaken(docs, "devis", "1203"), true);
  assert.equal(numberTaken(docs, "devis", " 1203 "), true);
  assert.equal(numberTaken(docs, "facture", "1203"), false);
  assert.equal(numberTaken(docs, "devis", "1203", "a"), false);
});

test("saving a new document adds it as a draft", () => {
  const r = saved(saveDoc([], { doc: doc("devis", "1203") }, "new-id", NOW));
  assert.equal(r.docs.length, 1);
  assert.equal(r.saved.id, "new-id");
  assert.equal(r.saved.status, "draft");
  assert.equal(r.saved.createdAt, NOW);
});

test("exporting the PDF turns a draft into a sent document, and keeps a later status", () => {
  const r = saved(saveDoc([], { doc: doc("devis", "1203"), markSent: true }, "a", NOW));
  assert.equal(r.saved.status, "sent");
  const accepted = [{ ...r.saved, status: "accepted" as const }];
  const again = saved(saveDoc(accepted, { id: "a", doc: doc("devis", "1203"), markSent: true }, "x", NOW));
  assert.equal(again.saved.status, "accepted");
});

test("saving an existing document updates it in place", () => {
  const first = saved(saveDoc([], { doc: doc("devis", "1203") }, "a", "2027-01-01T00:00:00.000Z"));
  const r = saved(saveDoc(first.docs, { id: "a", doc: doc("devis", "1203", { subject: "Shooting" }) }, "ignored", NOW));
  assert.equal(r.docs.length, 1);
  assert.equal(r.saved.doc.subject, "Shooting");
  assert.equal(r.saved.createdAt, "2027-01-01T00:00:00.000Z");
  assert.equal(r.saved.updatedAt, NOW);
});

test("a number already used by another document is refused", () => {
  const docs = [stored("a", doc("devis", "1203"))];
  const r = saveDoc(docs, { doc: doc("devis", "1203") }, "b", NOW);
  assert.ok("error" in r);
  assert.match(r.error, /1203/);
});

test("an id that is not in the history is refused", () => {
  const r = saveDoc([], { id: "ghost", doc: doc("devis", "1203") }, "b", NOW);
  assert.ok("error" in r);
});

test("an invoice made from a quote is linked to it and the quote becomes accepted", () => {
  const docs = [stored("q", doc("devis", "1203"))];
  const r = saved(saveDoc(docs, { doc: doc("facture", "2621"), quoteId: "q", markSent: true }, "f", NOW));
  assert.equal(r.saved.quoteId, "q");
  const quote = r.docs.find((d) => d.id === "q");
  assert.equal(quote?.status, "accepted");
  assert.equal(quote?.invoiceId, "f");
});

test("a status must exist for the document type", () => {
  const docs = [stored("q", doc("devis", "1203")), stored("f", doc("facture", "2621"))];
  assert.ok("error" in setStatus(docs, "q", "paid", undefined, NOW));
  assert.ok("error" in setStatus(docs, "f", "accepted", undefined, NOW));
  assert.ok("error" in setStatus(docs, "nope", "sent", undefined, NOW));
  const r = setStatus(docs, "q", "refused", undefined, NOW);
  assert.ok(!("error" in r));
  assert.equal(r.docs.find((d) => d.id === "q")?.status, "refused");
});

test("a paid invoice needs a valid payment date, which is cleared when it goes back to unpaid", () => {
  const docs = [stored("f", doc("facture", "2621"))];
  assert.ok("error" in setStatus(docs, "f", "paid", undefined, NOW));
  assert.ok("error" in setStatus(docs, "f", "paid", "20/01/2027", NOW));
  const paid = setStatus(docs, "f", "paid", "2027-01-20", NOW);
  assert.ok(!("error" in paid));
  assert.equal(paid.docs[0].paidAt, "2027-01-20");
  const back = setStatus(paid.docs, "f", "sent", undefined, NOW);
  assert.ok(!("error" in back));
  assert.equal(back.docs[0].paidAt, undefined);
});

test("only quotes and draft invoices can be deleted", () => {
  const q = stored("q", doc("devis", "1203"));
  const draft = stored("d", doc("facture", "2622"), { status: "draft" });
  const sent = stored("f", doc("facture", "2621"));
  assert.equal(canDelete(q), true);
  assert.equal(canDelete(draft), true);
  assert.equal(canDelete(sent), false);
  assert.equal(canDelete({ ...sent, status: "paid", paidAt: "2027-01-20" }), false);

  const docs = [q, draft, sent];
  assert.ok("error" in deleteDoc(docs, "f"));
  assert.ok("error" in deleteDoc(docs, "nope"));
  const r = deleteDoc(docs, "q");
  assert.ok(!("error" in r));
  assert.deepEqual(r.docs.map((d) => d.id), ["d", "f"]);
});

test("deleting a quote that was invoiced keeps the invoice but drops the link", () => {
  const q = stored("q", doc("devis", "1203"), { status: "accepted", invoiceId: "f" });
  const f = stored("f", doc("facture", "2621"), { quoteId: "q" });
  const r = deleteDoc([q, f], "q");
  assert.ok(!("error" in r));
  assert.equal(r.docs[0].quoteId, undefined);
});

test("the figures of a month: invoiced, cashed in, still to cash in, quotes waiting", () => {
  const docs = [
    stored("f1", doc("facture", "2621", { date: "2027-01-05" }), { status: "paid", paidAt: "2027-01-20" }),
    stored("f2", doc("facture", "2622", { date: "2027-01-12", lines: [{ description: "x", detail: "", qty: 2, unitPrice: 800 }] })),
    stored("f3", doc("facture", "2620", { date: "2026-12-20" }), { status: "paid", paidAt: "2027-01-03" }),
    stored("f4", doc("facture", "2623", { date: "2027-01-14" }), { status: "draft" }),
    stored("f5", doc("facture", "2619", { date: "2026-11-02", due: "30 jours" })),
    stored("q1", doc("devis", "1203")),
    stored("q2", doc("devis", "1204"), { status: "accepted" }),
    stored("q3", doc("devis", "1205"), { status: "draft" }),
  ];
  const s = summarize(docs, { year: 2027, month: 1 }, "2027-01-15");
  assert.equal(s.invoiced, 750 + 1600);
  assert.equal(s.cashed, 750 + 750);
  assert.equal(s.toCash, 1600 + 750);
  assert.equal(s.overdue, 750);
  assert.equal(s.quotesPending, 750);
  assert.equal(s.quotesPendingCount, 1);

  const year = summarize(docs, { year: 2026 }, "2027-01-15");
  assert.equal(year.invoiced, 750 + 750);
  assert.equal(year.cashed, 0);
});

test("the list filters by type, period and text, newest first", () => {
  const docs = [
    stored("a", doc("devis", "1203", { date: "2027-01-02", client: { name: "Rossignol", contact: "", address: "", email: "", phone: "" } })),
    stored("b", doc("facture", "2621", { date: "2027-01-10" })),
    stored("c", doc("devis", "1204", { date: "2026-12-01", client: { name: "Shokz", contact: "", address: "", email: "", phone: "" } })),
  ];
  assert.deepEqual(filterDocs(docs, {}).map((d) => d.id), ["b", "a", "c"]);
  assert.deepEqual(filterDocs(docs, { type: "devis" }).map((d) => d.id), ["a", "c"]);
  assert.deepEqual(filterDocs(docs, { period: { year: 2027, month: 1 } }).map((d) => d.id), ["b", "a"]);
  assert.deepEqual(filterDocs(docs, { period: { year: 2026 } }).map((d) => d.id), ["c"]);
  assert.deepEqual(filterDocs(docs, { text: "shok" }).map((d) => d.id), ["c"]);
  assert.deepEqual(filterDocs(docs, { text: "2621" }).map((d) => d.id), ["b"]);
});

test("an unreadable history file is refused instead of being read as empty", () => {
  assert.throws(() => parseStoredDocs("pas du json"), /illisible/);
  assert.throws(() => parseStoredDocs(JSON.stringify({ documents: "x" })), /illisible/);
  assert.throws(() => parseStoredDocs(JSON.stringify([1, 2])), /illisible/);
});

test("entries that make no sense are skipped, the others are kept", () => {
  const good = stored("a", doc("devis", "1203"));
  const raw = JSON.stringify({
    version: 1,
    documents: [good, { id: "b", doc: { type: "devis" }, status: "sent" }, { id: "c", doc: good.doc, status: "weird", createdAt: NOW, updatedAt: NOW }],
  });
  const docs = parseStoredDocs(raw);
  assert.deepEqual(docs.map((d) => d.id), ["a"]);
  assert.equal(docs[0].doc.client.name, "Rossignol");
});

test("a stored document that today's rules would refuse is kept, never dropped", () => {
  const old = stored("old", doc("facture", "2600", { terms: ["x".repeat(2000)] }));
  const docs = parseStoredDocs(JSON.stringify({ version: 1, documents: [old] }));
  assert.deepEqual(docs.map((d) => d.id), ["old"]);
  assert.equal(docs[0].doc.terms[0].length, 2000);
});
