// Textes de l'accueil. Les champs « Html » contiennent un <em> pour la partie
// en italique fine. `{count}` et `{n}` sont remplacés par le générateur.

import type { Lang } from "../config.ts";

type Offer = { title: string; body: string; refs: string; alt: string };

export type HomeDict = {
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  hero: {
    kicker: string;
    line1: string;
    line2Html: string;
    side: string;
    quote: string;
    portfolio: string;
    alts: [string, string, string];
  };
  proof: {
    label: string;
    worldCupK: string;
    worldCupV: string;
    pubK: string;
    pubV: string;
    pubLink: string;
    pubAria: string;
    athletesK: string;
    athletesV: string;
  };
  portfolio: { label: string; titleHtml: string; sub: string; more: string };
  feature: {
    label: string;
    titleHtml: string;
    text: string;
    button: string;
    region: string;
    prev: string;
    next: string;
    hint: string;
    enlarge: string;
    alts: string[];
  };
  field: {
    label: string;
    titleHtml: string;
    lead: string;
    alt: string;
    items: [string, string, string, string, string, string];
  };
  offers: { label: string; titleHtml: string; doneFor: string; more: string; items: [Offer, Offer, Offer] };
  about: {
    label: string;
    titleHtml: string;
    lead: string;
    basedK: string;
    basedV: string;
    fieldK: string;
    fieldV: string;
    langK: string;
    langV: string;
    mapLabel: string;
    mapOpen: string;
    mapHint: string;
  };
};

export const home: Record<Lang, HomeDict> = {
  fr: {
    meta: {
      title: "Lionel Jouannaud, photographe sport et outdoor à Chamonix Mont-Blanc | InMotion Performance",
      description:
        "Lionel Jouannaud, photographe outdoor, sport et événementiel basé à Chamonix Mont-Blanc, partout dans le monde. Campagnes de marque, athlètes en action, produits en conditions réelles, courses et événements. Bilingue français et anglais.",
      ogTitle: "Lionel Jouannaud, photographe sport et outdoor pour les marques, Chamonix Mont-Blanc | InMotion Performance",
      ogDescription:
        "Campagnes, athlètes, produits, courses et événements. Basé à Chamonix Mont-Blanc, je photographie partout dans le monde.",
    },
    hero: {
      kicker: "Photographe sport et outdoor · Chamonix Mont-Blanc",
      line1: "Au plus près",
      line2Html: "de <em>l'action</em>",
      side: "Je suis Lionel Jouannaud, photographe basé à Chamonix Mont-Blanc. Je photographie le sport partout dans le monde, pour les marques outdoor, les agences et les événements.",
      quote: "Estimer mon devis",
      portfolio: "Voir le portfolio",
      alts: [
        "Biathlète brandissant ses skis après la course",
        "Biathlètes à l'arrivée, drapeau français levé devant la foule",
        "Biathlète concentré au micro après la course",
      ],
    },
    proof: {
      label: "Références",
      worldCupK: "Coupe du monde 2026",
      worldCupV: "Photographe accrédité de l'équipe de Grande-Bretagne au Grand-Bornand.",
      pubK: "Parutions",
      pubV: "Photos publiées dans Pulsation, le magazine de la ville de Chamonix.",
      pubLink: "Voir la parution",
      pubAria: "Voir la parution dans Pulsation, PDF qui s'ouvre dans un nouvel onglet",
      athletesK: "Athlètes",
      athletesV: "Images reprises par des biathlètes de l'équipe de France et de jeunes athlètes français.",
    },
    portfolio: {
      label: "02 · Portfolio",
      titleHtml: "Le travail, <em>par thème</em>",
      sub: "{count} photos, rangées en six thèmes.",
      more: "Tout le portfolio",
    },
    feature: {
      label: "01 · À la une",
      titleHtml: "Coupe du monde de biathlon <em>Grand-Bornand 2026</em>",
      text: "Photographe accrédité sur la Coupe du monde du Grand-Bornand : un reportage exclusif des athlètes et du staff autour de la course.",
      button: "Voir les {count} photos",
      region: "Photos de la Coupe du monde",
      prev: "Photos précédentes",
      next: "Photos suivantes",
      hint: "Cliquez sur une photo pour l'agrandir",
      enlarge: "Agrandir la photo {n}",
      alts: [
        "Biathlète saluant la foule, skis à la main",
        "Biathlète repartant du pas de tir",
        "Staff de l'équipe de France fêtant un résultat",
        "Portrait serré d'un biathlète après l'effort",
        "Biathlète cadré entre deux silhouettes",
        "Biathlète en interview après la course",
        "Athlètes et staff de l'équipe de France réunis pour célébrer",
        "Biathlète en pleine course, carabine sur le dos",
        "Biathlète dans la pénombre, au milieu de l'encadrement",
        "Biathlète en pleine poussée dans une montée",
        "Biathlète marchant vers le stade avec le staff",
        "Membre du staff au bord de la piste",
        "Biathlète en plein effort, drapeaux français en arrière-plan",
      ],
    },
    field: {
      label: "03 · Sur le terrain",
      titleHtml: "Je monte <em>avec vous</em>",
      lead: "J'ai le niveau physique pour suivre le rythme, du départ au sommet, l'appareil à la main.",
      alt: "Skieur de randonnée en montée, sac orange sur le dos",
      items: ["Trail", "Randonnée", "Ski de fond", "Ski de randonnée", "Escalade", "Itinérance"],
    },
    offers: {
      label: "04 · Marques & agences",
      titleHtml: "Ce que je photographie <em>pour vous</em>",
      doneFor: "Déjà fait pour",
      more: "Marques & agences",
      items: [
        {
          title: "Campagnes et collections",
          body: "Vos produits portés en conditions réelles, en montagne comme en ville.",
          refs: "Mynéral, Moov 360, Syncrom, Rossignol",
          alt: "Portrait d'une athlète en veste Rossignol",
        },
        {
          title: "Événements et activations",
          body: "Social runs, tests produits, rassemblements : des images prêtes pour vos réseaux.",
          refs: "Shokz avec Püls Agency, Rossignol, Nordic Monster Test avec Ravanel & Co",
          alt: "Nordic Monster Test, ambiance de l'événement",
        },
        {
          title: "Athlètes et équipes",
          body: "Compétitions, stages d'entraînement et portraits.",
          refs: "British Biathlon, Comité Mont-Blanc",
          alt: "Biathlète en course dans une forêt de mélèzes en automne",
        },
      ],
    },
    about: {
      label: "05 · À propos",
      titleHtml: "Lionel <em>Jouannaud</em>",
      lead: "Je photographie le sport et l'outdoor depuis 2022. En 2025, j'ai créé InMotion Performance pour travailler avec les marques, les agences et les organisateurs d'événements.",
      basedK: "Basé à",
      basedV: "Chamonix Mont-Blanc",
      fieldK: "Terrain",
      fieldV: "Partout dans le monde",
      langK: "Langues",
      langV: "Français, anglais courant",
      mapLabel: "Carte de Chamonix Mont-Blanc, dans les Alpes",
      mapOpen: "Ouvrir dans Google Maps",
      mapHint: "Touchez la carte pour la déplacer",
    },
  },
  en: {
    meta: {
      title: "Lionel Jouannaud, sports and outdoor photographer in Chamonix Mont-Blanc | InMotion Performance",
      description:
        "Lionel Jouannaud, outdoor, sports and event photographer based in Chamonix Mont-Blanc, working worldwide. Brand campaigns, athletes in action, products in real conditions, races and events. Fluent in English and French.",
      ogTitle: "Lionel Jouannaud, sports and outdoor photographer for brands, Chamonix Mont-Blanc | InMotion Performance",
      ogDescription:
        "Campaigns, athletes, products, races and events. Based in Chamonix Mont-Blanc, working worldwide.",
    },
    hero: {
      kicker: "Sports and outdoor photographer · Chamonix Mont-Blanc",
      line1: "Close to",
      line2Html: "the <em>action</em>",
      side: "I'm Lionel Jouannaud, a photographer based in Chamonix Mont-Blanc. I photograph sport all over the world, for outdoor brands, agencies and events.",
      quote: "Get an estimate",
      portfolio: "See the portfolio",
      alts: [
        "Biathlete raising the skis after the race",
        "Biathletes at the finish, French flag raised in front of the crowd",
        "Biathlete focused at the microphone after the race",
      ],
    },
    proof: {
      label: "References",
      worldCupK: "World Cup 2026",
      worldCupV: "Accredited photographer for the Great Britain team in Le Grand-Bornand.",
      pubK: "Publications",
      pubV: "Photos published in Pulsation, the town of Chamonix magazine.",
      pubLink: "See the article",
      pubAria: "See the article in Pulsation, PDF opening in a new tab",
      athletesK: "Athletes",
      athletesV: "Images shared by French national team biathletes and young French athletes.",
    },
    portfolio: {
      label: "02 · Portfolio",
      titleHtml: "The work, <em>by theme</em>",
      sub: "{count} photos, sorted into six themes.",
      more: "The whole portfolio",
    },
    feature: {
      label: "01 · Featured",
      titleHtml: "Biathlon World Cup <em>Grand-Bornand 2026</em>",
      text: "Accredited photographer at the Grand-Bornand World Cup: an exclusive story of the athletes and staff around the race.",
      button: "See the {count} photos",
      region: "World Cup photos",
      prev: "Previous photos",
      next: "Next photos",
      hint: "Click a photo to enlarge it",
      enlarge: "Enlarge photo {n}",
      alts: [
        "Biathlete greeting the crowd, skis in hand",
        "Biathlete leaving the shooting range",
        "French team staff celebrating a result",
        "Close portrait of a biathlete after the race",
        "Biathlete framed between two silhouettes",
        "Biathlete interviewed after the race",
        "French team athletes and staff celebrating together",
        "Biathlete racing, rifle on the back",
        "Biathlete in the half light, among the coaching staff",
        "Biathlete pushing hard on a climb",
        "Biathlete walking to the stadium with the staff",
        "Staff member at the side of the course",
        "Biathlete mid-effort, French flags in the background",
      ],
    },
    field: {
      label: "03 · In the field",
      titleHtml: "I climb <em>with you</em>",
      lead: "I have the fitness to keep up, from the start to the summit, camera in hand.",
      alt: "Ski tourer climbing, orange pack on the back",
      items: ["Trail running", "Hiking", "Cross-country skiing", "Ski touring", "Climbing", "Trekking"],
    },
    offers: {
      label: "04 · Brands & agencies",
      titleHtml: "What I shoot <em>for you</em>",
      doneFor: "Already done for",
      more: "Brands & agencies",
      items: [
        {
          title: "Campaigns and collections",
          body: "Your products worn in real conditions, in the mountains and in town.",
          refs: "Mynéral, Moov 360, Syncrom, Rossignol",
          alt: "Portrait of an athlete in a Rossignol jacket",
        },
        {
          title: "Events and activations",
          body: "Social runs, product tests, gatherings: images ready for your social media.",
          refs: "Shokz with Püls Agency, Rossignol, Nordic Monster Test with Ravanel & Co",
          alt: "Nordic Monster Test, the event atmosphere",
        },
        {
          title: "Athletes and teams",
          body: "Competitions, training camps and portraits.",
          refs: "British Biathlon, Comité Mont-Blanc",
          alt: "Biathlete racing through a larch forest in autumn",
        },
      ],
    },
    about: {
      label: "05 · About",
      titleHtml: "Lionel <em>Jouannaud</em>",
      lead: "I have been photographing sport and the outdoors since 2022. In 2025, I founded InMotion Performance to work with brands, agencies and event organisers.",
      basedK: "Based in",
      basedV: "Chamonix Mont-Blanc",
      fieldK: "Field",
      fieldV: "Worldwide",
      langK: "Languages",
      langV: "English and French, fluent",
      mapLabel: "Map of Chamonix Mont-Blanc, in the Alps",
      mapOpen: "Open in Google Maps",
      mapHint: "Tap the map to move it",
    },
  },
};
