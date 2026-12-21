import PricingView from "@/site/pricing/PricingView";
import { pricingMetadata } from "@/site/pricing/metadata";

export const metadata = pricingMetadata("fr");

export default function TarifsPage() {
  return <PricingView lang="fr" />;
}
