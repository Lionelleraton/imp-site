// Textes de la page « À propos ».
// Les champs « Html » contiennent un <em> pour la partie en italique fine.

import type { Lang } from "../config.ts";

type Six<T> = [T, T, T, T, T, T];

export type AboutDict = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  titleHtml: string;
  role: string;
  jobTitle: string;
  portraitAlt: string;
  facts: {
    basedK: string;
    basedV: string;
    fieldK: string;
    fieldV: string;
    langK: string;
    langV: string;
    sinceK: string;
  };
  proseLabel: string;
  paragraphs: [string, string, string, string, string];
  field: { label: string; titleHtml: string; alt: string; items: Six<string> };
  referencesLabel: string;
  links: { portfolio: string; brands: string };
};

export const about: Record<Lang, AboutDict> = {
  fr: {
    metaTitle: "À propos · Lionel Jouannaud, photographe outdoor à Chamonix Mont-Blanc",
    metaDescription:
      "Lionel Jouannaud a créé InMotion Performance en 2025 : photographe de sport, d'outdoor et d'événementiel basé à Chamonix Mont-Blanc, partout dans le monde, bilingue français et anglais.",
    eyebrow: "À propos",
    titleHtml: "Lionel <em>Jouannaud</em>",
    role: "Photographe sport, outdoor et événementiel · fondateur d'InMotion Performance",
    jobTitle: "Photographe sport, outdoor et événementiel",
    portraitAlt: "Portrait en noir et blanc de Lionel Jouannaud en montagne, appareil photo argentique autour du cou",
    facts: {
      basedK: "Basé à",
      basedV: "Chamonix Mont-Blanc",
      fieldK: "Terrain",
      fieldV: "Partout dans le monde",
      langK: "Langues",
      langV: "Français, anglais courant",
      sinceK: "Depuis",
    },
    proseLabel: "Parcours",
    paragraphs: [
      "Je photographie le sport, l'outdoor et l'événementiel depuis 2022, et j'ai créé InMotion Performance en 2025. Je suis basé à Chamonix Mont-Blanc et je photographie partout dans le monde, pour les marques, les agences, les fédérations et les organisateurs.",
      "En 2026, j'étais photographe accrédité de l'équipe de Grande-Bretagne (British Biathlon) à la Coupe du monde de biathlon du Grand-Bornand, pour photographier ses athlètes. Je fais aussi de nombreux reportages pendant les stages du Comité Mont-Blanc, dont un à Bessans en même temps que l'équipe de France. Des biathlètes de l'équipe de France et de jeunes athlètes français reprennent mes photos sur leurs comptes.",
      "En 2026 également, j'ai photographié le Retour des champions à Chamonix, l'accueil des athlètes chamoniards de retour des Jeux olympiques. Plusieurs de ces photos sont parues dans Pulsation, le magazine de la ville de Chamonix. Côté marques, j'ai travaillé pour Rossignol, Mynéral, Shokz avec Püls Agency, Moov 360, Syncrom et le Nordic Monster Test avec Ravanel & Co.",
      "Je parle couramment français et anglais. Je travaille donc aussi bien avec des marques françaises qu'avec des agences et des équipes venues de l'étranger.",
      "Je travaille là où l'on me demande, en montagne comme ailleurs, avec le niveau physique et le matériel que ça demande.",
    ],
    field: {
      label: "Sur le terrain",
      titleHtml: "Au rythme <em>du terrain</em>",
      alt: "Skieur de randonnée sur une arête en haute montagne",
      items: ["Trail", "Randonnée", "Ski de fond", "Ski de randonnée", "Escalade", "Itinérance sur plusieurs jours"],
    },
    referencesLabel: "Références",
    links: { portfolio: "Voir le portfolio", brands: "Marques & agences" },
  },
  en: {
    metaTitle: "About · Lionel Jouannaud, outdoor photographer in Chamonix Mont-Blanc",
    metaDescription:
      "Lionel Jouannaud founded InMotion Performance in 2025: sports, outdoor and event photographer based in Chamonix Mont-Blanc and working worldwide, fluent in French and English.",
    eyebrow: "About",
    titleHtml: "Lionel <em>Jouannaud</em>",
    role: "Sports, outdoor and event photographer · founder of InMotion Performance",
    jobTitle: "Sports, outdoor and event photographer",
    portraitAlt: "Black and white portrait of Lionel Jouannaud in the mountains, with a film camera around the neck",
    facts: {
      basedK: "Based in",
      basedV: "Chamonix Mont-Blanc",
      fieldK: "Field",
      fieldV: "Worldwide",
      langK: "Languages",
      langV: "English and French, fluent",
      sinceK: "Since",
    },
    proseLabel: "Background",
    paragraphs: [
      "I have been photographing sport, outdoor and events since 2022, and I founded InMotion Performance in 2025. I am based in Chamonix Mont-Blanc and I photograph all over the world, for brands, agencies, federations and organisers.",
      "In 2026, I was an accredited photographer for the Great Britain team (British Biathlon) at the Biathlon World Cup in Le Grand-Bornand, photographing its athletes. I also shoot many photo stories at Comité Mont-Blanc training camps, including one in Bessans at the same time as the French national team. French national team biathletes and young French athletes share my photos on their accounts.",
      "Also in 2026, I photographed the Return of the Champions in Chamonix, the homecoming of the Chamonix athletes after the Olympic Games. Several of these photos were published in Pulsation, the town of Chamonix magazine. On the brand side, I have worked for Rossignol, Mynéral, Shokz with Püls Agency, Moov 360, Syncrom and the Nordic Monster Test with Ravanel & Co.",
      "I speak French and English fluently, so I work with French brands as well as with agencies and teams from abroad.",
      "I work wherever I am needed, in the mountains or anywhere else, with the fitness and the gear it takes.",
    ],
    field: {
      label: "In the field",
      titleHtml: "At the pace <em>of the terrain</em>",
      alt: "Ski tourer on a high mountain ridge",
      items: ["Trail running", "Hiking", "Cross-country skiing", "Ski touring", "Climbing", "Multi-day trekking"],
    },
    referencesLabel: "References",
    links: { portfolio: "See the portfolio", brands: "Brands & agencies" },
  },
};
