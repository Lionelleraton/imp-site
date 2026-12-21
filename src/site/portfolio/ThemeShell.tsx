import type { ReactNode } from "react";
import DarkChrome, { spaceMono } from "@/site/chrome/DarkChrome";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { portfolio } from "@/i18n/dict/portfolio";
import { getPortfolioThemes } from "@/data/portfolio-themes";
import ThemeBar from "./ThemeBar";
import "./portfolio.css";

/** Habillage commun aux pages de thème : la barre de thèmes persiste d'un thème à l'autre. */
export default function ThemeShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = portfolio[lang].theme;
  const themes = getPortfolioThemes(lang).map(({ key, slug, title }) => ({
    slug,
    title,
    href: pathFor("theme", lang, { slug: key }),
  }));
  return (
    <DarkChrome lang={lang}>
      <ThemeBar
        themes={themes}
        monoClass={spaceMono.className}
        allHref={pathFor("portfolio", lang)}
        allLabel={t.all}
        label={t.barLabel}
      />
      {children}
    </DarkChrome>
  );
}
