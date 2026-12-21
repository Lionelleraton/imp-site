import type { ReactNode } from "react";
import { HTML_LANG, type Lang } from "@/i18n/config";
import { chrome } from "@/i18n/dict/chrome";
import { pathFor } from "@/i18n/routes";
import { siteJsonLd } from "@/site/seo";
import CookieConsent from "@/site/chrome/CookieConsent";

/** Document HTML commun aux deux mises en page racines (une par langue). */
export default function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={HTML_LANG[lang]}>
      <body className="min-h-screen bg-surface text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(lang)) }}
        />
        {children}
        <CookieConsent text={chrome[lang].cookieBanner} privacyHref={pathFor("privacy", lang)} />
      </body>
    </html>
  );
}
