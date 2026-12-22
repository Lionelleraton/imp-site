import type { ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { footerHtml, headerHtml } from "@/site/html/chrome";

/** En-tête et pied de page identiques à ceux des pages statiques. */
export default function SiteChrome({
  lang,
  altHref,
  children,
}: {
  lang: Lang;
  /** La même page dans l'autre langue (à défaut, son accueil). */
  altHref: string;
  children: ReactNode;
}) {
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: headerHtml(lang, null, altHref) }} />
      <main id="contenu">{children}</main>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: footerHtml(lang) }} />
    </>
  );
}
