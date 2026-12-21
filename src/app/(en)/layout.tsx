import "../globals.css";
import RootDocument from "@/site/RootDocument";
import { rootMetadata } from "@/site/root-metadata";

export const metadata = rootMetadata("en");

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
