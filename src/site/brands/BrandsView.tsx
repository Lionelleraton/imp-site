import Image from "next/image";
import Link from "next/link";
import DarkChrome, { spaceMono } from "@/site/chrome/DarkChrome";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { brands } from "@/i18n/dict/brands";
import { faqJsonLd } from "@/site/seo";
import { getTheme } from "@/data/portfolio-themes";
import { REFERENCES, brandCases, brandsFaq } from "./content";

const mono = spaceMono.className;
const eyebrowClass = `${mono} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`;
const h2Class =
  "text-[clamp(1.7rem,4.2vw,2.6rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.02em]";
const primary = `${mono} inline-flex min-h-11 items-center justify-center rounded-full bg-[#B15F38] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#C4773F]`;
const outline = `${mono} inline-flex min-h-11 items-center justify-center rounded-full border border-[rgba(31,39,36,0.22)] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`;

export default function BrandsView({ lang }: { lang: Lang }) {
  const t = brands[lang];
  const marques = getTheme("marques");
  const faq = brandsFaq(lang);
  const cases = brandCases(lang).map((c) => ({
    ...c,
    photo: marques?.series.find((s) => s.key === c.series)?.photos[0],
  }));
  const hero = marques?.cover;
  const contactHref = `${pathFor("home", lang)}#contact`;

  return (
    <DarkChrome lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faq)) }} />
      <main className="mx-auto w-full max-w-[1300px] px-[clamp(20px,5vw,64px)] pb-24 pt-14 sm:pt-20">
        {/* Accroche */}
        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <div>
            <p className={eyebrowClass}>{t.eyebrow}</p>
            <h1 className="mt-5 text-[clamp(2.2rem,6.2vw,4.2rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.025em] text-balance">
              {t.title}
            </h1>
            <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.7] text-[#5E655D]">{t.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={pathFor("quote", lang)} className={primary}>
                {t.cta.quote}
              </Link>
              <Link href={contactHref} className={outline}>
                {t.cta.contact}
              </Link>
            </div>
          </div>
          {hero ? (
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-[4px]"
              style={{ backgroundColor: hero.color }}
            >
              <Image
                src={hero.src}
                alt={hero.alt}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          ) : null}
        </section>

        {/* Ce que je produis */}
        <section className="mt-24">
          <h2 className={h2Class}>{t.produce.title}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.produce.items.map((item, i) => (
              <li
                key={item.title}
                className="rounded-2xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] p-6"
              >
                <span className={`${mono} text-[12px] tracking-[0.2em] text-[#B15F38]`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[19px] font-extrabold uppercase leading-[1.1] tracking-[-0.01em]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-[#5E655D]">{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Sur le terrain */}
        <section className="mt-16 rounded-3xl bg-[#1F2724] p-8 text-[#F4F1E8] sm:p-12">
          <h2 className={h2Class}>{t.field.title}</h2>
          <p className="mt-4 max-w-[56ch] text-[16px] leading-[1.7] text-[#F4F1E8]/75">{t.field.intro}</p>
          <ul className="mt-7 flex flex-wrap gap-2.5">
            {t.field.items.map((item) => (
              <li
                key={item}
                className={`${mono} rounded-full border border-[#F4F1E8]/25 px-4 py-2.5 text-[12px] uppercase tracking-[0.12em]`}
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Déroulé */}
        <section className="mt-24">
          <h2 className={h2Class}>{t.process.title}</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-8 border-t border-[rgba(31,39,36,0.14)] pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {t.process.steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className={`${mono} pt-1 text-[12px] tracking-[0.2em] text-[#B15F38]`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[17px] font-extrabold uppercase tracking-[-0.01em]">{step.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#5E655D]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Droits */}
        <section className="mt-24 grid gap-6 rounded-2xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] p-6 sm:p-8 lg:grid-cols-[0.8fr_1fr_1fr] lg:items-start lg:gap-10">
          <h2 className={h2Class}>{t.rights.title}</h2>
          <p className="text-[15px] leading-[1.65] text-[#44504A]">{t.rights.body}</p>
          <p className="text-[15px] leading-[1.65] text-[#44504A]">{t.rights.licence}</p>
        </section>

        {/* Références */}
        <section className="mt-24">
          <h2 className={h2Class}>{t.references.title}</h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-[#5E655D]">{t.references.intro}</p>
          <ul className="mt-6 grid gap-x-8 border-y border-[rgba(31,39,36,0.14)] py-2 sm:grid-cols-2 lg:grid-cols-3">
            {REFERENCES.map((name) => (
              <li key={name} className="border-b border-[rgba(31,39,36,0.08)] py-4 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0 lg:[&:nth-last-child(-n+3)]:border-b-0">
                <p className="text-[clamp(1rem,2vw,1.2rem)] font-extrabold uppercase tracking-[-0.01em] text-[#1F2724]">
                  {name}
                </p>
                {t.references.lines[name] ? (
                  <p className="mt-1 text-[14px] leading-[1.5] text-[#5E655D]">{t.references.lines[name]}</p>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {cases.map((c) => (
              <Link
                key={c.series}
                href={c.href}
                className="group/case grid grid-cols-[112px_1fr] gap-4 rounded-2xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] p-4 transition hover:border-[#B15F38]/50 sm:grid-cols-[140px_1fr] sm:gap-5"
              >
                {c.photo ? (
                  <span
                    className="relative block aspect-[4/5] overflow-hidden rounded-[3px]"
                    style={{ backgroundColor: c.photo.color }}
                  >
                    <Image
                      src={c.photo.src}
                      alt={c.photo.alt}
                      fill
                      sizes="140px"
                      className="object-cover transition-transform duration-700 group-hover/case:scale-[1.04]"
                    />
                  </span>
                ) : (
                  <span />
                )}
                <span className="flex flex-col justify-between py-1">
                  <span className="text-[19px] font-extrabold uppercase tracking-[-0.01em]">{c.brand}</span>
                  <span className={`${mono} mt-3 text-[11px] uppercase tracking-[0.16em] text-[#B15F38]`}>
                    {t.references.seeSeries} →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-24">
          <h2 className={h2Class}>{t.faq.title}</h2>
          <div className="mt-8 divide-y divide-[rgba(31,39,36,0.12)] border-y border-[rgba(31,39,36,0.12)]">
            {faq.map((item) => (
              <details key={item.q} className="group/faq">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[16.5px] font-bold text-[#1F2724] [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden
                    className="text-[22px] font-normal text-[#B15F38] transition-transform duration-300 group-open/faq:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-[70ch] pb-5 text-[15px] leading-[1.7] text-[#5E655D]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Appel à l'action */}
        <section className="mt-20 rounded-3xl border border-[rgba(31,39,36,0.14)] bg-[#ECE6D7] p-8 text-center sm:p-12">
          <h2 className={h2Class}>{t.cta.title}</h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-[15.5px] leading-[1.6] text-[#5E655D]">{t.cta.body}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={pathFor("quote", lang)} className={primary}>
              {t.cta.quote}
            </Link>
            <Link href={contactHref} className={outline}>
              {t.cta.contact}
            </Link>
          </div>
        </section>
      </main>
    </DarkChrome>
  );
}
