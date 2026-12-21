import BrandsView from "@/site/brands/BrandsView";
import { brandsMetadata } from "@/site/brands/metadata";

export const metadata = brandsMetadata("en");

export default function EnglishBrandsPage() {
  return <BrandsView lang="en" />;
}
