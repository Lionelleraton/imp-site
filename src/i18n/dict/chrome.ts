// Textes de l'habillage commun : en-tête, menu, bloc contact, pied de page,
// bandeau cookies, textes des interactions (visionneuse, carte) et
// métadonnées par défaut de chaque langue.

import type { Lang } from "../config.ts";

export type ChromeDict = {
  site: { title: string; description: string; ogAlt: string };
  skip: string;
  homeLabel: string;
  navLabel: string;
  nav: { portfolio: string; brands: string; about: string; pricing: string };
  quote: string;
  /** Bouton qui ouvre la fiche contact (.vcf) dans l'app Contacts. */
  saveContact: string;
  menu: { open: string; close: string; nav: string };
  lang: { label: string; fr: string; en: string };
  contact: {
    label: string;
    line1: string;
    line2: string;
    lead: string;
    quote: string;
    pricing: string;
    note: string;
    write: string;
  };
  footer: {
    navLabel: string;
    role: string;
    based: string;
    legalNotice: string;
    terms: string;
    privacy: string;
    cookies: string;
  };
  cookieBanner: {
    label: string;
    title: string;
    body: string;
    more: string;
    refuse: string;
    accept: string;
  };
  ui: {
    lightbox: string;
    close: string;
    prevPhoto: string;
    nextPhoto: string;
    zoomIn: string;
    zoomOut: string;
    place: string;
  };
};

export const chrome: Record<Lang, ChromeDict> = {
  fr: {
    site: {
      title: "Photographe outdoor et sport pour les marques · Chamonix Mont-Blanc",
      description:
        "Lionel Jouannaud, photographe outdoor, sport et événementiel basé à Chamonix Mont-Blanc, partout dans le monde. Campagnes de marque, athlètes en action, produits en conditions réelles, en français et en anglais.",
      ogAlt: "Photographe outdoor et sport pour les marques, basé à Chamonix Mont-Blanc",
    },
    skip: "Aller au contenu",
    homeLabel: "InMotion Performance, accueil",
    navLabel: "Navigation principale",
    nav: {
      portfolio: "Portfolio",
      brands: "Marques & agences",
      about: "À propos",
      pricing: "Tarifs",
    },
    quote: "Estimer mon devis",
    saveContact: "Enregistrer le contact",
    menu: { open: "Ouvrir le menu", close: "Fermer le menu", nav: "Menu mobile" },
    lang: { label: "Langue du site", fr: "Français", en: "English" },
    contact: {
      label: "Contact",
      line1: "Un projet ?",
      line2: "Parlons-en.",
      lead: "Campagne, événement, athlètes ou produits : estimez votre devis en une minute, je reviens vers vous pour établir le devis final ensemble.",
      quote: "Estimer mon devis",
      pricing: "Voir les tarifs",
      note: "Le simulateur donne une estimation. Le devis final se fait ensemble, selon votre projet.",
      write: "Ou écrivez-moi directement :",
    },
    footer: {
      navLabel: "Pied de page",
      role: "Photographe sport et outdoor",
      based: "Basé à Chamonix Mont-Blanc, partout dans le monde",
      legalNotice: "Mentions légales",
      terms: "CGU",
      privacy: "Confidentialité",
      cookies: "Gérer les cookies",
    },
    cookieBanner: {
      label: "Consentement aux cookies",
      title: "Cookies.",
      body: "Google Analytics mesure l'audience du site, uniquement avec votre accord.",
      more: "En savoir plus",
      refuse: "Refuser",
      accept: "Accepter",
    },
    ui: {
      lightbox: "Photo en plein écran",
      close: "Fermer",
      prevPhoto: "Photo précédente",
      nextPhoto: "Photo suivante",
      zoomIn: "Zoomer",
      zoomOut: "Dézoomer",
      place: "Chamonix Mont-Blanc",
    },
  },
  en: {
    site: {
      title: "Outdoor and sports photographer for brands · Chamonix Mont-Blanc",
      description:
        "Lionel Jouannaud, outdoor, sports and event photographer based in Chamonix Mont-Blanc, working worldwide. Brand campaigns, athletes in action, products in real conditions, in English and French.",
      ogAlt: "Outdoor and sports photographer for brands, based in Chamonix Mont-Blanc",
    },
    skip: "Skip to content",
    homeLabel: "InMotion Performance, home",
    navLabel: "Main navigation",
    nav: {
      portfolio: "Portfolio",
      brands: "Brands & agencies",
      about: "About",
      pricing: "Pricing",
    },
    quote: "Get an estimate",
    saveContact: "Save contact",
    menu: { open: "Open the menu", close: "Close the menu", nav: "Mobile menu" },
    lang: { label: "Site language", fr: "Français", en: "English" },
    contact: {
      label: "Contact",
      line1: "A project?",
      line2: "Let's talk.",
      lead: "Campaign, event, athletes or products: get an estimate in one minute, then I get back to you to draw up the final quote together.",
      quote: "Get an estimate",
      pricing: "See pricing",
      note: "The simulator gives an estimate. The final quote is agreed together, based on your project.",
      write: "Or email me directly:",
    },
    footer: {
      navLabel: "Footer",
      role: "Sports and outdoor photographer",
      based: "Based in Chamonix Mont-Blanc, working worldwide",
      legalNotice: "Legal notice",
      terms: "Terms of use",
      privacy: "Privacy",
      cookies: "Cookie settings",
    },
    cookieBanner: {
      label: "Cookie consent",
      title: "Cookies.",
      body: "Google Analytics measures the site's audience, only with your consent.",
      more: "Learn more",
      refuse: "Decline",
      accept: "Accept",
    },
    ui: {
      lightbox: "Full screen photo",
      close: "Close",
      prevPhoto: "Previous photo",
      nextPhoto: "Next photo",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      place: "Chamonix Mont-Blanc",
    },
  },
};
