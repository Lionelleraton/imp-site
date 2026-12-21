// Textes de la page « Marques & agences ».
// Dans la FAQ, `{product}`, `{day}` et `{km}` sont remplacés par les prix de la grille.

import type { Lang } from "../config.ts";

type Item = { title: string; body: string };
type Faq = { q: string; a: string };
type Case = { series: string; brand: string };

export type BrandsDict = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  produce: { title: string; items: [Item, Item, Item, Item, Item] };
  field: { title: string; intro: string; items: [string, string, string, string, string] };
  process: { title: string; steps: [Item, Item, Item, Item, Item, Item] };
  rights: { title: string; body: string; licence: string };
  references: { title: string; intro: string; seeSeries: string; lines: Record<string, string> };
  cases: [Case, Case, Case, Case];
  faq: { title: string; items: [Faq, Faq, Faq, Faq, Faq, Faq, Faq] };
  cta: { title: string; body: string; quote: string; contact: string };
};

export const brands: Record<Lang, BrandsDict> = {
  fr: {
    metaTitle: "Photographe pour marques outdoor et agences · Chamonix, Alpes",
    metaDescription:
      "Photographe outdoor pour les marques et les agences, basé à Chamonix : campagnes, athlètes en action, produits en conditions réelles, contenus pour les réseaux sociaux. Bilingue français et anglais.",
    eyebrow: "Marques & agences",
    title: "Photographe outdoor pour les marques et les agences",
    intro:
      "Basé à Chamonix, au cœur des Alpes, je photographie vos produits et vos athlètes là où ils sont utilisés : en montagne, sur les sentiers et sur la neige. Je travaille en français et en anglais, avec les marques comme avec les agences qui les accompagnent.",
    produce: {
      title: "Ce que je produis",
      items: [
        {
          title: "Campagnes",
          body: "Images de marque pour vos lancements, vos catalogues et votre site, prises en extérieur.",
        },
        {
          title: "Athlètes en action",
          body: "Vos ambassadeurs photographiés pendant l'effort, au rythme de leur pratique.",
        },
        {
          title: "Produits en conditions réelles",
          body: "Vêtements, chaussures et équipements portés et utilisés sur le terrain, et visuels produits mis en scène.",
        },
        {
          title: "Contenus pour les réseaux sociaux",
          body: "Séries prévues pour Instagram et les autres réseaux, en formats vertical et horizontal.",
        },
        {
          title: "Événements et activations",
          body: "Couverture de vos tests produits, courses partenaires, stands et soirées de marque.",
        },
      ],
    },
    field: {
      title: "Sur le terrain",
      intro:
        "J'ai le niveau physique pour suivre vos athlètes et vos équipes, matériel photo sur le dos, dans ces pratiques :",
      items: ["Trail", "Randonnée", "Ski de randonnée", "Ski de fond", "Itinérance sur plusieurs jours"],
    },
    process: {
      title: "Déroulé d'un projet",
      steps: [
        { title: "Brief", body: "Vous me présentez le produit, le public visé et les usages prévus des images." },
        { title: "Repérage", body: "Je choisis les lieux selon la lumière, l'accès et ce que vous voulez montrer." },
        {
          title: "Planification",
          body: "La date est calée selon la météo, avec une solution de repli prévue ensemble.",
        },
        { title: "Prise de vue", body: "Sur le terrain avec vos athlètes ou vos modèles, au rythme de l'activité." },
        { title: "Sélection et retouche", body: "Je trie et retouche chaque image livrée." },
        {
          title: "Livraison",
          body: "Dans une galerie privée en ligne, dans le délai fixé avec vous au devis selon le projet.",
        },
      ],
    },
    rights: {
      title: "Droits d'utilisation",
      body: "Les droits pour votre communication sont inclus : site, réseaux sociaux et presse, en France, pendant 2 ans.",
      licence:
        "Pour la publicité, le print, le catalogue ou l'affichage, une licence est proposée en option : +30 % du prix de la formule.",
    },
    references: {
      title: "Références",
      intro: "Marques, agences et fédérations avec lesquelles j'ai travaillé :",
      seeSeries: "Voir la série",
      // Une ligne par référence, dans les mots de Lionel (21/12/2026).
      lines: {
        Rossignol: "Social runs et shooting en boutique",
        Mynéral: "Shooting en extérieur pour les casquettes",
        Shokz: "Social runs, avec Püls Agency",
        "Püls Agency": "Social runs pour Shokz",
        "Moov 360": "Shooting d'une nouvelle collection",
        "British Biathlon": "Coupe du monde du Grand-Bornand 2026, photographe accrédité de l'équipe de Grande-Bretagne",
        "Comité Mont-Blanc": "Reportages photo pendant les stages",
        Syncrom: "Shooting d'une nouvelle collection",
        "Nordic Monster Test": "Shooting de l'événement",
      },
    },
    cases: [
      {
        series: "myneral",
        brand: "Mynéral",
      },
      {
        series: "rossignol",
        brand: "Rossignol",
      },
      {
        series: "syncrom",
        brand: "Syncrom",
      },
      {
        series: "nordic-monster-test",
        brand: "Nordic Monster Test",
      },
    ],
    faq: {
      title: "Questions fréquentes",
      items: [
        {
          q: "Combien coûte un shooting pour une marque ?",
          a: "Le shooting produits en demi-journée est à {product} TTC, la journée complète à {day} TTC. Les options (heures en plus, déplacement, licence publicité) s'ajoutent selon le projet. Le simulateur en ligne donne une estimation en une minute.",
        },
        {
          q: "Quels droits d'utilisation sont inclus ?",
          a: "Les usages web, réseaux sociaux et presse en France pendant 2 ans sont inclus. Pour la publicité, le print, le catalogue ou l'affichage, une licence en option ajoute 30 % au prix de la formule.",
        },
        {
          q: "Vous déplacez-vous en dehors de Chamonix ?",
          a: "Oui. Les 30 premiers kilomètres sont inclus, puis le déplacement est facturé {km} par kilomètre aller-retour depuis Chamonix. Hébergement et remontées mécaniques sont facturés au réel si la mission l'exige.",
        },
        {
          q: "Que se passe-t-il en cas de mauvais temps ?",
          a: "Si la prise de vue est impossible ou dangereuse, elle est reportée sans frais dans les 3 mois. Une date de repli est prévue ensemble dès la planification.",
        },
        {
          q: "Pouvez-vous suivre des athlètes en altitude ou sur plusieurs jours ?",
          a: "Oui. J'ai le niveau physique pour suivre en trail, en randonnée, en ski de randonnée, en ski de fond et en itinérance sur plusieurs jours, avec mon matériel photo.",
        },
        {
          q: "Travaillez-vous en anglais avec des agences étrangères ?",
          a: "Oui, je parle couramment anglais. Le brief, les échanges, le devis et la livraison peuvent se faire entièrement en anglais.",
        },
        {
          q: "Quels sont les délais de livraison ?",
          a: "Ils dépendent du projet : nombre d'images, retouche demandée, calendrier de votre campagne. Le délai est fixé avec vous au moment du devis.",
        },
      ],
    },
    cta: {
      title: "Un projet pour votre marque ?",
      body: "Estimez votre budget en ligne ou écrivez-moi directement pour en parler.",
      quote: "Faire mon devis",
      contact: "Me contacter",
    },
  },
  en: {
    metaTitle: "Outdoor photographer for brands and agencies · Chamonix, French Alps",
    metaDescription:
      "Outdoor photographer for brands and agencies, based in Chamonix in the French Alps: campaigns, athletes in action, products in real conditions, social media content. Fluent in English and French.",
    eyebrow: "Brands & agencies",
    title: "Outdoor photographer for brands and agencies",
    intro:
      "Based in Chamonix, in the heart of the Alps, I photograph your products and athletes where they are used: in the mountains, on the trails and on the snow. I work in English and French, with brands and with the agencies that support them.",
    produce: {
      title: "What I produce",
      items: [
        { title: "Campaigns", body: "Brand imagery for your launches, catalogues and website, shot outdoors." },
        { title: "Athletes in action", body: "Your ambassadors photographed mid-effort, at the pace of their sport." },
        {
          title: "Products in real conditions",
          body: "Apparel, footwear and gear worn and used in the field, plus styled product shots.",
        },
        {
          title: "Social media content",
          body: "Series planned for Instagram and other platforms, in vertical and horizontal formats.",
        },
        {
          title: "Events and activations",
          body: "Coverage of your product tests, partner races, stands and brand evenings.",
        },
      ],
    },
    field: {
      title: "In the field",
      intro:
        "I have the fitness to keep up with your athletes and teams, camera gear on my back, in these activities:",
      items: ["Trail running", "Hiking", "Ski touring", "Cross-country skiing", "Multi-day trekking"],
    },
    process: {
      title: "How a project runs",
      steps: [
        { title: "Brief", body: "You present the product, the target audience and how the images will be used." },
        { title: "Scouting", body: "I choose locations for the light, the access and what you want to show." },
        { title: "Planning", body: "The date is set around the weather, with a backup option agreed together." },
        { title: "Shoot", body: "In the field with your athletes or models, at the pace of the activity." },
        { title: "Selection and editing", body: "I select and edit every delivered image." },
        {
          title: "Delivery",
          body: "In a private online gallery, within the timeframe agreed with you in the quote, depending on the project.",
        },
      ],
    },
    rights: {
      title: "Usage rights",
      body: "Rights for your communication are included: website, social media and press, in France, for 2 years.",
      licence:
        "For advertising, print, catalogues or billboards, a licence is available as an option: +30% of the package price.",
    },
    references: {
      title: "References",
      intro: "Brands, agencies and federations I have worked with:",
      seeSeries: "See the series",
      lines: {
        Rossignol: "Social runs and an in-store shoot",
        Mynéral: "Outdoor shoot for the caps",
        Shokz: "Social runs, with Püls Agency",
        "Püls Agency": "Social runs for Shokz",
        "Moov 360": "New collection shoot",
        "British Biathlon": "2026 Grand-Bornand World Cup, accredited photographer for the Great Britain team",
        "Comité Mont-Blanc": "Photo stories at training camps",
        Syncrom: "New collection shoot",
        "Nordic Monster Test": "Event shoot",
      },
    },
    cases: [
      {
        series: "myneral",
        brand: "Mynéral",
      },
      {
        series: "rossignol",
        brand: "Rossignol",
      },
      {
        series: "syncrom",
        brand: "Syncrom",
      },
      {
        series: "nordic-monster-test",
        brand: "Nordic Monster Test",
      },
    ],
    faq: {
      title: "Frequently asked questions",
      items: [
        {
          q: "How much does a brand shoot cost?",
          a: "A half-day product shoot is {product} and a full day is {day}, VAT not applicable. Options (extra hours, travel, advertising licence) are added depending on the project. The online simulator gives you an estimate in one minute.",
        },
        {
          q: "Which usage rights are included?",
          a: "Web, social media and press use in France for 2 years is included. For advertising, print, catalogues or billboards, an optional licence adds 30% to the package price.",
        },
        {
          q: "Do you travel outside Chamonix?",
          a: "Yes. The first 30 km are included, then travel is charged {km} per kilometre, return trip from Chamonix. Accommodation and lift passes are charged at cost when the assignment requires it.",
        },
        {
          q: "What happens in bad weather?",
          a: "If shooting is impossible or dangerous, it is rescheduled free of charge within 3 months. A backup date is agreed together from the planning stage.",
        },
        {
          q: "Can you follow athletes at altitude or over several days?",
          a: "Yes. I have the fitness to follow trail running, hiking, ski touring, cross-country skiing and multi-day treks, carrying my camera gear.",
        },
        {
          q: "Do you work in English with agencies abroad?",
          a: "Yes, I am fluent in English. The brief, discussions, quote and delivery can all be handled in English.",
        },
        {
          q: "What are the delivery times?",
          a: "They depend on the project: number of images, editing required, your campaign schedule. The timeframe is agreed with you when we set the quote.",
        },
      ],
    },
    cta: {
      title: "A project for your brand?",
      body: "Estimate your budget online or write to me directly to talk it through.",
      quote: "Get my quote",
      contact: "Contact me",
    },
  },
};
