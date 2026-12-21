"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PortfolioTheme } from "@/data/portfolio-themes";
import PortfolioViewer, { type ViewerLabels } from "./PortfolioViewer";

type Props = {
  theme: PortfolioTheme;
  monoClass: string;
  enlargeLabel: string;
  viewerLabels: ViewerLabels;
};

/**
 * Grille en maçonnerie (sans recadrage) des photos d'un thème, avec apparition
 * au défilement. Les séries (page Marques) ont leur nom au-dessus du groupe,
 * jamais sur les photos.
 */
export default function ThemeGallery({ theme, monoClass, enlargeLabel, viewerLabels }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const getSourceElement = useCallback(
    (i: number) =>
      rootRef.current?.querySelector<HTMLElement>(`[data-photo-index="${i}"]`) ?? null,
    [],
  );
  const close = useCallback(() => setOpenIndex(null), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        let batch = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.transitionDelay = `${Math.min(batch, 6) * 70}ms`;
          el.classList.add("is-visible");
          io.unobserve(el);
          batch += 1;
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    root.querySelectorAll(".pf-photo").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [theme.slug]);

  // Index global de chaque photo (ordre de la visionneuse), série après série.
  const offsets = theme.series.map((_, i) =>
    theme.series.slice(0, i).reduce((n, s) => n + s.photos.length, 0),
  );

  return (
    <div ref={rootRef} className="space-y-16">
      {theme.series.map((series, seriesIndex) => (
        <section
          key={series.key}
          id={series.key}
          aria-label={series.title ?? theme.title}
          className="scroll-mt-[140px]"
        >
          {series.title && (
            <div className="mb-6 flex items-baseline gap-4 border-b border-[rgba(31,39,36,0.12)] pb-3">
              <h2 className="text-[clamp(1.2rem,2.4vw,1.6rem)] font-extrabold uppercase tracking-[-0.01em]">
                {series.title}
              </h2>
              <span className={`${monoClass} text-[11px] uppercase tracking-[0.16em] text-[#5E655D]`}>
                {series.photos.length} photos
              </span>
            </div>
          )}
          <div className="columns-2 gap-2 sm:gap-3 md:columns-3 xl:columns-4">
            {series.photos.map((photo, i) => {
              const index = offsets[seriesIndex] + i;
              return (
                <button
                  key={photo.src}
                  type="button"
                  data-photo-index={index}
                  aria-label={`${enlargeLabel}${photo.alt}`}
                  onClick={() => setOpenIndex(index)}
                  className="pf-photo group/tile mb-2 block w-full cursor-zoom-in overflow-hidden rounded-[3px] break-inside-avoid sm:mb-3"
                  style={{ backgroundColor: photo.color }}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                    className="block h-auto w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover/tile:scale-[1.04]"
                  />
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {openIndex !== null && (
        <PortfolioViewer
          photos={theme.photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={close}
          getSourceElement={getSourceElement}
          monoClass={monoClass}
          labels={viewerLabels}
        />
      )}
    </div>
  );
}
