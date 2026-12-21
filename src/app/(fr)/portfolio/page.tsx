import PortfolioIndexView from "@/site/portfolio/PortfolioIndexView";
import { portfolioIndexMetadata } from "@/site/portfolio/metadata";

export const metadata = portfolioIndexMetadata("fr");

export default function PortfolioPage() {
  return <PortfolioIndexView lang="fr" />;
}
