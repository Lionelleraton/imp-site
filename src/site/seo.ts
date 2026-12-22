// Données structurées (schema.org) communes à toutes les pages, accueil compris.
// Une seule source pour les coordonnées (contact.ts) et les prix (devis-pricing.ts).

import type { Lang } from "../i18n/config.ts";
import { SITE_URL } from "../app/site-url.ts";
import { CONTACT } from "./contact.ts";
import { localizedFormules } from "../lib/devis-pricing.ts";

const BUSINESS_ID = `${SITE_URL}/#business`;
export const PERSON_ID = `${SITE_URL}/#lionel-jouannaud`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const TEXT = {
  fr: {
    alternateName: "Lionel Jouannaud Photographe",
    description:
      "Photographe outdoor et sport pour les marques et les agences, basé à Chamonix dans les Alpes. Photographe accrédité de l'équipe de Grande-Bretagne à la Coupe du monde de biathlon du Grand-Bornand 2026. Campagnes, athlètes en action, produits en conditions réelles et événements, en français et en anglais.",
    jobTitle: "Photographe outdoor, sport et événementiel",
    personDescription:
      "Lionel Jouannaud, photographe sport, outdoor et événementiel basé à Chamonix Mont-Blanc, fondateur d'InMotion Performance en 2025. Photographe accrédité de l'équipe de Grande-Bretagne à la Coupe du monde de biathlon du Grand-Bornand 2026.",
    knowsAbout: [
      "Photographie outdoor",
      "Photographie de marque",
      "Photographie sportive",
      "Photographie événementielle",
      "Trail",
      "Ski",
      "Biathlon",
      "Shooting produits outdoor",
    ],
  },
  en: {
    alternateName: "Lionel Jouannaud Photography",
    description:
      "Outdoor and sports photographer for brands and agencies, based in Chamonix in the French Alps. Accredited photographer for the Great Britain team at the 2026 Biathlon World Cup in Le Grand-Bornand. Campaigns, athletes in action, products in real conditions and events, in English and French.",
    jobTitle: "Outdoor, sports and event photographer",
    personDescription:
      "Lionel Jouannaud, sports, outdoor and event photographer based in Chamonix Mont-Blanc, who founded InMotion Performance in 2025. Accredited photographer for the Great Britain team at the 2026 Biathlon World Cup in Le Grand-Bornand.",
    knowsAbout: [
      "Outdoor photography",
      "Brand photography",
      "Sports photography",
      "Event photography",
      "Trail running",
      "Skiing",
      "Biathlon",
      "Outdoor product photography",
    ],
  },
} as const;

const AREA_SERVED = [
  "Chamonix-Mont-Blanc",
  "Pays du Mont-Blanc",
  "Annecy",
  "Haute-Savoie",
  "Alpes françaises",
];

export type JsonLdNode = Record<string, unknown>;

export function siteJsonLd(lang: Lang): JsonLdNode[] {
  const t = TEXT[lang];
  const homeUrl = lang === "en" ? `${SITE_URL}/en` : `${SITE_URL}/`;
  const address = {
    "@type": "PostalAddress",
    streetAddress: CONTACT.address.street,
    postalCode: CONTACT.address.postalCode,
    addressLocality: CONTACT.address.locality,
    addressRegion: CONTACT.address.region,
    addressCountry: CONTACT.address.country,
  };

  return [
    {
      "@context": "https://schema.org",
      "@type": ["ProfessionalService", "LocalBusiness"],
      "@id": BUSINESS_ID,
      name: CONTACT.company,
      alternateName: t.alternateName,
      description: t.description,
      url: homeUrl,
      image: `${SITE_URL}/hero-social.jpg`,
      logo: `${SITE_URL}/icon.png`,
      email: CONTACT.email,
      telephone: CONTACT.phoneE164,
      priceRange: "€€",
      foundingDate: String(CONTACT.foundingYear),
      founder: { "@id": PERSON_ID },
      address,
      areaServed: AREA_SERVED.map((name) => ({ "@type": "Place", name })),
      knowsLanguage: ["fr", "en"],
      knowsAbout: [...t.knowsAbout],
      sameAs: [CONTACT.instagramUrl],
      makesOffer: localizedFormules(lang).map((f) => ({
        "@type": "Offer",
        name: f.name,
        price: String(f.price),
        priceCurrency: "EUR",
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": PERSON_ID,
      name: CONTACT.founder,
      url: lang === "en" ? `${SITE_URL}/en/about` : `${SITE_URL}/a-propos`,
      jobTitle: t.jobTitle,
      description: t.personDescription,
      image: `${SITE_URL}/imp-images/lionel-jouannaud.jpg`,
      worksFor: { "@id": BUSINESS_ID },
      knowsAbout: t.knowsAbout,
      knowsLanguage: ["fr", "en"],
      homeLocation: { "@type": "Place", name: "Chamonix-Mont-Blanc" },
      sameAs: [CONTACT.instagramUrl],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: CONTACT.company,
      url: homeUrl,
      inLanguage: lang === "en" ? "en" : "fr",
      publisher: { "@id": BUSINESS_ID },
    },
  ];
}

export function faqJsonLd(items: { q: string; a: string }[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
