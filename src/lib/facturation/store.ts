// Stockage de l'historique : un seul fichier JSON privé dans le store Vercel Blob
// « imp-facturation ». Chaque écriture vérifie la version lue (ETag) pour que deux
// appareils qui enregistrent en même temps ne s'écrasent pas.

import {
  BlobAccessError,
  BlobPreconditionFailedError,
  BlobStoreNotFoundError,
  BlobStoreSuspendedError,
  get as blobGet,
  put as blobPut,
} from "@vercel/blob";

import { parseStoredDocs, serializeDocs, type StoredDoc } from "./history.ts";

/** Store privé créé le 1er janvier 2027 (région cdg1). Ce n'est pas un secret. */
export const FACTURATION_STORE_ID = "store_oy2Ewf4iF25Vh7Vr";
export const HISTORY_PATH = "facturation/documents.json";

export type Snapshot = { docs: StoredDoc[]; etag: string | null };

export type DocStore = {
  kind: "memory" | "blob-token" | "blob-oidc";
  read(): Promise<Snapshot>;
  /** Lève StoreConflict si le fichier a changé depuis la lecture qui a donné etag. */
  write(docs: StoredDoc[], etag: string | null): Promise<void>;
};

export class StoreConflict extends Error {
  constructor() {
    super("Le suivi a changé pendant l'enregistrement.");
    this.name = "StoreConflict";
  }
}

/** Le stockage n'est pas relié au site (ou l'accès est refusé). */
export class StoreUnavailable extends Error {
  constructor(cause?: unknown) {
    super("Le suivi n'est pas encore activé.", { cause });
    this.name = "StoreUnavailable";
  }
}

// ---- Mémoire (développement et tests) ----

export function memoryStore(initial: StoredDoc[] = []): DocStore {
  let text = serializeDocs(initial);
  let version = initial.length ? 1 : 0;
  return {
    kind: "memory",
    async read() {
      return { docs: parseStoredDocs(text), etag: version ? `"m${version}"` : null };
    },
    async write(docs, etag) {
      const current = version ? `"m${version}"` : null;
      if (etag !== current) throw new StoreConflict();
      text = serializeDocs(docs);
      version += 1;
    },
  };
}

// ---- Vercel Blob ----

export type BlobAuth = { token: string } | { oidcToken: () => Promise<string>; storeId: string };

type BlobApi = {
  get: (path: string, options: never) => Promise<{ statusCode: number; stream: ReadableStream<Uint8Array> | null; blob: { etag: string } } | null>;
  put: (path: string, body: string, options: never) => Promise<{ etag: string }>;
};

const realApi = { get: blobGet, put: blobPut } as unknown as BlobApi;

function isAccessProblem(err: unknown): boolean {
  if (err instanceof BlobAccessError || err instanceof BlobStoreNotFoundError || err instanceof BlobStoreSuspendedError) return true;
  return err instanceof Error && /oidc/i.test(`${err.name} ${err.constructor.name}`);
}

export function blobStore(auth: BlobAuth, api: BlobApi = realApi): DocStore {
  // Les identifiants sont toujours passés explicitement : le SDK ne doit jamais
  // retomber sur BLOB_READ_WRITE_TOKEN, qui est l'ancien store public des galeries.
  async function credentials(): Promise<Record<string, string>> {
    if ("token" in auth) return { token: auth.token };
    try {
      const oidcToken = (await auth.oidcToken()).trim();
      if (!oidcToken) throw new Error("empty oidc token");
      return { oidcToken, storeId: auth.storeId };
    } catch (err) {
      throw new StoreUnavailable(err);
    }
  }

  return {
    kind: "token" in auth ? "blob-token" : "blob-oidc",
    async read() {
      const creds = await credentials();
      try {
        const res = await api.get(HISTORY_PATH, { access: "private", useCache: false, ...creds } as never);
        if (!res || !res.stream) return { docs: [], etag: null };
        const text = await new Response(res.stream).text();
        return { docs: parseStoredDocs(text), etag: res.blob.etag };
      } catch (err) {
        if (isAccessProblem(err)) throw new StoreUnavailable(err);
        throw err;
      }
    },
    async write(docs, etag) {
      const creds = await credentials();
      const options: Record<string, unknown> = {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        ...creds,
      };
      if (etag) options.ifMatch = etag;
      else options.allowOverwrite = false;
      try {
        await api.put(HISTORY_PATH, serializeDocs(docs), options as never);
      } catch (err) {
        if (err instanceof BlobPreconditionFailedError) throw new StoreConflict();
        // Premier enregistrement : un autre appareil vient de créer le fichier.
        if (!etag && err instanceof Error && /exist/i.test(err.message)) throw new StoreConflict();
        if (isAccessProblem(err)) throw new StoreUnavailable(err);
        throw err;
      }
    },
  };
}

// ---- Choix selon l'environnement ----

type Env = Record<string, string | undefined>;

const devMemory = globalThis as typeof globalThis & { __impFacturationMemory?: DocStore };

/**
 * Jeton dédié s'il existe, sinon l'identité OIDC du déploiement sur Vercel,
 * sinon la mémoire en développement. En production sans rien : null (suivi désactivé).
 */
export function storeFromEnv(env: Env, oidcToken: () => Promise<string>): DocStore | null {
  const token = env.FACTURATION_BLOB_READ_WRITE_TOKEN?.trim();
  if (token) return blobStore({ token });
  if (env.VERCEL === "1") {
    return blobStore({ oidcToken, storeId: env.FACTURATION_BLOB_STORE_ID?.trim() || FACTURATION_STORE_ID });
  }
  if (env.NODE_ENV !== "production") return (devMemory.__impFacturationMemory ??= memoryStore());
  return null;
}

// ---- Lire, changer, écrire ----

type Change<R> = { docs: StoredDoc[]; result: R } | { error: string };

/** Applique un changement ; si un autre appareil a écrit entre-temps, relit et recommence. */
export async function mutate<R>(
  store: DocStore,
  change: (docs: StoredDoc[]) => Change<R> | Promise<Change<R>>,
  tries = 3,
): Promise<{ docs: StoredDoc[]; result: R } | { error: string }> {
  for (let attempt = 1; ; attempt++) {
    const { docs, etag } = await store.read();
    const out = await change(docs);
    if ("error" in out) return out;
    try {
      await store.write(out.docs, etag);
      return out;
    } catch (err) {
      if (!(err instanceof StoreConflict) || attempt >= tries) throw err;
    }
  }
}
