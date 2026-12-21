import type { Metadata } from "next";
import { OG_LOCALE, type Lang } from "@/i18n/config";
import { alternatesFor } from "@/i18n/routes";
import { pricing } from "@/i18n/dict/pricing";
import { quote } from "@/i18n/dict/quote";

export function pricingMetadata(lang: Lang): Metadata {
  const t = pricing[lang];
  const alternates = alternatesFor("pricing", lang);
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates,
    openGraph: {
      title: t.metaTitle,
      description: t.metaDescription,
      url: alternates.canonical,
      type: "website",
      locale: OG_LOCALE[lang],
    },
  };
}

export function quoteMetadata(lang: Lang): Metadata {
  const t = quote[lang].page;
  const alternates = alternatesFor("quote", lang);
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates,
    openGraph: {
      title: t.metaTitle,
      description: t.metaDescription,
      url: alternates.canonical,
      type: "website",
      locale: OG_LOCALE[lang],
    },
  };
}
