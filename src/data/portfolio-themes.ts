// Thèmes du portfolio. Les photos (dimensions, couleur) viennent de
// portfolio-photos.json, généré par `npm run portfolio:build` à partir de
// scripts/portfolio/sources.json. Les textes ci-dessous sont éditables à la main.

import photosBySlug from "./portfolio-photos.json" with { type: "json" };
import sources from "../../scripts/portfolio/sources.json" with { type: "json" };

export type PortfolioPhoto = {
  src: string;
  width: number;
  height: number;
  color: string;
  alt: string;
};

export type PortfolioSeries = {
  key: string;
  title: string | null;
  photos: PortfolioPhoto[];
};

export type PortfolioTheme = {
  slug: string;
  number: string;
  title: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  cover: PortfolioPhoto;
  slides: PortfolioPhoto[];
  series: PortfolioSeries[];
  photos: PortfolioPhoto[];
};

type RawPhoto = { file: string; src: string; width: number; height: number; color: string };

const COPY: Record<string, { title: string; description: string; seoSubject: string }> = {
  "biathlon-coupe-du-monde": {
    title: "Biathlon · Coupe du monde",
    description:
      "La Coupe du monde du Grand-Bornand au plus près des athlètes : vitesse, tir, public et podiums.",
    seoSubject: "biathlon, Coupe du monde",
  },
  "biathlon-equipe-de-france": {
    title: "Biathlon · Équipe de France",
    description: "Stages et sélections de l'équipe de France à Bessans, entraînements au tir.",
    seoSubject: "biathlon, équipe de France",
  },
  "trail-running": {
    title: "Trail & Running",
    description: "Courses en montagne, UTMB et événements running, de jour comme de nuit.",
    seoSubject: "trail et running",
  },
  marques: {
    title: "Marques",
    description:
      "Shootings pour Mynéral, Rossignol, Syncrom et Nordic Monster Test, produits portés sur le terrain.",
    seoSubject: "de marques outdoor",
  },
  evenementiel: {
    title: "Événementiel",
    description: "Retour des champions : la scène, le public et les dédicaces.",
    seoSubject: "événementiel",
  },
  "montagne-faune": {
    title: "Montagne & Faune",
    description:
      "Ski de randonnée, glaciers, nuits étoilées et bouquetins du massif du Mont-Blanc.",
    seoSubject: "montagne et faune",
  },
};

const SERIES_TITLES: Record<string, string> = {
  myneral: "Mynéral",
  rossignol: "Rossignol",
  syncrom: "Syncrom",
  "nordic-monster-test": "Nordic Monster Test",
};

const manifest = photosBySlug as Record<string, Record<string, RawPhoto[]>>;

function buildTheme(
  source: (typeof sources.themes)[number],
  index: number,
): PortfolioTheme {
  const copy = COPY[source.slug];
  const bySeries = manifest[source.slug];
  const byFile = new Map<string, PortfolioPhoto>();

  const series: PortfolioSeries[] = source.series.map(({ key }) => {
    const title = SERIES_TITLES[key] ?? null;
    const photos = bySeries[key].map((raw, i) => {
      const photo: PortfolioPhoto = {
        src: raw.src,
        width: raw.width,
        height: raw.height,
        color: raw.color,
        alt: title ? `Shooting ${title}, photo ${i + 1}` : `${copy.title}, photo ${i + 1}`,
      };
      byFile.set(raw.file, photo);
      return photo;
    });
    return { key, title, photos };
  });

  const pick = (file: string) => {
    const photo = byFile.get(file);
    if (!photo) throw new Error(`Photo absente du thème ${source.slug} : ${file}`);
    return photo;
  };

  return {
    slug: source.slug,
    number: String(index + 1).padStart(2, "0"),
    title: copy.title,
    description: copy.description,
    seoTitle: `Photographe ${copy.seoSubject} | InMotion Performance`,
    seoDescription: `${copy.description} Photographe basé à Chamonix et Annecy.`,
    cover: pick(source.cover),
    slides: source.slides.map(pick),
    series,
    photos: series.flatMap((s) => s.photos),
  };
}

export const PORTFOLIO_THEMES: PortfolioTheme[] = sources.themes.map(buildTheme);

export function getTheme(slug: string): PortfolioTheme | undefined {
  return PORTFOLIO_THEMES.find((t) => t.slug === slug);
}

export function getNextTheme(slug: string): PortfolioTheme {
  const i = PORTFOLIO_THEMES.findIndex((t) => t.slug === slug);
  return PORTFOLIO_THEMES[(i + 1) % PORTFOLIO_THEMES.length];
}

/** Anciennes ancres de l'ancien portfolio (`/portfolio#trail`, etc.). */
export const LEGACY_HASH_TO_THEME: Record<string, string> = {
  trail: "trail-running",
  ski: "montagne-faune",
  evenement: "evenementiel",
  marque: "marques",
  paysage: "montagne-faune",
  voyage: "montagne-faune",
  nuit: "montagne-faune",
  faune: "montagne-faune",
};
