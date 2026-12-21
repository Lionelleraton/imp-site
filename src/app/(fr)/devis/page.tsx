import QuoteView from "@/site/devis/QuoteView";
import { quoteMetadata } from "@/site/pricing/metadata";

export const metadata = quoteMetadata("fr");

export default function DevisPage() {
  return <QuoteView lang="fr" />;
}
