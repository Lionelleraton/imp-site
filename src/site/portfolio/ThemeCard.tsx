"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState } from "react";
import type { PortfolioTheme } from "@/data/portfolio-themes";

const INTERVAL_MS = 4000;
const STAGGER_MS = 650;

type Props = {
  theme: PortfolioTheme;
  index: number;
  monoClass: string;
  href: string;
  photosLabel: string;
};

/**
 * Vignette d'un thème : diaporama en fondu avec zoom lent, lancé seulement
 * quand la vignette est à l'écran. Aucun texte sur l'image.
 */
export default function ThemeCard({ theme, index, monoClass, href, photosLabel }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(false);
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: -1 });

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setStarted(true);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let interval: number | undefined;
    const advance = () =>
      setSlide((s) => ({ prev: s.active, active: (s.active + 1) % theme.slides.length }));
    const timeout = window.setTimeout(() => {
      advance();
      interval = window.setInterval(advance, INTERVAL_MS);
    }, INTERVAL_MS + index * STAGGER_MS);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [visible, index, theme.slides.length]);

  const slides = started ? theme.slides : theme.slides.slice(0, 1);

  return (
    <Link
      href={href}
      className="pf-rise group/card block transition-opacity duration-500 group-hover/grid:opacity-70 hover:!opacity-100"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <ViewTransition name={`theme-cover-${theme.key}`}>
        <div
          ref={frameRef}
          className="relative aspect-[4/5] overflow-hidden rounded-[4px]"
          style={{ backgroundColor: theme.cover.color }}
        >
          <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover/card:scale-[1.03]">
            {slides.map((photo, i) => (
              <div
                key={photo.src}
                className={`pf-slide absolute inset-0 ${i === active ? "is-active" : ""} ${
                  i === prev ? "is-prev" : ""
                }`}
              >
                <Image
                  src={photo.src}
                  alt={i === 0 ? photo.alt : ""}
                  fill
                  priority={index < 2 && i === 0}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </ViewTransition>
      <div className="mt-4 flex items-baseline gap-4">
        <span className={`${monoClass} text-[12px] tracking-[0.2em] text-[#B15F38]`}>
          {theme.number}
        </span>
        <span className="flex-1 text-[clamp(1.05rem,1.6vw,1.3rem)] font-extrabold uppercase leading-tight tracking-[-0.01em]">
          {theme.title}
        </span>
        <span className={`${monoClass} text-[11px] uppercase tracking-[0.16em] text-[#5E655D]`}>
          {theme.photos.length} {photosLabel}
        </span>
      </div>
    </Link>
  );
}
