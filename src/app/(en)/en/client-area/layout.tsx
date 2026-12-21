import type { ReactNode } from "react";
import DarkChrome from "@/site/chrome/DarkChrome";

export default function ClientAreaLayout({ children }: { children: ReactNode }) {
  return <DarkChrome lang="en">{children}</DarkChrome>;
}
