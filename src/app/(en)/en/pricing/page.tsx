import PricingView from "@/site/pricing/PricingView";
import { pricingMetadata } from "@/site/pricing/metadata";

export const metadata = pricingMetadata("en");

export default function EnglishPricingPage() {
  return <PricingView lang="en" />;
}
