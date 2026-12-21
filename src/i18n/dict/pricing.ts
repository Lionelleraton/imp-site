// Textes de la page tarifs. Les prix viennent de src/lib/devis-pricing.ts.

import type { Lang } from "../config.ts";

type Pair = { heading: string; body: string };
type When = { when: string; what: string };

export type PricingDict = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  quoteOnline: string;
  contact: string;
  formulesTitle: string;
  priceSuffix: string;
  /** `{price}` est remplacé par le prix de la version 3 h. */
  eveningNote: string;
  inclusTitle: string;
  inclus: [string, string, string];
  optionsTitle: string;
  options: {
    express: string;
    hour: string;
    licence: string;
    licenceNote: string;
    travel: string;
    extras: string;
    extrasPrice: string;
  };
  associatif: { title: string; body: string; reference: string };
  conditionsTitle: string;
  conditions: [Pair, Pair, Pair];
  cancellationTitle: string;
  cancellation: [When, When, When];
  cta: { title: string; body: string; quote: string };
};

export const pricing: Record<Lang, PricingDict> = {
  fr: {
    metaTitle: "Tarifs photographe outdoor, sport et marques · Saison 2026-2027",
    metaDescription:
      "Tarifs de photographe outdoor, sport et événementiel à Chamonix et Annecy : séances, reportages, shootings produits pour les marques et soirées. Formules claires et estimation en ligne.",
    eyebrow: "Grille tarifaire · Saison 2026-2027 · Pays du Mont-Blanc",
    title: "Tarifs photographie",
    intro:
      "Photographie outdoor et événementielle, sport, montagne et marques, du terrain jusqu'à la soirée. Prix TTC, TVA non applicable (art. 293 B du CGI).",
    quoteOnline: "Faire mon devis en ligne",
    contact: "Me contacter",
    formulesTitle: "Les formules",
    priceSuffix: "TTC",
    eveningNote: "Version 3 h : {price} TTC",
    inclusTitle: "Inclus dans chaque formule",
    inclus: [
      "Tri et retouche de chaque photo livrée",
      "Galerie privée en ligne, fichiers HD",
      "Droits pour votre communication : site, réseaux, presse (France, 2 ans)",
    ],
    optionsTitle: "Options",
    options: {
      express: "Livraison express : 20 photos envoyées le soir même",
      hour: "Heure supplémentaire : au-delà de la formule réservée",
      licence: "Licence publicité ou print (ads, catalogue, affichage)",
      licenceNote: "du prix de la formule",
      travel: "Déplacement : inclus jusqu'à 30 km, puis aller-retour",
      extras: "Remontées, hébergement, repas : si la mission l'exige",
      extrasPrice: "Au réel",
    },
    associatif: {
      title: "Tarif associatif · −15 %",
      body: "Pour les clubs, comités et associations loi 1901.",
      reference: "Référence : Comité Mont Blanc Biathlon",
    },
    conditionsTitle: "Conditions",
    conditions: [
      {
        heading: "Réservation",
        body: "Votre date est bloquée à réception du devis signé et d'un acompte de 30 %. Le solde est réglé à la livraison des photos.",
      },
      {
        heading: "Météo",
        body: "Si la prise de vue est impossible ou dangereuse, elle est reportée sans frais dans les 3 mois.",
      },
      {
        heading: "Droits",
        body: "Tout usage au-delà de ceux prévus au devis fait l'objet d'une nouvelle licence. Crédit photo obligatoire.",
      },
    ],
    cancellationTitle: "Annulation de votre part",
    cancellation: [
      { when: "Plus de 30 jours avant", what: "L'acompte vous est remboursé." },
      { when: "Entre 30 et 8 jours avant", what: "L'acompte de 30 % est conservé." },
      { when: "7 jours avant ou moins", what: "50 % du prix total est dû." },
    ],
    cta: {
      title: "Estimez votre devis en 1 minute",
      body: "Choisissez votre formule et vos options, voyez le montant, et recevez votre estimation par e-mail. Réponse sous 24 h ouvrées.",
      quote: "Faire mon devis",
    },
  },
  en: {
    metaTitle: "Outdoor, sports and brand photographer rates · 2026-2027 season",
    metaDescription:
      "Rates for an outdoor, sports and event photographer based in Chamonix and Annecy, French Alps: sessions, race coverage, product shoots for brands and evening events. Clear packages and an online estimate.",
    eyebrow: "Rates · 2026-2027 season · Mont-Blanc area",
    title: "Photography rates",
    intro:
      "Outdoor and event photography, sport, mountains and brands, from the field to the evening event. Prices are final: VAT not applicable (article 293 B of the French tax code).",
    quoteOnline: "Get my online quote",
    contact: "Contact me",
    formulesTitle: "Packages",
    priceSuffix: "no VAT",
    eveningNote: "3 h version: {price}",
    inclusTitle: "Included in every package",
    inclus: [
      "Selection and editing of every delivered photo",
      "Private online gallery, HD files",
      "Rights for your communication: website, social media, press (France, 2 years)",
    ],
    optionsTitle: "Options",
    options: {
      express: "Express delivery: 20 photos sent the same evening",
      hour: "Extra hour: beyond the booked package",
      licence: "Advertising or print licence (ads, catalogue, billboards)",
      licenceNote: "of the package price",
      travel: "Travel: included up to 30 km, then return trip",
      extras: "Lift passes, accommodation, meals: if the assignment requires it",
      extrasPrice: "At cost",
    },
    associatif: {
      title: "Non-profit rate · −15%",
      body: "For clubs, committees and non-profit associations.",
      reference: "Reference: Comité Mont Blanc Biathlon",
    },
    conditionsTitle: "Terms",
    conditions: [
      {
        heading: "Booking",
        body: "Your date is held once the signed quote and a 30% deposit are received. The balance is paid on delivery of the photos.",
      },
      {
        heading: "Weather",
        body: "If shooting is impossible or dangerous, it is rescheduled free of charge within 3 months.",
      },
      {
        heading: "Rights",
        body: "Any use beyond those listed in the quote requires a new licence. Photo credit required.",
      },
    ],
    cancellationTitle: "Cancellation on your side",
    cancellation: [
      { when: "More than 30 days before", what: "Your deposit is refunded." },
      { when: "Between 30 and 8 days before", what: "The 30% deposit is kept." },
      { when: "7 days before or less", what: "50% of the total price is due." },
    ],
    cta: {
      title: "Estimate your quote in 1 minute",
      body: "Choose your package and options, see the amount, and receive your estimate by email. Reply within 24 working hours.",
      quote: "Get my quote",
    },
  },
};
