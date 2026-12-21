import type { ReactNode } from "react";
import DarkChrome, { spaceMono } from "@/site/chrome/DarkChrome";
import ThemeBar from "./ThemeBar";
import { PORTFOLIO_THEMES } from "@/data/portfolio-themes";
import "../portfolio.css";

const THEME_NAV = PORTFOLIO_THEMES.map(({ slug, title }) => ({ slug, title }));

/** Habillage commun aux pages de thème : la barre de thèmes persiste d'un thème à l'autre. */
export default function ThemeLayout({ children }: { children: ReactNode }) {
  return (
    <DarkChrome lang="fr">
      <ThemeBar themes={THEME_NAV} monoClass={spaceMono.className} />
      {children}
    </DarkChrome>
  );
}
