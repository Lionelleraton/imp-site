// Entrées du plan du site : chaque page dans ses deux langues, avec ses
// alternates (fr, en, x-default) et, pour le portfolio, toutes ses photos.

import type { MetadataRoute } from "next";
import { SITE_URL } from "../app/site-url.ts";
import { alternatesFor, pathFor, type RouteKey, type RouteParams } from "../i18n/routes.ts";
import { getPortfolioThemes } from "../data/portfolio-themes.ts";
import type { Lang } from "../i18n/config.ts";

type Entry = MetadataRoute.Sitemap[number];
type Freq = Entry["changeFrequency"];

const LANGS: Lang[] = ["fr", "en"];
const abs = (path: string) => `${SITE_URL}${path}`;

function pair(key: RouteKey, priority: number, changeFrequency: Freq, params: RouteParams = {}, images?: (lang: Lang) => string[]): Entry[] {
  const { languages } = alternatesFor(key, "fr", params);
  const alternates = {
    languages: Object.fromEntries(Object.entries(languages).map(([l, path]) => [l, abs(path as string)])),
  };
  return LANGS.map((lang) => ({
    url: abs(pathFor(key, lang, params)),
    changeFrequency: changeFrequency,
    priority,
    alternates,
    ...(images ? { images: images(lang) } : {}),
  }));
}

export function buildSitemap(): Entry[] {
  const themes = getPortfolioThemes("fr");
  const themePhotos = (key: string) => (lang: Lang) =>
    getPortfolioThemes(lang)
      .find((t) => t.key === key)!
      .series.flatMap((s) => s.photos)
      .map((p) => abs(p.src));

  return [
    ...pair("home", 1, "weekly", {}, () => [abs("/imp-images/hero-champions.jpg"), abs("/imp-images/lionel-jouannaud.jpg")]),
    ...pair("brands", 0.9, "monthly"),
    ...pair("portfolio", 0.9, "monthly", {}, (lang) => getPortfolioThemes(lang).map((t) => abs(t.cover.src))),
    ...themes.flatMap((t) => pair("theme", 0.8, "monthly", { slug: t.key }, themePhotos(t.key))),
    ...pair("pricing", 0.9, "monthly"),
    ...pair("quote", 0.8, "monthly"),
    ...pair("about", 0.7, "yearly", {}, () => [abs("/imp-images/lionel-jouannaud.jpg")]),
    ...(["legalNotice", "terms", "privacy"] as const).map((key) => ({
      url: abs(pathFor(key, "fr")),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
