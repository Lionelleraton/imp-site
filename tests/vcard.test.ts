// Fiche contact (.vcf) : un appui sur « Enregistrer le contact » l'ouvre
// dans l'app Contacts du téléphone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { vcard, VCARD_PATH, VCARD_PHOTO } from "../src/site/vcard.ts";

const unfold = (v: string) => v.replace(/\r\n /g, "");

test("contact card: name, company, phone, email, site, Instagram, city and photo, in both languages", () => {
  for (const lang of ["fr", "en"] as const) {
    const v = unfold(vcard(lang, "QUJD"));
    assert.ok(v.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n"), lang);
    assert.ok(v.endsWith("END:VCARD\r\n"), lang);
    for (const line of [
      "N:Jouannaud;Lionel;;;",
      "FN:Lionel Jouannaud",
      "ORG:InMotion Performance",
      "TEL;TYPE=CELL,VOICE:+33665620084",
      "EMAIL;TYPE=INTERNET:lioneljouannaud@gmail.com",
      "X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/lionel_jouannaud/",
      "ADR;TYPE=WORK:;;;Chamonix-Mont-Blanc;Haute-Savoie;74400;France",
      "PHOTO;ENCODING=b;TYPE=JPEG:QUJD",
    ]) {
      assert.ok(v.includes(`\r\n${line}\r\n`), `${lang}: ${line}`);
    }
  }
  assert.ok(unfold(vcard("fr", "x")).includes("\r\nTITLE:Photographe sport et outdoor\r\n"));
  assert.ok(unfold(vcard("fr", "x")).includes("\r\nURL:https://www.inmotionperformance.com\r\n"));
  assert.ok(unfold(vcard("en", "x")).includes("\r\nTITLE:Sports and outdoor photographer\r\n"));
  assert.ok(unfold(vcard("en", "x")).includes("\r\nURL:https://www.inmotionperformance.com/en\r\n"));
});

test("contact card lines: CRLF only, at most 75 bytes, accents never cut in half", () => {
  const photo = "A".repeat(5000);
  const v = vcard("fr", photo);
  assert.ok(!/[^\r]\n/.test(v), "bare LF");
  for (const line of v.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(!v.includes("\uFFFD"));
  assert.ok(unfold(v).includes(`PHOTO;ENCODING=b;TYPE=JPEG:${photo}\r\n`));
  assert.match(unfold(v), /\r\nNOTE:Photographe sport\\, outdoor et événementiel basé à Chamonix/);
});

test("the committed contact cards are the generator's output, with a light photo", () => {
  assert.ok(statSync(VCARD_PHOTO).size < 30_000, "photo too heavy for a contact card");
  const photo = readFileSync(VCARD_PHOTO).toString("base64");
  for (const lang of ["fr", "en"] as const) {
    assert.equal(readFileSync(`public${VCARD_PATH[lang]}`, "utf8"), vcard(lang, photo), `run npm run site:build (${lang})`);
  }
});
