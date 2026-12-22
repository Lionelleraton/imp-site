import type { ReactNode } from "react";
import Script from "next/script";
import { HTML_LANG, type Lang } from "@/i18n/config";
import { siteJsonLd } from "@/site/seo";
import { cookieBannerHtml, siteConfig } from "@/site/html/chrome";

/**
 * Document HTML des pages encore rendues par Next (pages légales, page
 * introuvable). Même feuille de style et même script que les pages statiques.
 */
export default function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={HTML_LANG[lang]}>
      {/* Même feuille de style que les pages statiques (public/site.css), sans passer par le bundler. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <meta name="theme-color" content="#F2F0EB" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/archivo-latin-wdth-normal.woff2" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/site.css" />
      </head>
      <body className="page-next">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(lang)).replace(/</g, "\\u003c") }}
        />
        {children}
        <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: cookieBannerHtml(lang) }} />
        <script
          type="application/json"
          id="site-config"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteConfig(lang)).replace(/</g, "\\u003c") }}
        />
        <Script src="/site.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
