import DarkChrome, { spaceMono } from "@/site/chrome/DarkChrome";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { portfolio } from "@/i18n/dict/portfolio";
import { LEGACY_HASH_TO_THEME, getPortfolioThemes } from "@/data/portfolio-themes";
import { SITE_URL } from "@/app/site-url";
import ThemeCard from "./ThemeCard";
import LegacyHashRedirect from "./LegacyHashRedirect";
import PortfolioCta from "./PortfolioCta";
import "./portfolio.css";

const mono = spaceMono.className;

export default function PortfolioIndexView({ lang }: { lang: Lang }) {
  const t = portfolio[lang];
  const themes = getPortfolioThemes(lang);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t.index.jsonLdName,
    url: `${SITE_URL}${pathFor("portfolio", lang)}`,
    inLanguage: lang,
    author: { "@type": "Person", name: "Lionel Jouannaud" },
    hasPart: themes.map((theme) => ({
      "@type": "ImageGallery",
      name: theme.title,
      description: theme.description,
      url: `${SITE_URL}${pathFor("theme", lang, { slug: theme.key })}`,
      image: `${SITE_URL}${theme.cover.src}`,
    })),
  };

  return (
    <DarkChrome lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {lang === "fr" ? <LegacyHashRedirect map={LEGACY_HASH_TO_THEME} /> : null}
      <main className="mx-auto w-full max-w-[1300px] px-[clamp(20px,5vw,64px)] pb-24 pt-14 sm:pt-20">
        <p className={`${mono} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>{t.index.eyebrow}</p>
        <h1 className="pf-mask mt-5 text-[clamp(2.4rem,7vw,4.4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.025em]">
          <span>{t.index.title}</span>
        </h1>
        <div className="mt-6 grid gap-4 text-[16.5px] leading-[1.7] text-[#5E655D] lg:grid-cols-2 lg:gap-10">
          <p>{t.index.intro[0]}</p>
          <p>{t.index.intro[1]}</p>
        </div>

        <div className="group/grid mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:pb-16 lg:[&>*:nth-child(3n+2)]:translate-y-16">
          {themes.map((theme, i) => (
            <ThemeCard
              key={theme.key}
              theme={theme}
              index={i}
              monoClass={mono}
              href={pathFor("theme", lang, { slug: theme.key })}
              photosLabel={t.theme.photos}
            />
          ))}
        </div>

        <PortfolioCta monoClass={mono} lang={lang} />
      </main>
    </DarkChrome>
  );
}
