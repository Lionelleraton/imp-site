import PortfolioIndexView from "@/site/portfolio/PortfolioIndexView";
import { portfolioIndexMetadata } from "@/site/portfolio/metadata";

export const metadata = portfolioIndexMetadata("en");

export default function EnglishPortfolioPage() {
  return <PortfolioIndexView lang="en" />;
}
