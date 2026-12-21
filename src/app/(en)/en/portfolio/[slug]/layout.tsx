import type { ReactNode } from "react";
import ThemeShell from "@/site/portfolio/ThemeShell";

export default function EnglishThemeLayout({ children }: { children: ReactNode }) {
  return <ThemeShell lang="en">{children}</ThemeShell>;
}
