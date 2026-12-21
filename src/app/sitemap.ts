import type { MetadataRoute } from "next";
import { buildSitemap } from "@/site/sitemap-entries";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap();
}
