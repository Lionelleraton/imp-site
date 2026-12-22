// Table unique des pages du site dans les deux langues. Elle sert au bouton de
// langue, aux balises hreflang, aux URL canoniques et au plan du site.
// Ce module est importé par des composants clients : il ne doit rien importer
// de lourd (pas de données du portfolio).

import type { Lang } from "./config.ts";

export type RouteKey =
  | "home"
  | "portfolio"
  | "theme"
  | "brands"
  | "about"
  | "pricing"
  | "quote"
  | "legalNotice"
  | "terms"
  | "privacy";

/** Chemins par langue. `null` : la page n'existe qu'en français. */
export const ROUTES: Record<RouteKey, { fr: string; en: string | null }> = {
  home: { fr: "/", en: "/en" },
  portfolio: { fr: "/portfolio", en: "/en/portfolio" },
  theme: { fr: "/portfolio/[slug]", en: "/en/portfolio/[slug]" },
  brands: { fr: "/marques-et-agences", en: "/en/brands-and-agencies" },
  about: { fr: "/a-propos", en: "/en/about" },
  pricing: { fr: "/tarifs", en: "/en/pricing" },
  quote: { fr: "/devis", en: "/en/quote" },
  legalNotice: { fr: "/mentions-legales", en: null },
  terms: { fr: "/cgu", en: null },
  privacy: { fr: "/confidentialite", en: null },
};

/** Slug français du thème (identifiant stable, nom du dossier des images) vers slug anglais. */
export const THEME_SLUGS: Record<string, string> = {
  "biathlon-coupe-du-monde": "biathlon-world-cup",
  "biathlon-training-camp": "biathlon-training-camp",
  "trail-running": "trail-running",
  marques: "brands",
  evenementiel: "events",
  "montagne-faune": "mountain-wildlife",
};

const THEME_SLUGS_FR: Record<string, string> = Object.fromEntries(
  Object.entries(THEME_SLUGS).map(([fr, en]) => [en, fr]),
);

export type RouteParams = { slug?: string };

/**
 * Chemin d'une page dans une langue. Pour `theme`, `slug` est le slug français.
 * Une page sans version anglaise renvoie son chemin français.
 */
export function pathFor(key: RouteKey, lang: Lang, params: RouteParams = {}): string {
  const route = ROUTES[key];
  const pattern = (lang === "en" ? route.en : null) ?? route.fr;
  let slug = params.slug ?? "";
  if (key === "theme" && lang === "en") slug = THEME_SLUGS[slug] ?? slug;
  return pattern.replace("[slug]", slug);
}

export function langFromPath(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "fr";
}

function normalize(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0] || "/";
  return clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
}

/** Retrouve la page et ses paramètres à partir d'un chemin. */
export function matchRoute(
  pathname: string,
): { key: RouteKey; lang: Lang; params: RouteParams } | null {
  const path = normalize(pathname);
  const lang = langFromPath(path);
  for (const key of Object.keys(ROUTES) as RouteKey[]) {
    const pattern = ROUTES[key][lang];
    if (!pattern) continue;
    const regex = new RegExp(
      "^" + pattern.replace("[slug]", "([^/]+)") + "$",
    );
    const m = path.match(regex);
    if (!m) continue;
    if (key === "theme") {
      const raw = decodeURIComponent(m[1]);
      const slug = lang === "en" ? THEME_SLUGS_FR[raw] : raw in THEME_SLUGS ? raw : undefined;
      if (!slug) return null;
      return { key, lang, params: { slug } };
    }
    return { key, lang, params: {} };
  }
  return null;
}

/** Même page dans l'autre langue ; à défaut, l'accueil de la langue demandée. */
export function switchLangPath(pathname: string, to: Lang): string {
  const path = normalize(pathname);
  if (langFromPath(path) === to) return path;
  const match = matchRoute(path);
  if (!match) return ROUTES.home[to] ?? "/";
  const target = ROUTES[match.key][to];
  if (!target) return ROUTES.home[to] ?? "/";
  return pathFor(match.key, to, match.params);
}

export type Alternates = {
  canonical: string;
  languages: Partial<Record<"fr" | "en" | "x-default", string>>;
};

/** Canonique et hreflang d'une page (format `alternates` des métadonnées Next). */
export function alternatesFor(key: RouteKey, lang: Lang, params: RouteParams = {}): Alternates {
  const fr = pathFor(key, "fr", params);
  const languages: Alternates["languages"] = { fr };
  if (ROUTES[key].en) languages.en = pathFor(key, "en", params);
  languages["x-default"] = fr;
  return { canonical: pathFor(key, lang, params), languages };
}
