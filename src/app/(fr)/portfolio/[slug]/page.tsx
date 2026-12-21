import type { Metadata } from "next";
import ThemeView from "@/site/portfolio/ThemeView";
import { themeMetadata } from "@/site/portfolio/metadata";
import { getPortfolioThemes } from "@/data/portfolio-themes";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPortfolioThemes("fr").map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return themeMetadata("fr", (await params).slug);
}

export default async function ThemePage({ params }: Params) {
  return <ThemeView lang="fr" slug={(await params).slug} />;
}
