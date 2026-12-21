import "../globals.css";
import RootDocument from "@/site/RootDocument";
import { rootMetadata } from "@/site/root-metadata";

export const metadata = rootMetadata("fr");

export default function FrenchRootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="fr">{children}</RootDocument>;
}
