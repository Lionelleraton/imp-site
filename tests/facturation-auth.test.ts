import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AttemptLimiter,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  clearedSessionCookie,
  configuredPassword,
  createSessionToken,
  passwordMatches,
  readCookie,
  sessionCookie,
  verifySessionToken,
} from "../src/lib/facturation/auth.ts";
import { facturationHandlers } from "../src/lib/facturation/handlers.ts";
import { emptyDoc } from "../src/lib/facturation/document.ts";

const PASSWORD = "un-mot-de-passe-de-test-assez-long";
const NOW = Date.UTC(2026, 11, 30, 12);

test("the tool stays closed without a long enough password", () => {
  assert.equal(configuredPassword({}), null);
  assert.equal(configuredPassword({ FACTURATION_PASSWORD: "court" }), null);
  assert.equal(configuredPassword({ FACTURATION_PASSWORD: "  onze-lettr  " }), null);
  assert.equal(configuredPassword({ FACTURATION_PASSWORD: ` ${PASSWORD}\n` }), PASSWORD);
});

test("password check", () => {
  assert.equal(passwordMatches(PASSWORD, PASSWORD), true);
  assert.equal(passwordMatches("autre chose", PASSWORD), false);
  assert.equal(passwordMatches("", PASSWORD), false);
});

test("a session token is accepted until it expires", () => {
  const token = createSessionToken(PASSWORD, NOW);
  assert.equal(verifySessionToken(token, PASSWORD, NOW), true);
  assert.equal(verifySessionToken(token, PASSWORD, NOW + (SESSION_MAX_AGE - 60) * 1000), true);
  assert.equal(verifySessionToken(token, PASSWORD, NOW + (SESSION_MAX_AGE + 60) * 1000), false);
});

test("a forged or foreign session token is refused", () => {
  const token = createSessionToken(PASSWORD, NOW);
  const [v, exp, sig] = token.split(".");
  assert.equal(verifySessionToken(`${v}.${Number(exp) + 999999}.${sig}`, PASSWORD, NOW), false);
  assert.equal(verifySessionToken(`${v}.${exp}.${sig.slice(0, -2)}xx`, PASSWORD, NOW), false);
  assert.equal(verifySessionToken(token, "un-autre-mot-de-passe-long", NOW), false, "changing the password signs everyone out");
  assert.equal(verifySessionToken("n'importe quoi", PASSWORD, NOW), false);
  assert.equal(verifySessionToken(undefined, PASSWORD, NOW), false);
});

test("reading the session cookie from the request", () => {
  assert.equal(readCookie(`a=1; ${SESSION_COOKIE}=abc.def; b=2`, SESSION_COOKIE), "abc.def");
  assert.equal(readCookie("a=1", SESSION_COOKIE), undefined);
  assert.equal(readCookie(null, SESSION_COOKIE), undefined);
});

test("the session cookie is locked down", () => {
  const c = sessionCookie("tok", true);
  for (const part of [`${SESSION_COOKIE}=tok`, "HttpOnly", "SameSite=Strict", "Path=/", `Max-Age=${SESSION_MAX_AGE}`, "Secure"]) {
    assert.ok(c.includes(part), `missing ${part} in ${c}`);
  }
  assert.ok(!sessionCookie("tok", false).includes("Secure"), "no Secure flag on http://localhost");
  assert.ok(clearedSessionCookie(true).includes("Max-Age=0"));
});

test("too many wrong passwords block the address for a while", () => {
  const limiter = new AttemptLimiter(3, 60_000);
  for (let i = 0; i < 3; i++) limiter.fail("1.2.3.4", NOW);
  assert.equal(limiter.blocked("1.2.3.4", NOW), true);
  assert.equal(limiter.blocked("5.6.7.8", NOW), false);
  assert.equal(limiter.blocked("1.2.3.4", NOW + 61_000), false);
  limiter.fail("9.9.9.9", NOW);
  limiter.reset("9.9.9.9");
  assert.equal(limiter.blocked("9.9.9.9", NOW), false);
});

// ── Routes ──

function handlers(password: string | null = PASSWORD, max = 10) {
  return facturationHandlers({
    password: () => password,
    now: () => NOW,
    delay: async () => {},
    secure: true,
    limiter: new AttemptLimiter(max, 15 * 60_000),
  });
}

const login = (password: string, ip = "1.2.3.4") =>
  new Request("https://www.inmotionperformance.com/api/facturation/session", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ password }),
  });

test("login: refused while the password is not set up", async () => {
  const res = await handlers(null).login(login(PASSWORD));
  assert.equal(res.status, 503);
  assert.equal(res.headers.get("set-cookie"), null);
});

test("login: a wrong password gets no cookie", async () => {
  const res = await handlers().login(login("mauvais"));
  assert.equal(res.status, 401);
  assert.equal(res.headers.get("set-cookie"), null);
});

test("login: the right password opens a session", async () => {
  const res = await handlers().login(login(PASSWORD));
  assert.equal(res.status, 200);
  const cookie = res.headers.get("set-cookie") ?? "";
  const token = readCookie(cookie.split(";")[0], SESSION_COOKIE);
  assert.equal(verifySessionToken(token, PASSWORD, NOW), true);
  assert.equal(res.headers.get("cache-control"), "no-store");
});

test("login: blocked after too many failures, even with the right password", async () => {
  const h = handlers(PASSWORD, 3);
  for (let i = 0; i < 3; i++) await h.login(login("mauvais"));
  assert.equal((await h.login(login(PASSWORD))).status, 429);
  assert.equal((await h.login(login(PASSWORD, "5.6.7.8"))).status, 200, "other addresses are not affected");
});

test("logout clears the cookie", () => {
  const res = handlers().logout();
  assert.equal(res.status, 200);
  assert.ok((res.headers.get("set-cookie") ?? "").includes("Max-Age=0"));
});

const validDoc = () => ({
  ...emptyDoc("devis", "fr", "2026-12-30"),
  number: "1203",
  client: { name: "Rossignol Chamonix", contact: "", address: "", email: "", phone: "" },
  lines: [{ description: "Journée photo", detail: "", qty: 1, unitPrice: 750 }],
});

const pdfRequest = (body: unknown, cookie?: string) =>
  new Request("https://www.inmotionperformance.com/api/facturation/pdf", {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const goodCookie = () => `${SESSION_COOKIE}=${createSessionToken(PASSWORD, NOW)}`;

test("PDF: refused without a session", async () => {
  assert.equal((await handlers().pdf(pdfRequest(validDoc()))).status, 401);
  assert.equal((await handlers().pdf(pdfRequest(validDoc(), `${SESSION_COOKIE}=v1.9999999999.faux`))).status, 401);
});

test("PDF: refused when the password is not set up, even with an old cookie", async () => {
  assert.equal((await handlers(null).pdf(pdfRequest(validDoc(), goodCookie()))).status, 401);
});

test("PDF: an invalid document gets a readable error", async () => {
  const res = await handlers().pdf(pdfRequest({ ...validDoc(), lines: [] }, goodCookie()));
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /au moins une ligne/);
  assert.equal((await handlers().pdf(pdfRequest("{pas du json", goodCookie()))).status, 400);
});

test("PDF: a valid document comes back as a PDF file named like the IMP ones", async () => {
  const res = await handlers().pdf(pdfRequest(validDoc(), goodCookie()));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/pdf");
  assert.equal(res.headers.get("cache-control"), "no-store");
  const disposition = res.headers.get("content-disposition") ?? "";
  assert.ok(disposition.startsWith("attachment;"));
  assert.ok(disposition.includes(`filename*=UTF-8''${encodeURIComponent("Devis N°1203 - Rossignol Chamonix - InMotion Performance.pdf")}`), disposition);
  const bytes = new Uint8Array(await res.arrayBuffer());
  assert.equal(Buffer.from(bytes.slice(0, 5)).toString(), "%PDF-");
});

test("PDF: an oversized request is refused", async () => {
  const res = await handlers().pdf(pdfRequest("x".repeat(300_000), goodCookie()));
  assert.equal(res.status, 413);
});
