import QuoteView from "@/site/devis/QuoteView";
import { quoteMetadata } from "@/site/pricing/metadata";

export const metadata = quoteMetadata("en");

export default function EnglishQuotePage() {
  return <QuoteView lang="en" />;
}
