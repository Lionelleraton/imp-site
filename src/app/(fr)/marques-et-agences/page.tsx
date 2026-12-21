import BrandsView from "@/site/brands/BrandsView";
import { brandsMetadata } from "@/site/brands/metadata";

export const metadata = brandsMetadata("fr");

export default function BrandsPage() {
  return <BrandsView lang="fr" />;
}
