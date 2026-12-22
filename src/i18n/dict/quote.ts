// Textes du simulateur d'estimation (page et formulaire).
// `{price}` est remplacé par un montant formaté dans la langue de la page.

import type { Lang } from "../config.ts";

export type QuoteFormText = {
  step1: string;
  step2: string;
  step3: string;
  express: string;
  licence: string;
  associatif: string;
  extraHours: string;
  perHour: string;
  removeHour: string;
  addHour: string;
  travel: string;
  travelNote: string;
  presets: [string, string, string, string];
  kmOther: string;
  kmUnit: string;
  fields: {
    name: string;
    namePh: string;
    structure: string;
    structurePh: string;
    email: string;
    emailPh: string;
    phone: string;
    phonePh: string;
    date: string;
    datePh: string;
    place: string;
    placePh: string;
    message: string;
    messagePh: string;
    website: string;
  };
  summaryTitle: string;
  pickFormula: string;
  total: string;
  vatNote: string;
  sending: string;
  submit: string;
  disclaimerStrong: string;
  disclaimer: string;
  chooseFirst: string;
  missing: string;
  kmPlaceholder: string;
  travelIncluded: string;
  barLabel: string;
  sendFailed: string;
  network: string;
  success: { label: string; title: string; before: string; after: string };
};

export type QuoteDict = {
  page: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    titleHtml: string;
    intro: string;
    noticeStrong: string;
    notice: string;
  };
  form: QuoteFormText;
};

export const quote: Record<Lang, QuoteDict> = {
  fr: {
    page: {
      metaTitle: "Devis photo en ligne, estimez votre prestation",
      metaDescription:
        "Estimez en 1 minute le prix d'un photographe outdoor, sport et événementiel basé à Chamonix Mont-Blanc : choisissez votre formule et vos options, recevez votre estimation par e-mail.",
      eyebrow: "Simulateur d'estimation · sans engagement",
      titleHtml: "Estimez <em>votre devis</em>",
      intro:
        "Choisissez votre formule et vos options : le montant se calcule en direct. Laissez vos coordonnées et recevez votre estimation par e-mail. Je reviens vers vous sous 24 h ouvrées pour établir le devis définitif ensemble.",
      noticeStrong: "Ceci est une estimation indicative",
      notice:
        ", pas un devis définitif. Le montant peut varier selon les contraintes réelles (durée, déplacement, droits) ; je confirme toujours le devis final avec vous avant toute réservation.",
    },
    form: {
      step1: "1 · Votre formule",
      step2: "2 · Options",
      step3: "3 · Vos coordonnées",
      express: "Livraison express : 20 photos le soir même",
      licence: "Licence publicité / print (ads, catalogue, affichage)",
      associatif: "Tarif associatif : club, comité ou association loi 1901",
      extraHours: "Heures supplémentaires",
      perHour: "{price} / heure",
      removeHour: "Retirer une heure",
      addHour: "Ajouter une heure",
      travel: "Déplacement : aller-retour depuis Chamonix",
      travelNote: "30 km inclus, puis {price}/km",
      presets: [
        "Vallée de Chamonix · inclus",
        "Genève · ~160 km",
        "Annecy · ~200 km",
        "Lyon · ~440 km",
      ],
      kmOther: "Autre",
      kmUnit: "km aller-retour",
      fields: {
        name: "Nom",
        namePh: "Nom et prénom",
        structure: "Structure / marque",
        structurePh: "Club, marque, agence, événement…",
        email: "E-mail",
        emailPh: "vous@email.com",
        phone: "Téléphone",
        phonePh: "+33 6 …",
        date: "Date souhaitée",
        datePh: "ex. 14 février 2027",
        place: "Lieu",
        placePh: "Chamonix, Annecy…",
        message: "Détails du projet",
        messagePh: "Contexte, attentes, nombre de participants…",
        website: "Site web",
      },
      summaryTitle: "Votre estimation",
      pickFormula: "Sélectionnez une formule pour voir le montant.",
      total: "Total estimé",
      vatNote: "TVA non applicable · estimation",
      sending: "Envoi…",
      submit: "Recevoir mon estimation par e-mail",
      disclaimerStrong: "Estimation indicative, pas un devis définitif.",
      disclaimer:
        "Le devis final vous est confirmé sous 24 h ouvrées. Remontées, hébergement et repas éventuels facturés au réel.",
      chooseFirst: "Choisissez d'abord une formule à l'étape 1.",
      missing: "Indiquez votre nom et votre e-mail pour recevoir l'estimation.",
      kmPlaceholder: "ex. 320",
      travelIncluded: "30 km inclus",
      barLabel: "Voir le détail de l'estimation",
      sendFailed: "Envoi impossible pour le moment.",
      network: "Erreur réseau. Réessayez dans un instant.",
      success: {
        label: "Estimation",
        title: "Merci, c'est envoyé !",
        before: "Votre estimation à ",
        after:
          " vous a été envoyée par e-mail. Je reviens vers vous sous 24 h ouvrées pour finaliser le devis ensemble.",
      },
    },
  },
  en: {
    page: {
      metaTitle: "Online photo quote, estimate your shoot",
      metaDescription:
        "Estimate the cost of an outdoor, sports and event photographer based in Chamonix Mont-Blanc in 1 minute: choose your package and options, receive your estimate by email.",
      eyebrow: "Estimate simulator · no commitment",
      titleHtml: "Estimate <em>your quote</em>",
      intro:
        "Choose your package and options: the amount updates live. Leave your details and receive your estimate by email. I get back to you within 24 working hours to draw up the final quote together.",
      noticeStrong: "This is an indicative estimate",
      notice:
        ", not a final quote. The amount may change with the real constraints (duration, travel, usage rights); I always confirm the final quote with you before any booking.",
    },
    form: {
      step1: "1 · Your package",
      step2: "2 · Options",
      step3: "3 · Your details",
      express: "Express delivery: 20 photos the same evening",
      licence: "Advertising / print licence (ads, catalogue, billboards)",
      associatif: "Non-profit rate: club, committee or non-profit association",
      extraHours: "Extra hours",
      perHour: "{price} / hour",
      removeHour: "Remove one hour",
      addHour: "Add one hour",
      travel: "Travel: return trip from Chamonix",
      travelNote: "30 km included, then {price}/km",
      presets: [
        "Chamonix valley · included",
        "Geneva · ~160 km",
        "Annecy · ~200 km",
        "Lyon · ~440 km",
      ],
      kmOther: "Other",
      kmUnit: "km return trip",
      fields: {
        name: "Name",
        namePh: "First and last name",
        structure: "Company / brand",
        structurePh: "Club, brand, agency, event…",
        email: "Email",
        emailPh: "you@email.com",
        phone: "Phone",
        phonePh: "+44 …",
        date: "Preferred date",
        datePh: "e.g. 14 February 2027",
        place: "Location",
        placePh: "Chamonix, Annecy…",
        message: "Project details",
        messagePh: "Context, expectations, number of people…",
        website: "Website",
      },
      summaryTitle: "Your estimate",
      pickFormula: "Select a package to see the amount.",
      total: "Estimated total",
      vatNote: "VAT not applicable · estimate",
      sending: "Sending…",
      submit: "Get my estimate by email",
      disclaimerStrong: "Indicative estimate, not a final quote.",
      disclaimer:
        "The final quote is confirmed within 24 working hours. Lift passes, accommodation and meals, if any, are charged at cost.",
      chooseFirst: "Please choose a package in step 1 first.",
      missing: "Please enter your name and email to receive the estimate.",
      kmPlaceholder: "e.g. 320",
      travelIncluded: "30 km included",
      barLabel: "See the estimate details",
      sendFailed: "Sending is not possible right now.",
      network: "Network error. Please try again in a moment.",
      success: {
        label: "Estimate",
        title: "Thank you, it's on its way!",
        before: "Your estimate of ",
        after:
          " has been sent to you by email. I get back to you within 24 working hours to finalise the quote together.",
      },
    },
  },
};
