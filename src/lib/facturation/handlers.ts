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
import { pdfFileName, validateDoc } from "./document.ts";
import { buildFactPdf } from "./pdf.ts";

export type HandlerEnv = {
  password: () => string | null;
  now: () => number;
  delay: (ms: number) => Promise<void>;
  secure: boolean;
  limiter: AttemptLimiter;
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

  return { isAuthenticated, login, logout, pdf };
}
