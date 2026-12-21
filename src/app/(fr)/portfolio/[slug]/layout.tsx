import type { ReactNode } from "react";
import ThemeShell from "@/site/portfolio/ThemeShell";

export default function ThemeLayout({ children }: { children: ReactNode }) {
  return <ThemeShell lang="fr">{children}</ThemeShell>;
}
