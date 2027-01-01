import { test } from "node:test";
import assert from "node:assert/strict";

import { SESSION_COOKIE, createSessionToken } from "../src/lib/facturation/auth.ts";
import { emptyDoc, type DocType } from "../src/lib/facturation/document.ts";
import { facturationHandlers } from "../src/lib/facturation/handlers.ts";
import { HistoryUnreadable } from "../src/lib/facturation/history.ts";
import { StoreUnavailable, memoryStore, type DocStore } from "../src/lib/facturation/store.ts";

const PASSWORD = "un-mot-de-passe-de-test-assez-long";
const NOW = Date.UTC(2027, 0, 15, 12);
const COOKIE = `${SESSION_COOKIE}=${createSessionToken(PASSWORD, NOW)}`;
const URL_BASE = "https://www.inmotionperformance.com/api/facturation/documents";

function setup(store: DocStore | null = memoryStore()) {
  let n = 0;
  const h = facturationHandlers({
    password: () => PASSWORD,
    now: () => NOW,
    delay: async () => {},
    secure: true,
    store: () => store,
    newId: () => `id-${++n}`,
  });
  return h;
}

function doc(type: DocType, number: string) {
  const d = emptyDoc(type, "fr", "2027-01-10");
  return {
    ...d,
    number,
    client: { ...d.client, name: "Rossignol", address: "Chamonix" },
    lines: [{ description: "Journée photo", detail: "", qty: 1, unitPrice: 750 }],
  };
}

function req(method: string, body?: unknown, { cookie = COOKIE, query = "" } = {}) {
  return new Request(`${URL_BASE}${query}`, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function json(res: Response) {
  return (await res.json()) as Record<string, unknown>;
}

test("documents: every route is refused without a session", async () => {
  const h = setup();
  for (const r of [req("GET", undefined, { cookie: "" }), req("POST", { doc: doc("devis", "1203") }, { cookie: "" }), req("PATCH", { id: "x", status: "sent" }, { cookie: "" }), req("DELETE", undefined, { cookie: "", query: "?id=x" })]) {
    const res = await h.documents(r);
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("cache-control"), "no-store");
  }
});

test("documents: the history says so when it is not set up yet", async () => {
  const res = await setup(null).documents(req("GET"));
  assert.equal(res.status, 503);
  assert.equal((await json(res)).error, "not-enabled");

  const denied: DocStore = {
    kind: "blob-oidc",
    read: async () => {
      throw new StoreUnavailable();
    },
    write: async () => {},
  };
  const res2 = await setup(denied).documents(req("GET"));
  assert.equal(res2.status, 503);
  assert.equal((await json(res2)).error, "not-enabled");
});

test("documents: a saved quote is listed with the last numbers", async () => {
  const h = setup();
  const saved = await h.documents(req("POST", { doc: doc("devis", "1203"), markSent: true }));
  assert.equal(saved.status, 200);
  const body = await json(saved);
  const document = body.document as { id: string; status: string };
  assert.equal(document.id, "id-1");
  assert.equal(document.status, "sent");
  assert.deepEqual(body.lastNumbers, { devis: "1203", facture: null });

  const list = await json(await h.documents(req("GET")));
  assert.equal((list.documents as unknown[]).length, 1);
  assert.deepEqual(list.lastNumbers, { devis: "1203", facture: null });
});

test("documents: a number already used is refused with a clear message", async () => {
  const h = setup();
  await h.documents(req("POST", { doc: doc("devis", "1203") }));
  const res = await h.documents(req("POST", { doc: doc("devis", "1203") }));
  assert.equal(res.status, 409);
  assert.match(String((await json(res)).error), /1203/);
});

test("documents: an invalid document or body is refused", async () => {
  const h = setup();
  const res = await h.documents(req("POST", { doc: { ...doc("devis", "1203"), number: "" } }));
  assert.equal(res.status, 400);
  assert.equal((await json(res)).error, "Indique le numéro du document.");
  const bad = await h.documents(new Request(URL_BASE, { method: "POST", headers: { cookie: COOKIE }, body: "{pas du json" }));
  assert.equal(bad.status, 400);
});

test("documents: an invoice made from a quote links both", async () => {
  const h = setup();
  await h.documents(req("POST", { doc: doc("devis", "1203"), markSent: true }));
  const res = await h.documents(req("POST", { doc: doc("facture", "2621"), quoteId: "id-1", markSent: true }));
  assert.equal(res.status, 200);
  const list = (await json(await h.documents(req("GET")))).documents as { id: string; status: string; invoiceId?: string; quoteId?: string }[];
  const quote = list.find((d) => d.id === "id-1");
  assert.equal(quote?.status, "accepted");
  assert.equal(quote?.invoiceId, "id-2");
  assert.equal(list.find((d) => d.id === "id-2")?.quoteId, "id-1");
});

test("documents: marking an invoice paid needs the payment date", async () => {
  const h = setup();
  await h.documents(req("POST", { doc: doc("facture", "2621"), markSent: true }));
  const missing = await h.documents(req("PATCH", { id: "id-1", status: "paid" }));
  assert.equal(missing.status, 409);
  assert.equal((await json(missing)).error, "Indique la date du paiement.");
  const paid = await h.documents(req("PATCH", { id: "id-1", status: "paid", paidAt: "2027-01-20" }));
  assert.equal(paid.status, 200);
  const document = (await json(paid)).document as { status: string; paidAt: string };
  assert.equal(document.status, "paid");
  assert.equal(document.paidAt, "2027-01-20");
  const unknown = await h.documents(req("PATCH", { id: "id-1", status: "archived" }));
  assert.equal(unknown.status, 400);
});

test("documents: a sent invoice cannot be deleted, a quote can", async () => {
  const h = setup();
  await h.documents(req("POST", { doc: doc("facture", "2621"), markSent: true }));
  await h.documents(req("POST", { doc: doc("devis", "1203") }));
  const refused = await h.documents(req("DELETE", undefined, { query: "?id=id-1" }));
  assert.equal(refused.status, 409);
  assert.match(String((await json(refused)).error), /avoir/);
  const ok = await h.documents(req("DELETE", undefined, { query: "?id=id-2" }));
  assert.equal(ok.status, 200);
  const list = (await json(await h.documents(req("GET")))).documents as { id: string }[];
  assert.deepEqual(list.map((d) => d.id), ["id-1"]);
});

test("documents: a storage failure gets a readable error", async () => {
  const broken: DocStore = {
    kind: "blob-token",
    read: async () => {
      throw new Error("network down");
    },
    write: async () => {},
  };
  const original = console.error;
  console.error = () => {};
  try {
    const res = await setup(broken).documents(req("GET"));
    assert.equal(res.status, 502);
    assert.match(String((await json(res)).error), /stockage/);
  } finally {
    console.error = original;
  }
});

test("documents: an unreadable history file is never overwritten", async () => {
  let writes = 0;
  const broken: DocStore = {
    kind: "blob-token",
    read: async () => {
      throw new HistoryUnreadable();
    },
    write: async () => {
      writes += 1;
    },
  };
  const original = console.error;
  console.error = () => {};
  try {
    const h = setup(broken);
    const list = await h.documents(req("GET"));
    assert.equal(list.status, 500);
    assert.match(String((await json(list)).error), /illisible/);
    const save = await h.documents(req("POST", { doc: doc("devis", "1203") }));
    assert.equal(save.status, 500);
    assert.equal(writes, 0);
  } finally {
    console.error = original;
  }
});
