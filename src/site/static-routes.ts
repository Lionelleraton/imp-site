// Pages publiques servies en HTML statique (générées par `npm run site:build`).
// Source unique : le générateur écrit chaque page dans `file`, et next.config
// réécrit l'adresse publique `path` vers ce fichier. Module léger (pas de
// données du portfolio) pour pouvoir être importé par next.config.

import type { Lang } from "../i18n/config.ts";
import { pathFor, THEME_SLUGS } from "../i18n/routes.ts";

export type StaticKey = "home" | "portfolio" | "theme" | "brands" | "about" | "pricing" | "quote";

export type StaticPage = {
  key: StaticKey;
  lang: Lang;
  /** Slug français du thème (pages de thème uniquement). */
  slug?: string;
  /** Adresse publique, par exemple /en/pricing. */
  path: string;
  /** Fichier servi, relatif à public/, par exemple /_site/en/pricing.html. */
  file: string;
};

/** Dossier des pages générées, dans public/. */
export const STATIC_DIR = "/_site";

const NAMES: Record<Exclude<StaticKey, "theme">, string> = {
  home: "home",
  portfolio: "portfolio",
  brands: "brands",
  about: "about",
  pricing: "pricing",
  quote: "quote",
};

export function staticPages(): StaticPage[] {
  const pages: StaticPage[] = [];
  for (const lang of ["fr", "en"] as const) {
    for (const key of Object.keys(NAMES) as (keyof typeof NAMES)[]) {
      pages.push({ key, lang, path: pathFor(key, lang), file: `${STATIC_DIR}/${lang}/${NAMES[key]}.html` });
    }
    for (const frSlug of Object.keys(THEME_SLUGS)) {
      const slug = lang === "fr" ? frSlug : THEME_SLUGS[frSlug];
      pages.push({
        key: "theme",
        lang,
        slug: frSlug,
        path: pathFor("theme", lang, { slug: frSlug }),
        file: `${STATIC_DIR}/${lang}/portfolio/${slug}.html`,
      });
    }
  }
  return pages;
}

/** Réécritures pour next.config : adresse publique vers fichier généré. */
export function staticRewrites(): { source: string; destination: string }[] {
  return staticPages().map((p) => ({ source: p.path, destination: p.file }));
}
