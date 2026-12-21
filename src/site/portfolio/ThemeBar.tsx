"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

/**
 * Barre collante des 6 thèmes, sous le header. Le soulignement glisse vers le
 * thème actif ; sur téléphone, la barre défile et ramène le thème actif en vue.
 */
export default function ThemeBar({
  themes,
  monoClass,
  allHref,
  allLabel,
  label,
}: {
  themes: { slug: string; title: string; href: string }[];
  monoClass: string;
  allHref: string;
  allLabel: string;
  label: string;
}) {
  const { slug } = useParams<{ slug: string }>();
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const mountedRef = useRef(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`[data-slug="${slug}"]`);
    const bar = indicatorRef.current;
    if (!list || !link || !bar) return;
    const measure = () => {
      bar.style.width = `${link.offsetWidth}px`;
      bar.style.transform = `translateX(${link.offsetLeft}px)`;
      bar.style.opacity = "1";
    };
    measure();
    const target = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    // Arrivée directe sur la page : placement immédiat ; changement de thème : glissé.
    list.scrollTo({ left: Math.max(0, target), behavior: mountedRef.current ? "smooth" : "auto" });
    mountedRef.current = true;
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [slug]);

  return (
    <nav
      aria-label={label}
      className="sticky top-[70px] z-30 border-b border-[rgba(31,39,36,0.1)] bg-[#F4F1E8]/90 backdrop-blur"
    >
      <div
        ref={listRef}
        className={`${monoClass} pf-scroll-x relative mx-auto flex max-w-[1440px] gap-7 overflow-x-auto px-[clamp(20px,5vw,64px)] text-[11.5px] uppercase tracking-[0.14em]`}
      >
        <Link
          href={allHref}
          className="inline-flex min-w-11 shrink-0 justify-center py-4 text-[#5E655D] transition-colors hover:text-[#1F2724]"
        >
          {allLabel}
        </Link>
        {themes.map((t) => (
          <Link
            key={t.slug}
            href={t.href}
            data-slug={t.slug}
            aria-current={t.slug === slug ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap py-4 transition-colors ${
              t.slug === slug ? "text-[#1F2724]" : "text-[#5E655D] hover:text-[#1F2724]"
            }`}
          >
            {t.title}
          </Link>
        ))}
        <span
          ref={indicatorRef}
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#B15F38] opacity-0 transition-[transform,width] duration-[350ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]"
        />
      </div>
    </nav>
  );
}
