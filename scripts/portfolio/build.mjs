// Génère les copies web du portfolio à partir des originaux de Lionel.
// Usage : npm run portfolio:build
// Entrée : scripts/portfolio/sources.json (dossier source + répartition par thème).
// Une série peut indiquer son propre dossier (« dir ») ; sinon, le dossier source commun.
// Sorties : public/portfolio/<slug>/<nn>.jpg et src/data/portfolio-photos.json.
// Les originaux ne sont jamais modifiés.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SOURCES = path.join(ROOT, "scripts/portfolio/sources.json");
const OUT_DIR = path.join(ROOT, "public/portfolio");
const OUT_JSON = path.join(ROOT, "src/data/portfolio-photos.json");

const MAX_SIDE = 2000;
const QUALITY = 82;

const sources = JSON.parse(readFileSync(SOURCES, "utf8"));
const sourceDir = process.env.PORTFOLIO_SOURCE_DIR || sources.sourceDir;
const sourcePath = (series, file) => path.join(series.dir ?? sourceDir, file);

// Vérifications avant de toucher au dossier de sortie.
const seen = new Map();
const problems = [];
for (const theme of sources.themes) {
  for (const series of theme.series) {
    for (const file of series.files) {
      const src = sourcePath(series, file);
      if (seen.has(src)) problems.push(`en double : ${file} (${seen.get(src)} et ${theme.slug})`);
      seen.set(src, theme.slug);
      if (!existsSync(src)) problems.push(`introuvable : ${src}`);
    }
  }
  const files = theme.series.flatMap((s) => s.files);
  for (const file of [theme.cover, ...theme.slides]) {
    if (!files.includes(file)) problems.push(`couverture ou diaporama hors thème : ${file} (${theme.slug})`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const toHex = ({ r, g, b }) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

rmSync(OUT_DIR, { recursive: true, force: true });
const manifest = {};
let total = 0;

for (const theme of sources.themes) {
  const dir = path.join(OUT_DIR, theme.slug);
  mkdirSync(dir, { recursive: true });
  manifest[theme.slug] = {};
  let n = 0;
  for (const series of theme.series) {
    manifest[theme.slug][series.key] = [];
    for (const file of series.files) {
      n += 1;
      const name = `${String(n).padStart(2, "0")}.jpg`;
      const { data, info } = await sharp(sourcePath(series, file))
        .rotate()
        .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
        .toColorspace("srgb")
        .jpeg({ quality: QUALITY, progressive: true, mozjpeg: true })
        .toBuffer({ resolveWithObject: true });
      writeFileSync(path.join(dir, name), data);
      // Couleur moyenne : fond affiché pendant le chargement de la photo.
      const { channels } = await sharp(data).stats();
      const [r, g, b] = channels.map((c) => c.mean);
      manifest[theme.slug][series.key].push({
        file,
        src: `/portfolio/${theme.slug}/${name}`,
        width: info.width,
        height: info.height,
        color: toHex({ r, g, b }),
      });
      total += 1;
      process.stdout.write(`\r${total} photos`);
    }
  }
}

writeFileSync(OUT_JSON, JSON.stringify(manifest, null, 2) + "\n");
console.log(`\n${total} photos écrites dans public/portfolio`);
