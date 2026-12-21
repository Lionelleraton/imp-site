// Textes de la page « À propos ».

import type { Lang } from "../config.ts";

export type AboutDict = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  role: string;
  jobTitle: string;
  portraitAlt: string;
  paragraphs: [string, string, string];
  fieldTitle: string;
  fieldItems: [string, string, string, string, string];
  referencesTitle: string;
  links: { portfolio: string; brands: string; contact: string };
};

export const about: Record<Lang, AboutDict> = {
  fr: {
    metaTitle: "À propos · Lionel Jouannaud, photographe outdoor entre Annecy et Chamonix",
    metaDescription:
      "Lionel Jouannaud a créé InMotion Performance en 2025 : photographe de sport, d'outdoor et d'événementiel entre Annecy et Chamonix, bilingue français et anglais.",
    eyebrow: "À propos",
    title: "Lionel Jouannaud",
    role: "Photographe sport, outdoor et événementiel · fondateur d'InMotion Performance",
    jobTitle: "Photographe sport, outdoor et événementiel",
    portraitAlt: "Portrait en noir et blanc de Lionel Jouannaud en montagne, appareil photo argentique autour du cou",
    paragraphs: [
      "J'ai créé InMotion Performance en 2025. Je vis entre Annecy et Chamonix et je photographie le sport, l'outdoor et l'événementiel, pour les marques, les agences, les fédérations et les organisateurs.",
      "Je parle couramment français et anglais. Je travaille donc aussi bien avec des marques françaises qu'avec des agences et des équipes venues de l'étranger.",
      "Je travaille surtout en montagne, au rythme des athlètes, avec le niveau physique et le matériel que ça demande.",
    ],
    fieldTitle: "Sur le terrain",
    fieldItems: ["Trail", "Randonnée", "Ski de randonnée", "Ski de fond", "Itinérance sur plusieurs jours"],
    referencesTitle: "Références",
    links: { portfolio: "Voir le portfolio", brands: "Marques & agences", contact: "Me contacter" },
  },
  en: {
    metaTitle: "About · Lionel Jouannaud, outdoor photographer between Annecy and Chamonix",
    metaDescription:
      "Lionel Jouannaud founded InMotion Performance in 2025: sports, outdoor and event photographer between Annecy and Chamonix in the French Alps, fluent in French and English.",
    eyebrow: "About",
    title: "Lionel Jouannaud",
    role: "Sports, outdoor and event photographer · founder of InMotion Performance",
    jobTitle: "Sports, outdoor and event photographer",
    portraitAlt: "Black and white portrait of Lionel Jouannaud in the mountains, with a film camera around the neck",
    paragraphs: [
      "I founded InMotion Performance in 2025. I live between Annecy and Chamonix and photograph sport, outdoor and events for brands, agencies, federations and organisers.",
      "I speak French and English fluently, so I work with French brands as well as with agencies and teams from abroad.",
      "Most of my work happens in the mountains, at the pace of the athletes, with the fitness and the gear it takes.",
    ],
    fieldTitle: "In the field",
    fieldItems: ["Trail running", "Hiking", "Ski touring", "Cross-country skiing", "Multi-day trekking"],
    referencesTitle: "References",
    links: { portfolio: "See the portfolio", brands: "Brands & agencies", contact: "Contact me" },
  },
};
