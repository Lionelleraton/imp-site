import { test } from "node:test";
import assert from "node:assert/strict";

import { BlobAccessError, BlobPreconditionFailedError } from "@vercel/blob";

import { emptyDoc } from "../src/lib/facturation/document.ts";
import type { StoredDoc } from "../src/lib/facturation/history.ts";
import {
  FACTURATION_STORE_ID,
  HISTORY_PATH,
  StoreConflict,
  StoreUnavailable,
  blobStore,
  memoryStore,
  mutate,
  storeFromEnv,
} from "../src/lib/facturation/store.ts";

const NOW = "2027-01-15T10:00:00.000Z";

function stored(id: string, number: string): StoredDoc {
  const d = emptyDoc("devis", "fr", "2027-01-10");
  return {
    id,
    doc: { ...d, number, client: { ...d.client, name: "Client" }, lines: [{ description: "Photo", detail: "", qty: 1, unitPrice: 100 }] },
    status: "sent",
    createdAt: NOW,
    updatedAt: NOW,
  };
}

test("the memory store starts empty and keeps what is written", async () => {
  const store = memoryStore();
  const first = await store.read();
  assert.deepEqual(first.docs, []);
  await store.write([stored("a", "1203")], first.etag);
  const again = await store.read();
  assert.deepEqual(again.docs.map((d) => d.id), ["a"]);
});

test("writing over a newer version is refused", async () => {
  const store = memoryStore();
  const phone = await store.read();
  const computer = await store.read();
  await store.write([stored("a", "1203")], phone.etag);
  await assert.rejects(store.write([stored("b", "1204")], computer.etag), StoreConflict);
});

test("a change made at the same time on another device is kept", async () => {
  const store = memoryStore();
  let calls = 0;
  const out = await mutate(store, async (docs) => {
    calls += 1;
    if (calls === 1) {
      // L'autre appareil enregistre pendant qu'on prépare notre changement.
      const other = await store.read();
      await store.write([...other.docs, stored("phone", "1203")], other.etag);
    }
    return { docs: [...docs, stored("computer", "1204")], result: "ok" };
  });
  assert.ok(!("error" in out));
  assert.equal(calls, 2);
  const { docs } = await store.read();
  assert.deepEqual(docs.map((d) => d.id).sort(), ["computer", "phone"]);
});

test("a refused change is not written", async () => {
  const store = memoryStore([stored("a", "1203")]);
  const before = await store.read();
  const out = await mutate(store, () => ({ error: "Numéro déjà pris." }));
  assert.deepEqual(out, { error: "Numéro déjà pris." });
  assert.equal((await store.read()).etag, before.etag);
});

type Call = { path: string; options: Record<string, unknown>; body?: string };

function fakeBlob(initial: { text: string; etag: string } | null) {
  let file = initial;
  const calls: Call[] = [];
  const api = {
    async get(path: string, options: Record<string, unknown>) {
      calls.push({ path, options });
      if (!file) return null;
      const text = file.text;
      return {
        statusCode: 200 as const,
        stream: new Response(text).body!,
        blob: { etag: file.etag },
      };
    },
    async put(path: string, body: string, options: Record<string, unknown>) {
      calls.push({ path, options, body });
      if (options.ifMatch && (!file || options.ifMatch !== file.etag)) throw new BlobPreconditionFailedError();
      file = { text: body, etag: `"e${calls.length}"` };
      return { etag: file.etag };
    },
  };
  return { api, calls };
}

test("the Vercel store reads and writes one private file with a token", async () => {
  const { api, calls } = fakeBlob(null);
  const store = blobStore({ token: "vercel_blob_rw_abc_secret" }, api);
  const first = await store.read();
  assert.deepEqual(first, { docs: [], etag: null });
  await store.write([stored("a", "1203")], null);

  assert.equal(calls[0].path, HISTORY_PATH);
  assert.equal(calls[0].options.access, "private");
  assert.equal(calls[0].options.useCache, false);
  assert.equal(calls[0].options.token, "vercel_blob_rw_abc_secret");
  assert.equal(calls[1].options.access, "private");
  assert.equal(calls[1].options.allowOverwrite, false);
  assert.equal(calls[1].options.addRandomSuffix, false);
  assert.equal(calls[1].options.token, "vercel_blob_rw_abc_secret");
  assert.match(calls[1].body ?? "", /"1203"/);

  const again = await store.read();
  assert.deepEqual(again.docs.map((d) => d.id), ["a"]);
  await store.write([], again.etag);
  assert.equal(calls[3].options.ifMatch, again.etag);
});

test("the Vercel store can use the deployment identity instead of a token", async () => {
  const { api, calls } = fakeBlob(null);
  const store = blobStore({ oidcToken: async () => "oidc-jwt", storeId: FACTURATION_STORE_ID }, api);
  await store.read();
  assert.equal(calls[0].options.oidcToken, "oidc-jwt");
  assert.equal(calls[0].options.storeId, FACTURATION_STORE_ID);
  assert.equal(calls[0].options.token, undefined);
});

test("a stale version on Vercel becomes a conflict, and missing access says the history is not set up", async () => {
  const { api } = fakeBlob({ text: JSON.stringify({ version: 1, documents: [] }), etag: '"e0"' });
  const store = blobStore({ token: "t" }, api);
  await assert.rejects(store.write([], '"old"'), StoreConflict);

  const denied = blobStore({ token: "t" }, {
    get: async () => {
      throw new BlobAccessError();
    },
    put: api.put,
  });
  await assert.rejects(denied.read(), StoreUnavailable);

  const noIdentity = blobStore({ oidcToken: async () => { throw new Error("no oidc"); }, storeId: FACTURATION_STORE_ID }, api);
  await assert.rejects(noIdentity.read(), StoreUnavailable);
});

test("the store is picked from the environment, never the old public gallery token", () => {
  const oidc = async () => "jwt";
  assert.equal(storeFromEnv({ BLOB_READ_WRITE_TOKEN: "old-public", NODE_ENV: "production" }, oidc), null);
  assert.equal(storeFromEnv({ FACTURATION_BLOB_READ_WRITE_TOKEN: "rw", NODE_ENV: "production" }, oidc)?.kind, "blob-token");
  assert.equal(storeFromEnv({ VERCEL: "1", NODE_ENV: "production" }, oidc)?.kind, "blob-oidc");
  assert.equal(storeFromEnv({ NODE_ENV: "development" }, oidc)?.kind, "memory");
  assert.equal(storeFromEnv({ NODE_ENV: "test" }, oidc)?.kind, "memory");
});
