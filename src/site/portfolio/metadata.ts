import type { Metadata } from "next";
import { OG_LOCALE, type Lang } from "@/i18n/config";
import { alternatesFor } from "@/i18n/routes";
import { portfolio } from "@/i18n/dict/portfolio";
import { getPortfolioThemes, getTheme } from "@/data/portfolio-themes";

export function portfolioIndexMetadata(lang: Lang): Metadata {
  const t = portfolio[lang].index;
  const cover = getPortfolioThemes(lang)[0].cover;
  const alternates = alternatesFor("portfolio", lang);
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates,
    openGraph: {
      title: t.ogTitle,
      description: t.ogDescription,
      url: alternates.canonical,
      type: "website",
      locale: OG_LOCALE[lang],
      images: [{ url: cover.src, width: cover.width, height: cover.height }],
    },
  };
}

export function themeMetadata(lang: Lang, slug: string): Metadata {
  const theme = getTheme(slug, lang);
  if (!theme) return {};
  const alternates = alternatesFor("theme", lang, { slug: theme.key });
  return {
    title: { absolute: theme.seoTitle },
    description: theme.seoDescription,
    alternates,
    openGraph: {
      title: theme.seoTitle,
      description: theme.seoDescription,
      url: alternates.canonical,
      type: "website",
      locale: OG_LOCALE[lang],
      images: [{ url: theme.cover.src, width: theme.cover.width, height: theme.cover.height }],
    },
  };
}
