import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-url.ts";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/galleries/", "/services/photo/galerie/", "/en/client-area/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
