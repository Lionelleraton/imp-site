import AboutView from "@/site/about/AboutView";
import { aboutMetadata } from "@/site/brands/metadata";

export const metadata = aboutMetadata("fr");

export default function AboutPage() {
  return <AboutView lang="fr" />;
}
