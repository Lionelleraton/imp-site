import type { Metadata } from "next";
import NotFoundView from "@/site/chrome/NotFoundView";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NotFoundView lang="fr" />;
}
