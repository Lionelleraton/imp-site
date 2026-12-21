// Textes de l'accueil statique, en français et en anglais.
// Les champs dont le nom finit par « Html » contiennent du HTML (gras, retour à la
// ligne, mot surligné) ; tous les autres sont du texte simple, échappé au rendu.
// Le menu, le bandeau cookies et les liens légaux viennent de src/i18n/dict/chrome.ts.

import type { Lang } from "../../src/i18n/config.ts";

type Card = { title: string; body: string; link: string; alt: string };
type Stat = { n: string; l: string };

export type HomeStrings = {
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  menuLabel: string;
  navLabel: string;
  hero: { alt: string; kicker: string; titleHtml: string; sub: string; quote: string; portfolio: string; scroll: string };
  marquee: string[];
  intro: { titleHtml: string; lead: string };
  services: { eyebrow: string; title: string; cards: [Card, Card, Card] };
  pricing: {
    eyebrow: string;
    title: string;
    body: string;
    list: [string, string, string];
    quote: string;
    boxTitle: string;
    vat: string;
    all: string;
  };
  references: { eyebrow: string; blurb: string; link: string };
  about: {
    tag: string;
    eyebrow: string;
    title: string;
    bodyHtml: string;
    link: string;
    stats: [Stat, Stat, Stat];
  };
  contact: {
    eyebrow: string;
    title: string;
    sub: string;
    call: string;
    callSubject: string;
    quote: string;
    save: string;
    copied: string;
    phone: string;
    location: string;
    locationValue: string;
  };
  footer: { blurb: string; navTitle: string; home: string; brands: string; contactTitle: string; call: string; photos: string; legalLabel: string };
  vcard: { title: string; note: string };
};

export const homeStrings: Record<Lang, HomeStrings> = {
  fr: {
    meta: {
      title: "Photographe outdoor et sport à Chamonix, pour les marques | InMotion Performance",
      description:
        "Lionel Jouannaud, photographe outdoor, sport et événementiel à Chamonix et Annecy. Campagnes de marque, athlètes en action, produits en conditions réelles, courses et événements. Bilingue français et anglais.",
      ogTitle: "Photographe outdoor et sport pour les marques à Chamonix | InMotion Performance",
      ogDescription:
        "Campagnes, athlètes, produits, courses et événements, à Chamonix, dans le Pays du Mont-Blanc, à Annecy et dans les Alpes.",
    },
    menuLabel: "Menu",
    navLabel: "Navigation principale",
    hero: {
      alt: "Athlète de l'équipe de France en veste officielle lors du retour des champions, événement sportif",
      kicker: "Marques, agences, événements",
      titleHtml: "Photographe outdoor &amp; sport<br>pour les marques.",
      sub: "Campagnes, athlètes en action, produits en conditions réelles, courses et soirées de marque, à Chamonix, dans le Pays du Mont-Blanc, à Annecy et dans toutes les Alpes. En français et en anglais.",
      quote: "Faire mon devis",
      portfolio: "Voir le portfolio",
      scroll: "Défiler",
    },
    marquee: [
      "Photographie outdoor",
      "Marques",
      "Agences",
      "Sport",
      "Événementiel",
      "Trail",
      "Ski",
      "Biathlon",
      "Shooting produits",
      "Campagnes",
      "Chamonix",
      "Mont-Blanc",
      "Annecy",
      "Alpes",
    ],
    intro: {
      titleHtml:
        "Je photographie le <span class=\"hl\">sport</span> et l'outdoor pour les marques, au plus près de l'action.",
      lead: "Campagnes, ambassadeurs, produits utilisés sur le terrain, courses et événements : des images prises en montagne, triées et retouchées, prêtes pour vos réseaux, votre site, la presse et vos partenaires.",
    },
    services: {
      eyebrow: "Ce que je photographie",
      title: "Le sport, l'outdoor, la marque.",
      cards: [
        {
          title: "Sport & course",
          body: "Trail, ski, biathlon, cyclisme : l'intensité de la course captée au bon instant, prête à publier pour vos réseaux et vos sponsors.",
          link: "Voir le portfolio",
          alt: "Photographe de sport, biathlète en pleine course devant le public de la Coupe du monde au Grand-Bornand",
        },
        {
          title: "Outdoor & montagne",
          body: "Portraits et grands espaces : l'athlète dans son terrain de jeu, du lever du jour au coucher de soleil sur les sommets.",
          link: "Voir le portfolio",
          alt: "Photographe outdoor, alpiniste face aux Aiguilles de Chamonix dans le massif du Mont-Blanc",
        },
        {
          title: "Marques & agences",
          body: "Campagnes, ambassadeurs, contenus pour les réseaux, lancements et soirées de marque : des visuels qui valorisent votre marque et vos partenaires.",
          link: "Marques & agences",
          alt: "Photographe événementiel, athlètes de l'équipe de France sur scène lors du retour des champions",
        },
      ],
    },
    pricing: {
      eyebrow: "Tarifs & devis",
      title: "Des formules claires, une estimation en 1 minute.",
      body: "Choisissez la formule la plus proche de votre projet, ajoutez vos options et recevez votre estimation par e-mail. Le devis final est confirmé ensemble.",
      list: [
        "5 formules, de la séance de 2 h à la journée complète",
        "Retouche, galerie privée HD et droits web inclus",
        "Tarif associatif −15 % pour les clubs et comités",
      ],
      quote: "Faire mon devis",
      boxTitle: "Formules · prix TTC",
      vat: "TVA non applicable, art. 293 B du CGI.",
      all: "Tous les tarifs & options",
    },
    references: {
      eyebrow: "Références",
      blurb: "Marques, agences et fédérations avec lesquelles j'ai travaillé.",
      link: "Marques & agences",
    },
    about: {
      tag: "Lionel Jouannaud, fondateur",
      eyebrow: "Le studio",
      title: "Photographe outdoor & sport, entre Annecy et Chamonix.",
      bodyHtml:
        "<strong>Moi, c'est Lionel Jouannaud.</strong> Je photographie le sport depuis 2022 et j'ai créé InMotion Performance en 2025. En 2026, j'étais photographe accrédité de l'équipe de Grande-Bretagne à la Coupe du monde de biathlon du Grand-Bornand. Je travaille pour les marques, les agences, les fédérations et les organisateurs. Je parle couramment français et anglais, et j'ai le niveau physique pour suivre vos athlètes en trail, en randonnée, en ski de randonnée, en ski de fond et en itinérance sur plusieurs jours.",
      link: "En savoir plus",
      stats: [
        { n: "FR · EN", l: "Bilingue" },
        { n: "5", l: "Formules" },
        { n: "100%", l: "Sur le terrain" },
      ],
    },
    contact: {
      eyebrow: "Contact",
      title: "Un projet en tête ?",
      sub: "Dites-moi en deux lignes votre projet photo : campagne, produit, course ou événement. Je réponds sous 24 h ouvrées.",
      call: "Réserver un appel",
      callSubject: "Réserver un appel (InMotion Performance)",
      quote: "Faire mon devis",
      save: "Enregistrer le contact",
      copied: "Coordonnées copiées ✓",
      phone: "Téléphone",
      location: "Localisation",
      locationValue: "Annecy et Chamonix",
    },
    footer: {
      blurb: "Photographe outdoor, sport et événementiel pour les marques et les agences. Entre Annecy et Chamonix, Pays du Mont-Blanc.",
      navTitle: "Navigation",
      home: "Accueil",
      brands: "Marques & agences",
      contactTitle: "Contact",
      call: "Réserver un appel",
      photos: "Photographies : Lionel Jouannaud",
      legalLabel: "Liens légaux",
    },
    vcard: {
      title: "Photographe outdoor et sport",
      note: "Photographe outdoor, sport et événementiel. Annecy et Chamonix.",
    },
  },
  en: {
    meta: {
      title: "Outdoor and sports photographer in Chamonix, for brands | InMotion Performance",
      description:
        "Lionel Jouannaud, outdoor, sports and event photographer in Chamonix and Annecy, French Alps. Brand campaigns, athletes in action, products in real conditions, races and events. Fluent in English and French.",
      ogTitle: "Outdoor and sports photographer for brands in Chamonix | InMotion Performance",
      ogDescription:
        "Campaigns, athletes, products, races and events, in Chamonix, the Mont-Blanc area, Annecy and across the French Alps.",
    },
    menuLabel: "Menu",
    navLabel: "Main navigation",
    hero: {
      alt: "French team athlete in the official jacket at the champions' homecoming, a sports event",
      kicker: "Brands, agencies, events",
      titleHtml: "Outdoor &amp; sports photographer<br>for brands.",
      sub: "Campaigns, athletes in action, products in real conditions, races and brand evenings, in Chamonix, the Mont-Blanc area, Annecy and across the Alps. In English and French.",
      quote: "Get my quote",
      portfolio: "View portfolio",
      scroll: "Scroll",
    },
    marquee: [
      "Outdoor photography",
      "Brands",
      "Agencies",
      "Sport",
      "Events",
      "Trail running",
      "Ski",
      "Biathlon",
      "Product shoots",
      "Campaigns",
      "Chamonix",
      "Mont-Blanc",
      "Annecy",
      "French Alps",
    ],
    intro: {
      titleHtml:
        "I photograph <span class=\"hl\">sport</span> and the outdoors for brands, as close to the action as it gets.",
      lead: "Campaigns, ambassadors, products used in the field, races and events: images captured in the mountains, selected and edited, ready for your social media, website, press and partners.",
    },
    services: {
      eyebrow: "What I shoot",
      title: "Sport, outdoors, brands.",
      cards: [
        {
          title: "Sport & racing",
          body: "Trail, ski, biathlon, cycling: the intensity of the race caught at the right moment, ready to publish for your social media and sponsors.",
          link: "View portfolio",
          alt: "Sports photographer, biathlete racing in front of the World Cup crowd in Le Grand-Bornand",
        },
        {
          title: "Outdoor & mountain",
          body: "Portraits and wide open spaces: the athlete in their playground, from first light to sunset over the peaks.",
          link: "View portfolio",
          alt: "Outdoor photographer, mountaineer facing the Aiguilles de Chamonix in the Mont-Blanc massif",
        },
        {
          title: "Brands & agencies",
          body: "Campaigns, ambassadors, social media content, launches and brand evenings: visuals that showcase your brand and your partners.",
          link: "Brands & agencies",
          alt: "Event photographer, French team athletes on stage at the champions' homecoming",
        },
      ],
    },
    pricing: {
      eyebrow: "Pricing & quotes",
      title: "Clear packages, an estimate in one minute.",
      body: "Pick the package closest to your project, add your options and get your estimate by email. The final quote is confirmed together.",
      list: [
        "5 packages, from a 2 hour session to a full day",
        "Editing, private HD gallery and web usage rights included",
        "−15% non-profit rate for clubs and committees",
      ],
      quote: "Get my quote",
      boxTitle: "Packages · final prices",
      vat: "VAT not applicable, art. 293 B of the French General Tax Code.",
      all: "All pricing & options",
    },
    references: {
      eyebrow: "References",
      blurb: "Brands, agencies and federations I have worked with.",
      link: "Brands & agencies",
    },
    about: {
      tag: "Lionel Jouannaud, founder",
      eyebrow: "The studio",
      title: "Outdoor & sports photographer, between Annecy and Chamonix.",
      bodyHtml:
        "<strong>I'm Lionel Jouannaud.</strong> I have been photographing sport since 2022 and founded InMotion Performance in 2025. In 2026, I was an accredited photographer for the Great Britain team at the Biathlon World Cup in Le Grand-Bornand. I work for brands, agencies, federations and organisers. I speak French and English fluently, and I have the fitness to follow your athletes trail running, hiking, ski touring, cross-country skiing and on multi-day treks.",
      link: "More about me",
      stats: [
        { n: "FR · EN", l: "Bilingual" },
        { n: "5", l: "Packages" },
        { n: "100%", l: "In the field" },
      ],
    },
    contact: {
      eyebrow: "Contact",
      title: "Got a project in mind?",
      sub: "Tell me about your photo project in a couple of lines: campaign, product, race or event. I reply within one business day.",
      call: "Book a call",
      callSubject: "Book a call (InMotion Performance)",
      quote: "Get my quote",
      save: "Save contact",
      copied: "Details copied ✓",
      phone: "Phone",
      location: "Location",
      locationValue: "Annecy and Chamonix",
    },
    footer: {
      blurb: "Outdoor, sports and event photographer for brands and agencies. Between Annecy and Chamonix, Mont-Blanc area.",
      navTitle: "Navigation",
      home: "Home",
      brands: "Brands & agencies",
      contactTitle: "Contact",
      call: "Book a call",
      photos: "Photography: Lionel Jouannaud",
      legalLabel: "Legal links",
    },
    vcard: {
      title: "Outdoor and sports photographer",
      note: "Outdoor, sports and event photographer. Annecy and Chamonix.",
    },
  },
};
