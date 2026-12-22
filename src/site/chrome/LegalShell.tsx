import type { ReactNode } from "react";
import { pathFor } from "@/i18n/routes";
import SiteChrome from "./SiteChrome";

type LegalShellProps = {
  title: string;
  updatedAt: string;
  intro?: string;
  children: ReactNode;
};

/** Pages légales (confidentialité, CGU, mentions légales), en français uniquement. */
export default function LegalShell({ title, updatedAt, intro, children }: LegalShellProps) {
  return (
    <SiteChrome lang="fr" altHref={pathFor("home", "en")}>
      <div className="wrap">
        <article className="legal">
          <p lang="en" className="legal-en">
            This page is available in French only.
          </p>
          <p className="label">Informations légales</p>
          <h1>{title}</h1>
          <p className="legal-date">Dernière mise à jour&nbsp;: {updatedAt}</p>
          {intro ? <p className="lead">{intro}</p> : null}
          {children}
          <p className="legal-q">
            Une question sur ce document&nbsp;? <a href="/#contact">Écrivez-moi</a>
          </p>
        </article>
      </div>
    </SiteChrome>
  );
}

/** Section titrée du contenu légal. */
export function LegalSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2>{heading}</h2>
      {children}
    </section>
  );
}
