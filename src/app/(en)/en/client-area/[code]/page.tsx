import GalleryCodeView from "@/site/galerie/GalleryCodeView";
import { galleryPageMetadata } from "@/site/galerie/metadata";
import { PHOTO_GALLERIES } from "@/data/photo-galleries";

type GalleryPageProps = { params: Promise<{ code: string }> };

export const dynamicParams = true;

export async function generateStaticParams() {
  return PHOTO_GALLERIES.map((gallery) => ({ code: gallery.code }));
}

export const metadata = galleryPageMetadata("en");

export default async function ClientGalleryPage({ params }: GalleryPageProps) {
  return <GalleryCodeView lang="en" code={(await params).code} />;
}
