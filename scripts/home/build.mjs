// Génère public/home.html (français) et public/en/home.html (anglais),
// les tailles de la photo d'accueil et les polices hébergées sur le site.
// Lancer : npm run home:build

import { mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { dirname, basename, join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { renderHome, HOME_FILES, HERO_WIDTHS, HERO_SOURCE, heroFile, FONT_FILES } from "./render.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const pub = (p) => join(root, "public", p);
const require = createRequire(import.meta.url);

// Polices : copiées depuis les paquets @fontsource.
mkdirSync(pub("fonts"), { recursive: true });
for (const spec of FONT_FILES) {
  copyFileSync(require.resolve(spec), pub(join("fonts", basename(spec))));
}

// Photo d'accueil : une taille par largeur d'écran (l'original sert de 2000 px).
for (const width of HERO_WIDTHS) {
  const out = pub(heroFile(width));
  if (existsSync(out)) continue;
  await sharp(pub(HERO_SOURCE))
    .resize({ width })
    .jpeg({ quality: 80, mozjpeg: true, progressive: true })
    .toFile(out);
}

for (const lang of ["fr", "en"]) {
  mkdirSync(dirname(HOME_FILES[lang]), { recursive: true });
  writeFileSync(HOME_FILES[lang], renderHome(lang));
  console.log(`accueil ${lang} : ${HOME_FILES[lang].replace(root, "")}`);
}
