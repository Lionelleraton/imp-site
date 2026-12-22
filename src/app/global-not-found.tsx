import type { Metadata } from "next";
import RootDocument from "@/site/RootDocument";
import SiteChrome from "@/site/chrome/SiteChrome";

// Page 404 des adresses qui ne correspondent à aucune page, en français et en
// anglais (le site a deux mises en page racines, une par langue).
export const metadata: Metadata = {
  title: "Page introuvable · Page not found | InMotion Performance",
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <RootDocument lang="fr">
      <SiteChrome lang="fr" altHref="/en">
        <section className="nf wrap">
          <p className="label">Erreur 404 · Error 404</p>
          <h1 className="h1-page">Page introuvable</h1>
          <p lang="en">Page not found. The link may be old, or the page has moved.</p>
          <div className="actions">
            <a className="btn btn-ink" href="/">
              Accueil
            </a>
            <a className="btn btn-line" href="/en" lang="en">
              English home
            </a>
          </div>
        </section>
      </SiteChrome>
    </RootDocument>
  );
}
