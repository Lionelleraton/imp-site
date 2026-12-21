import Link from "next/link";
import DarkChrome, { spaceMono } from "@/site/chrome/DarkChrome";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { pricing } from "@/i18n/dict/pricing";
import { CONTACT } from "@/site/contact";
import { pricingCards, pricingOptions } from "./cards";

const mono = spaceMono.className;

export default function PricingView({ lang }: { lang: Lang }) {
  const t = pricing[lang];
  const cards = pricingCards(lang);
  const options = pricingOptions(lang);
  return (
    <DarkChrome lang={lang}>
      <main className="mx-auto w-full max-w-[1300px] px-[clamp(20px,5vw,64px)] pb-24 pt-14 sm:pt-20">
        {/* Hero */}
        <p className={`${mono} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>
          {t.eyebrow}
        </p>
        <h1 className="mt-5 text-[clamp(2.2rem,6.5vw,4rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.025em] text-balance">
          {t.title}
        </h1>
        <p className="mt-6 max-w-[62ch] text-[17px] leading-[1.7] text-[#5E655D]">
          {t.intro}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={pathFor("quote", lang)}
            className={`${mono} inline-flex min-h-11 items-center justify-center rounded-full bg-[#B15F38] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#C4773F]`}
          >
            {t.quoteOnline}
          </Link>
          <Link
            href={`${pathFor("home", lang)}#contact`}
            className={`${mono} inline-flex min-h-11 items-center justify-center rounded-full border border-[rgba(31,39,36,0.22)] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`}
          >
            {t.contact}
          </Link>
        </div>

        {/* Formules */}
        <section className="mt-16">
          <h2 className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#8A8475]`}>
            {t.formulesTitle}
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((f) => (
              <article
                key={f.id}
                className="flex flex-col rounded-2xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`${mono} text-[11px] uppercase tracking-[0.14em] text-[#B15F38]`}>
                    {f.tag}
                  </span>
                </div>
                <h3 className="mt-3 text-[22px] font-extrabold uppercase leading-[1.05] tracking-[-0.01em]">
                  {f.name}
                </h3>
                <p className="mt-2 text-[13.5px] font-medium text-[#B15F38]">{f.target}</p>
                <p className="mt-3 flex-1 text-[14px] leading-[1.6] text-[#5E655D]">
                  {f.deliver}
                </p>
                <div className="mt-5 border-t border-[rgba(31,39,36,0.12)] pt-4">
                  <p className="text-[30px] font-extrabold leading-none tracking-[-0.02em]">
                    {f.price} <span className="text-[15px] font-semibold text-[#5E655D]">{t.priceSuffix}</span>
                  </p>
                  {f.note ? (
                    <p className={`${mono} mt-1.5 text-[11px] uppercase tracking-[0.1em] text-[#8A8475]`}>
                      {f.note}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}

            {/* Carte "inclus" intégrée à la grille */}
            <article className="flex flex-col rounded-2xl border border-[rgba(31,39,36,0.12)] bg-transparent p-6">
              <h3 className={`${mono} text-[11px] uppercase tracking-[0.16em] text-[#B15F38]`}>
                {t.inclusTitle}
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] leading-[1.55] text-[#5E655D]">
                {t.inclus.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full bg-[#B15F38]" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Options */}
        <section className="mt-16">
          <h2 className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#8A8475]`}>
            {t.optionsTitle}
          </h2>
          <ul className="mt-6 divide-y divide-[rgba(31,39,36,0.08)] overflow-hidden rounded-2xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7]">
            {options.map((opt) => (
              <li
                key={opt.label}
                className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <span className="text-[14.5px] leading-[1.5] text-[#44504A]">{opt.label}</span>
                <span className="flex shrink-0 items-baseline gap-2">
                  <span className="text-[16px] font-bold tracking-[-0.01em]">{opt.price}</span>
                  {opt.note ? (
                    <span className={`${mono} text-[10.5px] uppercase tracking-[0.08em] text-[#8A8475]`}>
                      {opt.note}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Tarif associatif */}
        <section className="mt-10 rounded-2xl border border-[#B15F38]/35 bg-[#B15F38]/[0.07] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="text-[20px] font-extrabold uppercase tracking-[-0.01em]">
              {t.associatif.title}
            </h2>
            <p className="mt-2 text-[14px] text-[#5E655D]">
              {t.associatif.body}
            </p>
          </div>
          <p className={`${mono} mt-4 text-[11px] uppercase tracking-[0.12em] text-[#8A8475] sm:mt-0 sm:text-right`}>
            {t.associatif.reference}
          </p>
        </section>

        {/* Conditions */}
        <section className="mt-16">
          <h2 className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#8A8475]`}>
            {t.conditionsTitle}
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {t.conditions.map((c) => (
              <div
                key={c.heading}
                className="rounded-2xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] p-5"
              >
                <h3 className="text-[16px] font-extrabold uppercase tracking-[-0.01em] text-[#1F2724]">
                  {c.heading}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.65] text-[#5E655D]">{c.body}</p>
              </div>
            ))}
            <div className="rounded-2xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] p-5">
              <h3 className="text-[16px] font-extrabold uppercase tracking-[-0.01em] text-[#1F2724]">
                {t.cancellationTitle}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {t.cancellation.map((a) => (
                  <li key={a.when} className="flex items-baseline justify-between gap-4 text-[13.5px]">
                    <span className="text-[#44504A]">{a.when}</span>
                    <span className="text-right text-[#5E655D]">{a.what}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mt-16 rounded-3xl border border-[rgba(31,39,36,0.14)] bg-[#ECE6D7] p-8 text-center sm:p-12">
          <h2 className="text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.02em]">
            {t.cta.title}
          </h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-[15.5px] leading-[1.6] text-[#5E655D]">
            {t.cta.body}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={pathFor("quote", lang)}
              className={`${mono} inline-flex min-h-11 items-center justify-center rounded-full bg-[#B15F38] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#C4773F]`}
            >
              {t.cta.quote}
            </Link>
            <a
              href={`tel:${CONTACT.phoneE164}`}
              className={`${mono} inline-flex min-h-11 items-center justify-center rounded-full border border-[rgba(31,39,36,0.22)] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`}
            >
              {CONTACT.phone}
            </a>
          </div>
        </section>
      </main>
    </DarkChrome>
  );
}
