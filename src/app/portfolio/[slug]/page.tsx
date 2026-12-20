import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { spaceMono } from "../../components/DarkChrome";
import PortfolioCta from "../PortfolioCta";
import ThemeGallery from "./ThemeGallery";
import { PORTFOLIO_THEMES, getNextTheme, getTheme } from "@/data/portfolio-themes";
import { SITE_URL } from "../../site-url";

const mono = spaceMono.className;

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PORTFOLIO_THEMES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const theme = getTheme((await params).slug);
  if (!theme) return {};
  const url = `/portfolio/${theme.slug}`;
  return {
    title: { absolute: theme.seoTitle },
    description: theme.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: theme.seoTitle,
      description: theme.seoDescription,
      url,
      type: "website",
      images: [{ url: theme.cover.src, width: theme.cover.width, height: theme.cover.height }],
    },
  };
}

export default async function ThemePage({ params }: Params) {
  const theme = getTheme((await params).slug);
  if (!theme) notFound();
  const next = getNextTheme(theme.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: theme.title,
    description: theme.description,
    url: `${SITE_URL}/portfolio/${theme.slug}`,
    author: { "@type": "Person", name: "Lionel Jouannaud" },
    image: theme.photos.map((p) => ({
      "@type": "ImageObject",
      contentUrl: `${SITE_URL}${p.src}`,
      name: p.alt,
      width: p.width,
      height: p.height,
      creator: { "@type": "Person", name: "Lionel Jouannaud" },
      creditText: "Lionel Jouannaud, InMotion Performance",
    })),
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] px-[clamp(20px,5vw,64px)] pb-24 pt-6 sm:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
        <div className="order-2 lg:order-1 lg:pb-4">
          <p className={`${mono} pf-rise text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>
            {theme.number} / {String(PORTFOLIO_THEMES.length).padStart(2, "0")}
          </p>
          <h1 className="mt-4 text-[clamp(2.3rem,6.4vw,5.2rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em]">
            {theme.title.split(" · ").map((part, i) => (
              <span key={part} className="pf-mask">
                <span style={{ animationDelay: `${120 + i * 90}ms` }}>{part}</span>
              </span>
            ))}
          </h1>
          <p
            className="pf-rise mt-6 max-w-[46ch] text-[16.5px] leading-[1.7] text-[#5E655D]"
            style={{ animationDelay: "260ms" }}
          >
            {theme.description}
          </p>
          <p
            className={`${mono} pf-rise mt-5 text-[11.5px] uppercase tracking-[0.18em] text-[#1F2724]`}
            style={{ animationDelay: "320ms" }}
          >
            {theme.photos.length} photos
          </p>
        </div>

        <ViewTransition name={`theme-cover-${theme.slug}`}>
          <div
            className="relative order-1 -mx-[clamp(20px,5vw,64px)] h-[70svh] overflow-hidden sm:mx-0 sm:rounded-[4px] lg:order-2 lg:aspect-[4/5] lg:h-[78svh] lg:max-h-[860px]"
            style={{ backgroundColor: theme.cover.color }}
          >
            <Image
              src={theme.cover.src}
              alt={theme.cover.alt}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </ViewTransition>
      </header>

      <div className="mt-16 sm:mt-20">
        <ThemeGallery theme={theme} monoClass={mono} />
      </div>

      <Link
        href={`/portfolio/${next.slug}`}
        className="group/next mt-24 block border-t border-[rgba(31,39,36,0.14)] pt-8"
      >
        <span className={`${mono} text-[11.5px] uppercase tracking-[0.2em] text-[#B15F38]`}>
          Thème suivant
        </span>
        <span className="mt-3 flex items-center justify-between gap-6">
          <span className="text-[clamp(1.8rem,5vw,3.6rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.025em] transition-colors group-hover/next:text-[#B15F38]">
            {next.title}
          </span>
          <span
            aria-hidden
            className="text-[clamp(1.6rem,4vw,3rem)] transition-transform duration-500 group-hover/next:translate-x-2"
          >
            →
          </span>
        </span>
        <span className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          {next.slides.slice(0, 3).map((photo) => (
            <span
              key={photo.src}
              className="relative block aspect-[4/5] overflow-hidden rounded-[3px]"
              style={{ backgroundColor: photo.color }}
            >
              <Image
                src={photo.src}
                alt=""
                fill
                sizes="33vw"
                className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover/next:scale-[1.04]"
              />
            </span>
          ))}
        </span>
      </Link>

      <PortfolioCta monoClass={mono} />
    </main>
  );
}
