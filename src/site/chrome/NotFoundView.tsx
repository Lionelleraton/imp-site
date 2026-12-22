import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import SiteChrome from "./SiteChrome";

const TEXT = {
  fr: {
    eyebrow: "Erreur 404",
    title: "Page introuvable",
    body: "Le lien est peut-être ancien ou la page a été déplacée.",
    home: "Retour à l'accueil",
    portfolio: "Voir le portfolio",
  },
  en: {
    eyebrow: "Error 404",
    title: "Page not found",
    body: "The link may be old, or the page has moved.",
    home: "Back to the home page",
    portfolio: "See the portfolio",
  },
} as const;

export default function NotFoundView({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <SiteChrome lang={lang} altHref={pathFor("home", lang === "fr" ? "en" : "fr")}>
      <section className="nf wrap">
        <p className="label">{t.eyebrow}</p>
        <h1 className="h1-page">{t.title}</h1>
        <p>{t.body}</p>
        <div className="actions">
          <a className="btn btn-ink" href={pathFor("home", lang)}>
            {t.home}
          </a>
          <a className="btn btn-line" href={pathFor("portfolio", lang)}>
            {t.portfolio}
          </a>
        </div>
      </section>
    </SiteChrome>
  );
}
