// Fiche contact (.vcf) de Lionel Jouannaud. Un appui sur « Enregistrer le
// contact » l'ouvre dans l'app Contacts du téléphone (iPhone et Android).
// Les fichiers public/lionel-jouannaud*.vcf sont écrits par npm run site:build.
//
// vCard 3.0 : la version que l'iPhone et Android lisent le mieux.
// La photo est un carré de 256 px tiré du portrait du site
// (public/imp-images/lionel-jouannaud.jpg, recadré sur le visage).

import type { Lang } from "../i18n/config.ts";
import { SITE_URL } from "../app/site-url.ts";
import { CONTACT } from "./contact.ts";

export const VCARD_PATH: Record<Lang, string> = {
  fr: "/lionel-jouannaud.vcf",
  en: "/lionel-jouannaud-en.vcf",
};

/** Photo du contact, chemin depuis la racine du projet. */
export const VCARD_PHOTO = "public/imp-images/lionel-jouannaud-contact.jpg";

const TEXT: Record<Lang, { title: string; url: string; note: string }> = {
  fr: {
    title: "Photographe sport et outdoor",
    url: SITE_URL,
    note: "Photographe sport, outdoor et événementiel basé à Chamonix Mont-Blanc. Je photographie partout dans le monde, en français et en anglais.",
  },
  en: {
    title: "Sports and outdoor photographer",
    url: `${SITE_URL}/en`,
    note: "Sports, outdoor and event photographer based in Chamonix Mont-Blanc. I photograph all over the world, in French and English.",
  },
};

/** Échappe une valeur texte (virgule, point-virgule, antislash, retour à la ligne). */
function value(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Plie une ligne à 75 octets (RFC 2426), sans couper un caractère accentué. */
function fold(line: string): string {
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char);
    const max = parts.length === 0 ? 75 : 74; // les lignes suivantes commencent par une espace
    if (bytes + size > max) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

/** La fiche contact, `photo` en base64 (JPEG). */
export function vcard(lang: Lang, photo: string): string {
  const t = TEXT[lang];
  const a = CONTACT.address;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Jouannaud;Lionel;;;",
    `FN:${value(CONTACT.founder)}`,
    `ORG:${value(CONTACT.company)}`,
    `TITLE:${value(t.title)}`,
    `TEL;TYPE=CELL,VOICE:${CONTACT.phoneE164}`,
    `EMAIL;TYPE=INTERNET:${CONTACT.email}`,
    `URL:${t.url}`,
    `X-SOCIALPROFILE;TYPE=instagram:${CONTACT.instagramUrl}`,
    // Ville seulement : pas besoin de la rue pour joindre Lionel.
    `ADR;TYPE=WORK:;;;${value(a.locality)};${value(a.region)};${a.postalCode};France`,
    `NOTE:${value(t.note)}`,
    `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
    "END:VCARD",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
