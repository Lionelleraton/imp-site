import type { ReactNode } from "react";
import DarkChrome, { spaceMono } from "../../components/DarkChrome";
import ThemeBar from "./ThemeBar";
import "../portfolio.css";

/** Habillage commun aux pages de thème : la barre de thèmes persiste d'un thème à l'autre. */
export default function ThemeLayout({ children }: { children: ReactNode }) {
  return (
    <DarkChrome>
      <ThemeBar monoClass={spaceMono.className} />
      {children}
    </DarkChrome>
  );
}
