import type { Metadata } from "next";
import type { Lang } from "@/i18n/config";
import { alternatesFor } from "@/i18n/routes";
import { gallery } from "@/i18n/dict/gallery";

const NO_INDEX = { index: false, follow: false, nocache: true } as const;

export function galleryAccessMetadata(lang: Lang): Metadata {
  const t = gallery[lang].access;
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: alternatesFor("clientArea", lang),
    robots: NO_INDEX,
  };
}

export function galleryPageMetadata(lang: Lang): Metadata {
  const t = gallery[lang].page;
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: { canonical: alternatesFor("clientArea", lang).canonical },
    robots: NO_INDEX,
  };
}
