import type { Metadata } from "next";
import { SITE_URL } from "@/app/site-url";
import { OG_LOCALE, type Lang } from "@/i18n/config";
import { chrome } from "@/i18n/dict/chrome";

/** Métadonnées par défaut d'une langue (mise en page racine). */
export function rootMetadata(lang: Lang): Metadata {
  const { title, description, ogAlt } = chrome[lang].site;
  const siteName = "InMotion Performance";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${siteName}` },
    description,
    applicationName: siteName,
    authors: [{ name: "Lionel Jouannaud" }],
    creator: "Lionel Jouannaud",
    category: "Photography",
    openGraph: {
      type: "website",
      locale: OG_LOCALE[lang],
      alternateLocale: [OG_LOCALE[lang === "fr" ? "en" : "fr"]],
      siteName,
      title,
      description,
      images: [{ url: "/hero-social.jpg", width: 1200, height: 800, alt: ogAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/hero-social.jpg"] },
    icons: {
      icon: [
        { url: "/favicon.ico", type: "image/x-icon", sizes: "any" },
        { url: "/favicon.png", type: "image/png" },
        { url: "/icon.png", type: "image/png" },
      ],
      shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
      apple: [{ url: "/apple-touch-icon.png", type: "image/png" }],
    },
  };
}
