import GalleryAccessView from "@/site/galerie/GalleryAccessView";
import { galleryAccessMetadata } from "@/site/galerie/metadata";

export const metadata = galleryAccessMetadata("fr");

export default function GalleryAccessPage() {
  return <GalleryAccessView lang="fr" />;
}
