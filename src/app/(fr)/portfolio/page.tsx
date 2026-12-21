import type { Metadata } from "next";
import DarkChrome, { spaceMono } from "@/site/chrome/DarkChrome";
import ThemeCard from "./ThemeCard";
import LegacyHashRedirect from "./LegacyHashRedirect";
import PortfolioCta from "./PortfolioCta";
import { LEGACY_HASH_TO_THEME, PORTFOLIO_THEMES } from "@/data/portfolio-themes";
import { SITE_URL } from "@/app/site-url";
import "./portfolio.css";

const mono = spaceMono.className;

export const metadata: Metadata = {
  title: "Portfolio photographe sport, outdoor et événementiel",
  description:
    "Portfolio de Lionel Jouannaud, photographe à Chamonix et Annecy : biathlon, trail, marques outdoor, événementiel, montagne et faune du massif du Mont-Blanc.",
  alternates: { canonical: "/portfolio" },
  openGraph: {
    title: "Portfolio photo sport, outdoor et événementiel | InMotion Performance",
    description:
      "Biathlon, trail, marques, événementiel, montagne et faune : six séries de photos prises à Chamonix, dans le Pays du Mont-Blanc et à Annecy.",
    url: "/portfolio",
    type: "website",
    images: [
      {
        url: PORTFOLIO_THEMES[0].cover.src,
        width: PORTFOLIO_THEMES[0].cover.width,
        height: PORTFOLIO_THEMES[0].cover.height,
      },
    ],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Portfolio InMotion Performance",
  url: `${SITE_URL}/portfolio`,
  author: { "@type": "Person", name: "Lionel Jouannaud" },
  hasPart: PORTFOLIO_THEMES.map((t) => ({
    "@type": "ImageGallery",
    name: t.title,
    description: t.description,
    url: `${SITE_URL}/portfolio/${t.slug}`,
    image: `${SITE_URL}${t.cover.src}`,
  })),
};

export default function PortfolioPage() {
  return (
    <DarkChrome lang="fr">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LegacyHashRedirect map={LEGACY_HASH_TO_THEME} />
      <main className="mx-auto w-full max-w-[1300px] px-[clamp(20px,5vw,64px)] pb-24 pt-14 sm:pt-20">
        <p className={`${mono} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>
          Sport · Outdoor · Événementiel
        </p>
        <h1 className="pf-mask mt-5 text-[clamp(2.4rem,7vw,4.4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.025em]">
          <span>Portfolio</span>
        </h1>
        <div className="mt-6 grid gap-4 text-[16.5px] leading-[1.7] text-[#5E655D] lg:grid-cols-2 lg:gap-10">
          <p>
            Six séries de photos prises sur le terrain, au plus près de l&apos;action : la Coupe
            du monde de biathlon, les training camps, le trail, les shootings de marque,
            l&apos;événementiel et la montagne.
          </p>
          <p>
            Basé entre Chamonix et Annecy, j&apos;interviens dans tout le Pays du Mont-Blanc et en
            Haute-Savoie pour les athlètes, les fédérations, les organisateurs d&apos;événements et
            les marques outdoor.
          </p>
        </div>

        <div className="group/grid mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:pb-16 lg:[&>*:nth-child(3n+2)]:translate-y-16">
          {PORTFOLIO_THEMES.map((theme, i) => (
            <ThemeCard key={theme.slug} theme={theme} index={i} monoClass={mono} />
          ))}
        </div>

        <PortfolioCta monoClass={mono} />
      </main>
    </DarkChrome>
  );
}
