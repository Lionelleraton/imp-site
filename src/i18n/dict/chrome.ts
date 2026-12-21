// Textes de l'habillage commun : menu, pied de page, bandeau cookies,
// métadonnées par défaut de chaque langue.

import type { Lang } from "../config.ts";

export type ChromeDict = {
  site: { title: string; description: string; ogAlt: string };
  homeLabel: string;
  nav: { portfolio: string; brands: string; about: string; pricing: string; clientArea: string };
  quote: string;
  contact: string;
  menu: { open: string; close: string; dialog: string; nav: string };
  lang: { label: string; fr: string; en: string };
  footer: {
    tagline: string;
    legalNotice: string;
    terms: string;
    privacy: string;
    cookies: string;
    languages: string;
  };
  cookieBanner: {
    label: string;
    title: string;
    body: string;
    more: string;
    refuse: string;
    accept: string;
  };
};

export const chrome: Record<Lang, ChromeDict> = {
  fr: {
    site: {
      title: "Photographe outdoor et sport pour les marques · Chamonix, Alpes",
      description:
        "Lionel Jouannaud, photographe outdoor, sport et événementiel basé à Chamonix. Campagnes de marque, athlètes en action, produits en conditions réelles, en français et en anglais.",
      ogAlt: "Photographe outdoor et sport pour les marques à Chamonix",
    },
    homeLabel: "InMotion Performance, accueil",
    nav: {
      portfolio: "Portfolio",
      brands: "Marques",
      about: "À propos",
      pricing: "Tarifs",
      clientArea: "Espace client",
    },
    quote: "Faire un devis",
    contact: "Contact",
    menu: {
      open: "Ouvrir le menu",
      close: "Fermer le menu",
      dialog: "Menu de navigation",
      nav: "Navigation mobile",
    },
    lang: { label: "Langue du site", fr: "Français", en: "English" },
    footer: {
      tagline: "Chamonix Mont-Blanc · Photographe outdoor et sport",
      legalNotice: "Mentions légales",
      terms: "CGU",
      privacy: "Confidentialité",
      cookies: "Gérer les cookies",
      languages: "Je travaille en français et en anglais.",
    },
    cookieBanner: {
      label: "Consentement aux cookies",
      title: "Cookies.",
      body: "Google Analytics mesure l'audience du site, uniquement avec votre accord.",
      more: "En savoir plus",
      refuse: "Refuser",
      accept: "Accepter",
    },
  },
  en: {
    site: {
      title: "Outdoor and sports photographer for brands · Chamonix, French Alps",
      description:
        "Lionel Jouannaud, outdoor, sports and event photographer based in Chamonix. Brand campaigns, athletes in action, products in real conditions, in English and French.",
      ogAlt: "Outdoor and sports photographer for brands in Chamonix",
    },
    homeLabel: "InMotion Performance, home",
    nav: {
      portfolio: "Portfolio",
      brands: "Brands",
      about: "About",
      pricing: "Pricing",
      clientArea: "Client area",
    },
    quote: "Get a quote",
    contact: "Contact",
    menu: {
      open: "Open the menu",
      close: "Close the menu",
      dialog: "Navigation menu",
      nav: "Mobile navigation",
    },
    lang: { label: "Site language", fr: "Français", en: "English" },
    footer: {
      tagline: "Chamonix Mont-Blanc · Outdoor and sports photographer",
      legalNotice: "Legal notice",
      terms: "Terms of use",
      privacy: "Privacy",
      cookies: "Cookie settings",
      languages: "I work in English and French.",
    },
    cookieBanner: {
      label: "Cookie consent",
      title: "Cookies.",
      body: "Google Analytics measures the site's audience, only with your consent.",
      more: "Learn more",
      refuse: "Decline",
      accept: "Accept",
    },
  },
};
