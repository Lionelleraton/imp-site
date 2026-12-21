import type { Metadata } from "next";
import { OG_LOCALE, type Lang } from "@/i18n/config";
import { alternatesFor, type RouteKey } from "@/i18n/routes";
import { brands } from "@/i18n/dict/brands";
import { about } from "@/i18n/dict/about";
import { getTheme } from "@/data/portfolio-themes";

function pageMetadata(
  key: RouteKey,
  lang: Lang,
  title: string,
  description: string,
  image: { url: string; width: number; height: number },
): Metadata {
  const alternates = alternatesFor(key, lang);
  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      type: "website",
      locale: OG_LOCALE[lang],
      images: [image],
    },
  };
}

export function brandsMetadata(lang: Lang): Metadata {
  const t = brands[lang];
  const cover = getTheme("marques")?.cover;
  return pageMetadata(
    "brands",
    lang,
    t.metaTitle,
    t.metaDescription,
    cover
      ? { url: cover.src, width: cover.width, height: cover.height }
      : { url: "/imp-images/lionel-jouannaud.jpg", width: 900, height: 1600 },
  );
}

export function aboutMetadata(lang: Lang): Metadata {
  const t = about[lang];
  return pageMetadata("about", lang, t.metaTitle, t.metaDescription, {
    url: "/imp-images/lionel-jouannaud.jpg",
    width: 900,
    height: 1600,
  });
}
