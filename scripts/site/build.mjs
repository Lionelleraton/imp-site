// Génère les pages publiques du site en HTML statique (français et anglais)
// et copie les polices hébergées sur le site.
// Lancer : npm run site:build
//
// Les pages sont écrites dans public/_site/ ; next.config réécrit chaque
// adresse publique vers son fichier (voir src/site/static-routes.ts).

import { mkdirSync, writeFileSync, copyFileSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { dirname, basename, join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { staticPages, STATIC_DIR } from "../../src/site/static-routes.ts";
import { renderStaticPage } from "../../src/site/html/pages.ts";
import { vcard, VCARD_PATH, VCARD_PHOTO } from "../../src/site/vcard.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const pub = (p) => join(root, "public", p);
const require = createRequire(import.meta.url);

/** Polices copiées depuis les paquets @fontsource dans public/fonts. */
export const FONT_FILES = [
  "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  "@fontsource-variable/archivo/files/archivo-latin-ext-wdth-normal.woff2",
  "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
  "@fontsource/instrument-serif/files/instrument-serif-latin-ext-400-normal.woff2",
  "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
  "@fontsource/instrument-serif/files/instrument-serif-latin-ext-400-italic.woff2",
];

// Polices : on repart d'un dossier propre pour ne garder que celles utilisées.
rmSync(pub("fonts"), { recursive: true, force: true });
mkdirSync(pub("fonts"), { recursive: true });
for (const spec of FONT_FILES) {
  copyFileSync(require.resolve(spec), pub(join("fonts", basename(spec))));
}

// Pages : on repart d'un dossier propre (une page supprimée ne reste pas en ligne).
rmSync(pub(STATIC_DIR), { recursive: true, force: true });
const pages = staticPages();
for (const page of pages) {
  const out = pub(page.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, renderStaticPage(page));
}
// Fiches contact (bouton « Enregistrer le contact »), une par langue.
const contactPhoto = readFileSync(join(root, VCARD_PHOTO)).toString("base64");
for (const lang of /** @type {const} */ (["fr", "en"])) {
  writeFileSync(pub(VCARD_PATH[lang]), vcard(lang, contactPhoto));
}
const count = (dir) =>
  readdirSync(dir, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? count(join(dir, e.name)) : 1),
    0,
  );
console.log(`${pages.length} pages générées (${count(pub(STATIC_DIR))} fichiers), 2 fiches contact et ${FONT_FILES.length} polices.`);
