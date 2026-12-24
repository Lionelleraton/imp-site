// Thèmes du portfolio. Les photos (dimensions, couleur) viennent de
// portfolio-photos.json, généré par `npm run portfolio:build` à partir de
// scripts/portfolio/sources.json. Les textes ci-dessous sont éditables à la main.

import photosBySlug from "./portfolio-photos.json" with { type: "json" };
import sources from "../../scripts/portfolio/sources.json" with { type: "json" };
import type { Lang } from "../i18n/config.ts";
import { THEME_SLUGS } from "../i18n/routes.ts";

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
  /** Slug français : identifiant stable du thème (dossier des images). */
  key: string;
  /** Slug de la langue de la page. */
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

type ThemeCopy = { title: string; description: string; seoSubject: string };

const COPY: Record<Lang, Record<string, ThemeCopy>> = {
  fr: {
    "biathlon-coupe-du-monde": {
      title: "Biathlon · Coupe du monde",
      description:
        "Coupe du monde du Grand-Bornand 2026, photographe accrédité : un reportage exclusif des athlètes et du staff, en course et autour de la course.",
      seoSubject: "biathlon, Coupe du monde",
    },
    "biathlon-training-camp": {
      title: "Biathlon · Training camp",
      description: "Reportages pendant les stages du Comité Mont-Blanc, dont un à Bessans aux côtés de l'équipe de France en stage : entraînements et séances de tir.",
      seoSubject: "biathlon, training camp",
    },
    "trail-running": {
      title: "Trail & Running",
      description: "Trail et running, en montagne comme en ville, de jour comme de nuit.",
      seoSubject: "trail et running",
    },
    marques: {
      title: "Marques",
      description:
        "Shootings pour Mynéral, Rossignol, Syncrom et le Nordic Monster Test avec Ravanel & Co.",
      seoSubject: "de marques outdoor",
    },
    evenementiel: {
      title: "Événementiel",
      description:
        "Le Retour des champions, avec la scène, le public et les dédicaces, et un événement de marque.",
      seoSubject: "événementiel",
    },
    "montagne-faune": {
      title: "Montagne & Faune",
      description:
        "Ski de randonnée, glaciers, nuits étoilées et bouquetins du massif du Mont-Blanc.",
      seoSubject: "montagne et faune",
    },
  },
  en: {
    "biathlon-coupe-du-monde": {
      title: "Biathlon · World Cup",
      description:
        "2026 Grand-Bornand World Cup, accredited photographer: an exclusive story of the athletes and staff, during and around the race.",
      seoSubject: "Biathlon World Cup",
    },
    "biathlon-training-camp": {
      title: "Biathlon · Training camp",
      description: "Photo stories from Comité Mont-Blanc training camps, including one in Bessans alongside the French national team: training and shooting sessions.",
      seoSubject: "Biathlon training camp",
    },
    "trail-running": {
      title: "Trail & Running",
      description: "Trail and running, in the mountains and in town, by day and by night.",
      seoSubject: "Trail running",
    },
    marques: {
      title: "Brands",
      description:
        "Shoots for Mynéral, Rossignol, Syncrom and the Nordic Monster Test with Ravanel & Co.",
      seoSubject: "Outdoor brand",
    },
    evenementiel: {
      title: "Events",
      description:
        "The Return of the champions, with the stage, the crowd and the signing sessions, and a brand event.",
      seoSubject: "Event",
    },
    "montagne-faune": {
      title: "Mountain & Wildlife",
      description: "Ski touring, glaciers, starry nights and ibex in the Mont-Blanc massif.",
      seoSubject: "Mountain and wildlife",
    },
  },
};

/** Titres des séries. `shoot` : séance pour une marque (texte alternatif « Shooting X, photo n »). */
const SERIES: Record<string, { title: Record<Lang, string>; shoot: boolean }> = {
  myneral: { title: { fr: "Mynéral", en: "Mynéral" }, shoot: true },
  rossignol: { title: { fr: "Rossignol", en: "Rossignol" }, shoot: true },
  syncrom: { title: { fr: "Syncrom", en: "Syncrom" }, shoot: true },
  "nordic-monster-test": { title: { fr: "Nordic Monster Test", en: "Nordic Monster Test" }, shoot: true },
  "retour-des-champions": {
    title: { fr: "Retour des champions", en: "Return of the champions" },
    shoot: false,
  },
  "evenement-de-marque": { title: { fr: "Événement de marque", en: "Brand event" }, shoot: false },
};

const TEXT: Record<
  Lang,
  {
    alt: (subject: string, n: number, shoot: boolean) => string;
    seoTitle: (subject: string) => string;
    seoDescription: (description: string) => string;
  }
> = {
  fr: {
    alt: (subject, n, shoot) => (shoot ? `Shooting ${subject}, photo ${n}` : `${subject}, photo ${n}`),
    seoTitle: (subject) => `Photographe ${subject} | InMotion Performance`,
    seoDescription: (d) => `${d} Photographe basé à Chamonix Mont-Blanc, partout dans le monde.`,
  },
  en: {
    alt: (subject, n, shoot) => (shoot ? `${subject} shoot, photo ${n}` : `${subject}, photo ${n}`),
    seoTitle: (subject) => `${subject} photographer | InMotion Performance`,
    seoDescription: (d) => `${d} Photographer based in Chamonix Mont-Blanc, working worldwide.`,
  },
};

const manifest = photosBySlug as Record<string, Record<string, RawPhoto[]>>;

function buildTheme(
  lang: Lang,
  source: (typeof sources.themes)[number],
  index: number,
): PortfolioTheme {
  const copy = COPY[lang][source.slug];
  const text = TEXT[lang];
  const bySeries = manifest[source.slug];
  const byFile = new Map<string, PortfolioPhoto>();

  const series: PortfolioSeries[] = source.series.map(({ key }) => {
    const known = SERIES[key];
    const title = known?.title[lang] ?? null;
    const photos = bySeries[key].map((raw, i) => {
      const photo: PortfolioPhoto = {
        src: raw.src,
        width: raw.width,
        height: raw.height,
        color: raw.color,
        alt: text.alt(title ?? copy.title, i + 1, known?.shoot ?? false),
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
    key: source.slug,
    slug: lang === "en" ? (THEME_SLUGS[source.slug] ?? source.slug) : source.slug,
    number: String(index + 1).padStart(2, "0"),
    title: copy.title,
    description: copy.description,
    seoTitle: text.seoTitle(copy.seoSubject),
    seoDescription: text.seoDescription(copy.description),
    cover: pick(source.cover),
    slides: source.slides.map(pick),
    series,
    photos: series.flatMap((s) => s.photos),
  };
}

const THEMES_BY_LANG: Record<Lang, PortfolioTheme[]> = {
  fr: sources.themes.map((source, i) => buildTheme("fr", source, i)),
  en: sources.themes.map((source, i) => buildTheme("en", source, i)),
};

/** Thèmes dans une langue ; `slug` est le slug de cette langue, `key` le slug français. */
export function getPortfolioThemes(lang: Lang): PortfolioTheme[] {
  return THEMES_BY_LANG[lang];
}

/** Thèmes en français (compatibilité). */
export const PORTFOLIO_THEMES: PortfolioTheme[] = THEMES_BY_LANG.fr;

export function getTheme(slug: string, lang: Lang = "fr"): PortfolioTheme | undefined {
  return THEMES_BY_LANG[lang].find((t) => t.slug === slug);
}

export function getNextTheme(slug: string, lang: Lang = "fr"): PortfolioTheme {
  const themes = THEMES_BY_LANG[lang];
  const i = themes.findIndex((t) => t.slug === slug);
  return themes[(i + 1) % themes.length];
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
