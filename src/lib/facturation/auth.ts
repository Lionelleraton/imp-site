// Accès à l'outil caché de devis et factures (serveur uniquement).
// Mot de passe : variable FACTURATION_PASSWORD, saisie par Lionel dans Vercel.
// Session : cookie signé (HMAC) avec une clé dérivée du mot de passe, donc
// changer le mot de passe déconnecte tous les appareils.

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "imp-facturation";
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 jours, en secondes
export const MIN_PASSWORD_LENGTH = 12;

/** Mot de passe configuré, ou null si absent ou trop court (l'outil reste fermé). */
export function configuredPassword(env: Record<string, string | undefined> = process.env): string | null {
  const value = env.FACTURATION_PASSWORD?.trim() ?? "";
  return value.length >= MIN_PASSWORD_LENGTH ? value : null;
}

const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest();

/** Comparaison en temps constant (des empreintes de même longueur). */
export function passwordMatches(input: string, password: string): boolean {
  return timingSafeEqual(sha256(input), sha256(password));
}

const signingKey = (password: string) => sha256(`imp-facturation-session:${password}`);
const sign = (payload: string, password: string) =>
  createHmac("sha256", signingKey(password)).update(payload).digest("base64url");

export function createSessionToken(password: string, nowMs: number): string {
  const exp = Math.floor(nowMs / 1000) + SESSION_MAX_AGE;
  const payload = `v1.${exp}`;
  return `${payload}.${sign(payload, password)}`;
}

export function verifySessionToken(token: string | undefined, password: string, nowMs: number): boolean {
  if (!token) return false;
  const m = /^v1\.(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!m) return false;
  if (Number(m[1]) * 1000 <= nowMs) return false;
  const expected = Buffer.from(sign(`v1.${m[1]}`, password));
  const given = Buffer.from(m[2]);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

const cookieFlags = (secure: boolean) => `Path=/; HttpOnly; SameSite=Strict${secure ? "; Secure" : ""}`;

export function sessionCookie(token: string, secure: boolean): string {
  return `${SESSION_COOKIE}=${token}; Max-Age=${SESSION_MAX_AGE}; ${cookieFlags(secure)}`;
}

export function clearedSessionCookie(secure: boolean): string {
  return `${SESSION_COOKIE}=; Max-Age=0; ${cookieFlags(secure)}`;
}

/**
 * Limite les mauvais mots de passe par adresse IP. En mémoire : elle vaut pour
 * une instance du serveur, un frein de plus à côté du mot de passe long.
 */
export class AttemptLimiter {
  private failures = new Map<string, number[]>();
  private readonly max: number;
  private readonly windowMs: number;

  constructor(max = 10, windowMs = 15 * 60 * 1000) {
    this.max = max;
    this.windowMs = windowMs;
  }

  private recent(key: string, now: number): number[] {
    const list = (this.failures.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (list.length) this.failures.set(key, list);
    else this.failures.delete(key);
    return list;
  }

  blocked(key: string, now: number): boolean {
    return this.recent(key, now).length >= this.max;
  }

  fail(key: string, now: number): void {
    this.failures.set(key, [...this.recent(key, now), now]);
  }

  reset(key: string): void {
    this.failures.delete(key);
  }
}
