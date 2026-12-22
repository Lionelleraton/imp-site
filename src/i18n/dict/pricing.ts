// Textes de la page tarifs. Les prix viennent de src/lib/devis-pricing.ts.
// Les champs « Html » contiennent un <em> pour la partie en italique fine.

import type { Lang } from "../config.ts";

type Pair = { heading: string; body: string };
type When = { when: string; what: string };
type Step = { title: string; body: string };

export type PricingDict = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  titleHtml: string;
  intro: string;
  quote: string;
  formulesLabel: string;
  priceSuffix: string;
  forLabel: string;
  deliverLabel: string;
  estimateWith: string;
  /** `{price}` est remplacé par le prix de la version 3 h. */
  eveningNote: string;
  inclusLabel: string;
  inclusTitleHtml: string;
  inclus: [string, string, string];
  optionsLabel: string;
  optionsTitleHtml: string;
  options: {
    express: string;
    hour: string;
    licence: string;
    licenceNote: string;
    travel: string;
    extras: string;
    extrasPrice: string;
  };
  processLabel: string;
  processTitleHtml: string;
  process: [Step, Step, Step, Step, Step, Step];
  associatif: { title: string; body: string };
  conditionsLabel: string;
  conditions: [Pair, Pair, Pair];
  cancellationLabel: string;
  cancellation: [When, When, When];
  cta: { label: string; line1: string; line2: string; body: string; quote: string };
};

export const pricing: Record<Lang, PricingDict> = {
  fr: {
    metaTitle: "Tarifs photographe outdoor, sport et marques · Saison 2026-2027",
    metaDescription:
      "Tarifs de photographe outdoor, sport et événementiel basé à Chamonix Mont-Blanc : séances, reportages, shootings produits pour les marques et soirées. Formules claires et estimation en ligne.",
    eyebrow: "Grille tarifaire · Saison 2026-2027 · Pays du Mont-Blanc",
    titleHtml: "Tarifs <em>photographie</em>",
    intro:
      "Photographie outdoor et événementielle, sport, montagne et marques, du terrain jusqu'à la soirée. Prix TTC, TVA non applicable (art. 293 B du CGI).",
    quote: "Estimer mon devis",
    formulesLabel: "01 · Les formules",
    priceSuffix: "TTC",
    forLabel: "Pour",
    deliverLabel: "Livré",
    estimateWith: "Estimer avec cette formule",
    eveningNote: "Version 3 h : {price} TTC",
    inclusLabel: "02 · Inclus",
    inclusTitleHtml: "Dans <em>chaque formule</em>",
    inclus: [
      "Tri et retouche de chaque photo livrée",
      "Galerie privée en ligne, fichiers HD",
      "Droits pour votre communication : site, réseaux, presse (France, 2 ans)",
    ],
    optionsLabel: "03 · Options",
    optionsTitleHtml: "À la <em>carte</em>",
    options: {
      express: "Livraison express : 20 photos envoyées le soir même",
      hour: "Heure supplémentaire : au-delà de la formule réservée",
      licence: "Licence publicité ou print (ads, catalogue, affichage)",
      licenceNote: "du prix de la formule",
      travel: "Déplacement : inclus jusqu'à 30 km, puis aller-retour",
      extras: "Remontées, hébergement, repas : si la mission l'exige",
      extrasPrice: "Au réel",
    },
    processLabel: "04 · Comment ça se passe",
    processTitleHtml: "De l'estimation <em>à la livraison</em>",
    process: [
      { title: "Estimation", body: "Vous estimez votre budget en une minute avec le simulateur, sans engagement." },
      {
        title: "Brief",
        body: "Je reviens vers vous sous 24 h ouvrées. On fait le point sur le lieu, la date, les images attendues et leurs usages.",
      },
      {
        title: "Devis et réservation",
        body: "Je vous envoie le devis définitif. Votre date est bloquée à réception du devis signé et d'un acompte de 30 %.",
      },
      {
        title: "Préparation",
        body: "Je repère les lieux selon la lumière et l'accès, et on prévoit ensemble une date de repli en cas de mauvais temps.",
      },
      { title: "Prise de vue", body: "Sur le terrain, au rythme de l'activité, avec vos athlètes, vos équipes ou vos invités." },
      {
        title: "Livraison",
        body: "Je trie et retouche chaque photo, puis je les livre dans une galerie privée en ligne. Le solde est réglé à la livraison.",
      },
    ],
    associatif: {
      title: "Tarif associatif",
      body: "Pour les clubs, comités et associations loi 1901.",
    },
    conditionsLabel: "05 · Conditions",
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
    cancellationLabel: "06 · Annulation de votre part",
    cancellation: [
      { when: "Plus de 30 jours avant", what: "L'acompte vous est remboursé." },
      { when: "Entre 30 et 8 jours avant", what: "L'acompte de 30 % est conservé." },
      { when: "7 jours avant ou moins", what: "50 % du prix total est dû." },
    ],
    cta: {
      label: "Simulateur",
      line1: "Estimez votre devis",
      line2: "en 1 minute.",
      body: "Choisissez votre formule et vos options, voyez le montant, et recevez votre estimation par e-mail. Réponse sous 24 h ouvrées.",
      quote: "Faire mon devis",
    },
  },
  en: {
    metaTitle: "Outdoor, sports and brand photographer rates · 2026-2027 season",
    metaDescription:
      "Rates for an outdoor, sports and event photographer based in Chamonix Mont-Blanc: sessions, race coverage, product shoots for brands and evening events. Clear packages and an online estimate.",
    eyebrow: "Rates · 2026-2027 season · Mont-Blanc area",
    titleHtml: "Photography <em>rates</em>",
    intro:
      "Outdoor and event photography, sport, mountains and brands, from the field to the evening event. Prices are final: VAT not applicable (article 293 B of the French tax code).",
    quote: "Get an estimate",
    formulesLabel: "01 · Packages",
    priceSuffix: "no VAT",
    forLabel: "For",
    deliverLabel: "Delivered",
    estimateWith: "Estimate with this package",
    eveningNote: "3 h version: {price}",
    inclusLabel: "02 · Included",
    inclusTitleHtml: "In <em>every package</em>",
    inclus: [
      "Selection and editing of every delivered photo",
      "Private online gallery, HD files",
      "Rights for your communication: website, social media, press (France, 2 years)",
    ],
    optionsLabel: "03 · Options",
    optionsTitleHtml: "À la <em>carte</em>",
    options: {
      express: "Express delivery: 20 photos sent the same evening",
      hour: "Extra hour: beyond the booked package",
      licence: "Advertising or print licence (ads, catalogue, billboards)",
      licenceNote: "of the package price",
      travel: "Travel: included up to 30 km, then return trip",
      extras: "Lift passes, accommodation, meals: if the assignment requires it",
      extrasPrice: "At cost",
    },
    processLabel: "04 · How it works",
    processTitleHtml: "From estimate <em>to delivery</em>",
    process: [
      { title: "Estimate", body: "You estimate your budget in one minute with the simulator, with no commitment." },
      {
        title: "Brief",
        body: "I get back to you within 24 working hours. We go over the location, the date, the images you expect and how they will be used.",
      },
      {
        title: "Quote and booking",
        body: "I send you the final quote. Your date is held once the signed quote and a 30% deposit are received.",
      },
      {
        title: "Preparation",
        body: "I scout the locations for the light and the access, and we agree on a backup date in case of bad weather.",
      },
      { title: "Shoot", body: "In the field, at the pace of the activity, with your athletes, teams or guests." },
      {
        title: "Delivery",
        body: "I select and edit every photo, then deliver them in a private online gallery. The balance is paid on delivery.",
      },
    ],
    associatif: {
      title: "Non-profit rate",
      body: "For clubs, committees and non-profit associations.",
    },
    conditionsLabel: "05 · Terms",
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
    cancellationLabel: "06 · Cancellation on your side",
    cancellation: [
      { when: "More than 30 days before", what: "Your deposit is refunded." },
      { when: "Between 30 and 8 days before", what: "The 30% deposit is kept." },
      { when: "7 days before or less", what: "50% of the total price is due." },
    ],
    cta: {
      label: "Simulator",
      line1: "Estimate your quote",
      line2: "in 1 minute.",
      body: "Choose your package and options, see the amount, and receive your estimate by email. Reply within 24 working hours.",
      quote: "Get my quote",
    },
  },
};
