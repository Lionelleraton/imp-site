import GalleryAccessView from "@/site/galerie/GalleryAccessView";
import { galleryAccessMetadata } from "@/site/galerie/metadata";

export const metadata = galleryAccessMetadata("en");

export default function ClientAreaPage() {
  return <GalleryAccessView lang="en" />;
}
