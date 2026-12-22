// Textes du portfolio (index et pages de thème).
// Les titres et descriptions des thèmes vivent dans src/data/portfolio-themes.ts.

import type { Lang } from "../config.ts";

export type PortfolioDict = {
  index: {
    metaTitle: string;
    metaDescription: string;
    ogTitle: string;
    ogDescription: string;
    jsonLdName: string;
    eyebrow: string;
    titleHtml: string;
    intro: [string, string];
    themesLabel: string;
  };
  theme: {
    photos: string;
    next: string;
    barLabel: string;
    enlarge: string;
  };
};

export const portfolio: Record<Lang, PortfolioDict> = {
  fr: {
    index: {
      metaTitle: "Portfolio photographe outdoor, sport et marques",
      metaDescription:
        "Portfolio de Lionel Jouannaud, photographe basé à Chamonix Mont-Blanc : Coupe du monde de biathlon, training camps, trail, marques outdoor, événementiel, montagne et faune.",
      ogTitle: "Portfolio photo outdoor, sport et marques | InMotion Performance",
      ogDescription:
        "Biathlon, trail, marques, événementiel, montagne et faune : six séries de photos prises sur le terrain, au plus près de l'action.",
      jsonLdName: "Portfolio InMotion Performance",
      eyebrow: "Portfolio",
      titleHtml: "Le travail, <em>par thème</em>",
      intro: [
        "Six séries de photos prises sur le terrain, au plus près de l'action : la Coupe du monde de biathlon, les training camps, le trail, les shootings de marque, l'événementiel et la montagne.",
        "Basé à Chamonix Mont-Blanc, je photographie partout dans le monde pour les marques outdoor, les agences, les fédérations et les organisateurs d'événements.",
      ],
      themesLabel: "Les six thèmes",
    },
    theme: {
      photos: "photos",
      next: "Thème suivant",
      barLabel: "Thèmes du portfolio",
      enlarge: "Agrandir la photo {n}",
    },
  },
  en: {
    index: {
      metaTitle: "Outdoor, sports and brand photographer portfolio",
      metaDescription:
        "Portfolio of Lionel Jouannaud, photographer based in Chamonix Mont-Blanc: Biathlon World Cup, training camps, trail running, outdoor brands, events, mountains and wildlife.",
      ogTitle: "Outdoor, sports and brand photography portfolio | InMotion Performance",
      ogDescription:
        "Biathlon, trail running, brands, events, mountains and wildlife: six photo series shot in the field, close to the action.",
      jsonLdName: "InMotion Performance portfolio",
      eyebrow: "Portfolio",
      titleHtml: "The work, <em>by theme</em>",
      intro: [
        "Six photo series shot in the field, close to the action: the Biathlon World Cup, training camps, trail running, brand shoots, events and the mountains.",
        "Based in Chamonix Mont-Blanc, I photograph all over the world for outdoor brands, agencies, federations and event organisers.",
      ],
      themesLabel: "The six themes",
    },
    theme: {
      photos: "photos",
      next: "Next theme",
      barLabel: "Portfolio themes",
      enlarge: "Enlarge photo {n}",
    },
  },
};
