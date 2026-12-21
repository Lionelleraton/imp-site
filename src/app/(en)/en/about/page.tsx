import AboutView from "@/site/about/AboutView";
import { aboutMetadata } from "@/site/brands/metadata";

export const metadata = aboutMetadata("en");

export default function EnglishAboutPage() {
  return <AboutView lang="en" />;
}
