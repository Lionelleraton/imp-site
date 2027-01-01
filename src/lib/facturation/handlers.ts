// Routes de l'outil caché (connexion, déconnexion, PDF), en Request/Response
// standard pour être testées sans Next. Les fichiers route.ts ne font que les brancher.

import {
  AttemptLimiter,
  SESSION_COOKIE,
  clearedSessionCookie,
  configuredPassword,
  createSessionToken,
  passwordMatches,
  readCookie,
  sessionCookie,
  verifySessionToken,
} from "./auth.ts";
import { getVercelOidcToken } from "@vercel/oidc";

import { pdfFileName, validateDoc } from "./document.ts";
import { HistoryUnreadable, deleteDoc, lastNumbers, saveDoc, setStatus, type DocStatus } from "./history.ts";
import { buildFactPdf } from "./pdf.ts";
import { StoreConflict, StoreUnavailable, mutate, storeFromEnv, type DocStore } from "./store.ts";

export type HandlerEnv = {
  password: () => string | null;
  now: () => number;
  delay: (ms: number) => Promise<void>;
  secure: boolean;
  limiter: AttemptLimiter;
  /** Stockage de l'historique, ou null s'il n'est pas relié. */
  store: () => DocStore | null;
  newId: () => string;
};

const MAX_BODY = 200_000;

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

/** Nom de fichier pour l'en-tête : version ASCII de secours + version UTF-8. */
function contentDisposition(name: string): string {
  const ascii = name.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/["\\]/g, "");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "inconnue";
}

export function facturationHandlers(overrides: Partial<HandlerEnv> = {}) {
  const env: HandlerEnv = {
    password: () => configuredPassword(),
    now: () => Date.now(),
    delay: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    secure: process.env.NODE_ENV === "production",
    limiter: new AttemptLimiter(),
    store: () => storeFromEnv(process.env, () => getVercelOidcToken()),
    newId: () => crypto.randomUUID(),
    ...overrides,
  };

  function isAuthenticated(cookieHeader: string | null): boolean {
    const password = env.password();
    if (!password) return false;
    return verifySessionToken(readCookie(cookieHeader, SESSION_COOKIE), password, env.now());
  }

  async function login(req: Request): Promise<Response> {
    const password = env.password();
    if (!password) return json(503, { error: "not-configured" });
    const ip = clientIp(req);
    const now = env.now();
    if (env.limiter.blocked(ip, now)) return json(429, { error: "too-many-attempts" });

    let input = "";
    try {
      const body = (await req.json()) as { password?: unknown };
      if (typeof body.password === "string") input = body.password.slice(0, 200);
    } catch {
      return json(400, { error: "bad-request" });
    }

    if (!passwordMatches(input, password)) {
      env.limiter.fail(ip, now);
      await env.delay(700); // ralentit les essais en série
      return json(401, { error: "wrong-password" });
    }
    env.limiter.reset(ip);
    return json(200, { ok: true }, { "set-cookie": sessionCookie(createSessionToken(password, now), env.secure) });
  }

  function logout(): Response {
    return json(200, { ok: true }, { "set-cookie": clearedSessionCookie(env.secure) });
  }

  async function pdf(req: Request): Promise<Response> {
    if (!isAuthenticated(req.headers.get("cookie"))) return json(401, { error: "unauthorized" });
    const raw = await req.text();
    if (raw.length > MAX_BODY) return json(413, { error: "Document trop volumineux." });
    let input: unknown;
    try {
      input = JSON.parse(raw);
    } catch {
      return json(400, { error: "Document illisible." });
    }
    const result = validateDoc(input);
    if (!result.ok) return json(400, { error: result.error });
    const bytes = await buildFactPdf(result.doc);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "content-type": "application/pdf",
        "content-disposition": contentDisposition(pdfFileName(result.doc)),
        "cache-control": "no-store",
      },
    });
  }

  async function readJson(req: Request): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; res: Response }> {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return { ok: false, res: json(413, { error: "Document trop volumineux." }) };
    try {
      const body: unknown = JSON.parse(raw);
      if (typeof body !== "object" || body === null || Array.isArray(body)) throw new Error("not an object");
      return { ok: true, body: body as Record<string, unknown> };
    } catch {
      return { ok: false, res: json(400, { error: "Requête illisible." }) };
    }
  }

  const STATUS_VALUES: DocStatus[] = ["draft", "sent", "accepted", "refused", "paid"];
  const optionalId = (v: unknown) => (typeof v === "string" && v.length <= 64 ? v : undefined);

  /** Historique : GET liste, POST enregistre, PATCH change le statut, DELETE ?id= supprime. */
  async function documents(req: Request): Promise<Response> {
    if (!isAuthenticated(req.headers.get("cookie"))) return json(401, { error: "unauthorized" });
    const store = env.store();
    if (!store) return json(503, { error: "not-enabled" });
    const nowIso = new Date(env.now()).toISOString();

    try {
      if (req.method === "GET") {
        const { docs } = await store.read();
        return json(200, { documents: docs, lastNumbers: lastNumbers(docs) });
      }

      if (req.method === "DELETE") {
        const id = new URL(req.url).searchParams.get("id") ?? "";
        const out = await mutate(store, (docs) => {
          const r = deleteDoc(docs, id);
          return "error" in r ? r : { docs: r.docs, result: null };
        });
        if ("error" in out) return json(409, { error: out.error });
        return json(200, { ok: true, lastNumbers: lastNumbers(out.docs) });
      }

      const parsed = await readJson(req);
      if (!parsed.ok) return parsed.res;
      const body = parsed.body;

      if (req.method === "POST") {
        const valid = validateDoc(body.doc);
        if (!valid.ok) return json(400, { error: valid.error });
        const newId = env.newId();
        const out = await mutate(store, (docs) => {
          const r = saveDoc(docs, { id: optionalId(body.id), doc: valid.doc, markSent: body.markSent === true, quoteId: optionalId(body.quoteId) }, newId, nowIso);
          return "error" in r ? r : { docs: r.docs, result: r.saved };
        });
        if ("error" in out) return json(409, { error: out.error });
        return json(200, { document: out.result, lastNumbers: lastNumbers(out.docs) });
      }

      if (req.method === "PATCH") {
        const status = body.status as DocStatus;
        if (!STATUS_VALUES.includes(status)) return json(400, { error: "Statut inconnu." });
        const paidAt = typeof body.paidAt === "string" ? body.paidAt : undefined;
        const out = await mutate(store, (docs) => {
          const r = setStatus(docs, String(body.id ?? ""), status, paidAt, nowIso);
          return "error" in r ? r : { docs: r.docs, result: r.saved };
        });
        if ("error" in out) return json(409, { error: out.error });
        return json(200, { document: out.result });
      }

      return json(405, { error: "method-not-allowed" });
    } catch (err) {
      if (err instanceof StoreUnavailable) return json(503, { error: "not-enabled" });
      if (err instanceof StoreConflict) return json(409, { error: "Le suivi a changé pendant l'enregistrement. Réessaie." });
      if (err instanceof HistoryUnreadable) {
        console.error("[facturation] fichier du suivi illisible", err);
        return json(500, { error: "Le fichier du suivi est illisible : rien n'a été modifié. Les PDF restent disponibles." });
      }
      console.error("[facturation] stockage", err);
      return json(502, { error: "Le stockage ne répond pas. Réessaie dans un instant." });
    }
  }

  return { isAuthenticated, login, logout, pdf, documents };
}
