// Textes du portfolio (index, pages de thème, visionneuse, appel à l'action).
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
    title: string;
    intro: [string, string];
  };
  theme: {
    photos: string;
    next: string;
    barLabel: string;
    all: string;
    enlarge: string;
  };
  viewer: { dialog: string; close: string; prev: string; next: string };
  cta: { title: string; body: string; quote: string; contact: string };
};

export const portfolio: Record<Lang, PortfolioDict> = {
  fr: {
    index: {
      metaTitle: "Portfolio photographe outdoor, sport et marques",
      metaDescription:
        "Portfolio de Lionel Jouannaud, photographe à Chamonix et Annecy : marques outdoor, biathlon, trail, événementiel, montagne et faune du massif du Mont-Blanc.",
      ogTitle: "Portfolio photo outdoor, sport et marques | InMotion Performance",
      ogDescription:
        "Marques, biathlon, trail, événementiel, montagne et faune : six séries de photos prises à Chamonix, dans le Pays du Mont-Blanc et à Annecy.",
      jsonLdName: "Portfolio InMotion Performance",
      eyebrow: "Marques · Sport · Outdoor · Événementiel",
      title: "Portfolio",
      intro: [
        "Six séries de photos prises sur le terrain, au plus près de l'action : la Coupe du monde de biathlon, les training camps, le trail, les shootings de marque, l'événementiel et la montagne.",
        "Basé entre Chamonix et Annecy, je travaille dans tout le Pays du Mont-Blanc et en Haute-Savoie pour les marques outdoor, les agences, les fédérations et les organisateurs d'événements.",
      ],
    },
    theme: {
      photos: "photos",
      next: "Thème suivant",
      barLabel: "Thèmes du portfolio",
      all: "Tous",
      enlarge: "Agrandir : ",
    },
    viewer: {
      dialog: "Photo en plein écran",
      close: "Fermer",
      prev: "Photo précédente",
      next: "Photo suivante",
    },
    cta: {
      title: "Un projet photo ?",
      body: "Campagne, événement, athlètes ou produits : estimez votre devis en une minute ou écrivez-moi directement.",
      quote: "Faire mon devis",
      contact: "Me contacter",
    },
  },
  en: {
    index: {
      metaTitle: "Outdoor, sports and brand photographer portfolio",
      metaDescription:
        "Portfolio of Lionel Jouannaud, photographer based in Chamonix and Annecy: outdoor brands, biathlon, trail running, events, mountains and wildlife of the Mont-Blanc massif.",
      ogTitle: "Outdoor, sports and brand photography portfolio | InMotion Performance",
      ogDescription:
        "Brands, biathlon, trail running, events, mountains and wildlife: six photo series shot in Chamonix, the Mont-Blanc area and Annecy.",
      jsonLdName: "InMotion Performance portfolio",
      eyebrow: "Brands · Sport · Outdoor · Events",
      title: "Portfolio",
      intro: [
        "Six photo series shot in the field, close to the action: the Biathlon World Cup, training camps, trail running, brand shoots, events and the mountains.",
        "Based between Chamonix and Annecy, I work across the Mont-Blanc area, Haute-Savoie and the French Alps for outdoor brands, agencies, federations and event organisers.",
      ],
    },
    theme: {
      photos: "photos",
      next: "Next theme",
      barLabel: "Portfolio themes",
      all: "All",
      enlarge: "Enlarge: ",
    },
    viewer: {
      dialog: "Full screen photo",
      close: "Close",
      prev: "Previous photo",
      next: "Next photo",
    },
    cta: {
      title: "A photo project?",
      body: "Campaign, event, athletes or products: get an estimate in one minute or write to me directly.",
      quote: "Get my quote",
      contact: "Contact me",
    },
  },
};
