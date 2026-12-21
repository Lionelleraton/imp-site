import Image from "next/image";
import Link from "next/link";
import DarkChrome, { spaceMono } from "@/site/chrome/DarkChrome";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { about } from "@/i18n/dict/about";
import { PERSON_ID } from "@/site/seo";
import { CONTACT } from "@/site/contact";
import { REFERENCES } from "@/site/brands/content";
import { SITE_URL } from "@/app/site-url";

const mono = spaceMono.className;
const primary = `${mono} inline-flex min-h-11 items-center justify-center rounded-full bg-[#B15F38] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#C4773F]`;
const outline = `${mono} inline-flex min-h-11 items-center justify-center rounded-full border border-[rgba(31,39,36,0.22)] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`;

export default function AboutView({ lang }: { lang: Lang }) {
  const t = about[lang];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}${pathFor("about", lang)}`,
    inLanguage: lang,
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: CONTACT.founder,
      jobTitle: t.jobTitle,
      image: `${SITE_URL}/imp-images/lionel-jouannaud.jpg`,
      knowsLanguage: ["fr", "en"],
      sameAs: [CONTACT.instagramUrl],
    },
  };

  return (
    <DarkChrome lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="mx-auto w-full max-w-[1300px] px-[clamp(20px,5vw,64px)] pb-24 pt-14 sm:pt-20">
        <section className="grid gap-10 lg:grid-cols-[0.85fr_1fr] lg:items-center lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#2b2b2b]">
            <Image
              src="/imp-images/lionel-jouannaud.jpg"
              alt={t.portraitAlt}
              fill
              priority
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover object-[50%_80%]"
            />
          </div>
          <div>
            <p className={`${mono} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>{t.eyebrow}</p>
            <h1 className="mt-5 text-[clamp(2.4rem,7vw,4.6rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.025em]">
              {t.title}
            </h1>
            <p className={`${mono} mt-4 text-[12px] uppercase leading-[1.6] tracking-[0.14em] text-[#1F2724]`}>
              {t.role}
            </p>
            <div className="mt-6 space-y-4 text-[17px] leading-[1.7] text-[#5E655D]">
              {t.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={pathFor("portfolio", lang)} className={primary}>
                {t.links.portfolio}
              </Link>
              <Link href={pathFor("brands", lang)} className={outline}>
                {t.links.brands}
              </Link>
              <Link href={`${pathFor("home", lang)}#contact`} className={outline}>
                {t.links.contact}
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-10 border-t border-[rgba(31,39,36,0.14)] pt-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-[clamp(1.5rem,3.4vw,2.1rem)] font-extrabold uppercase tracking-[-0.02em]">
              {t.fieldTitle}
            </h2>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {t.fieldItems.map((item) => (
                <li
                  key={item}
                  className={`${mono} rounded-full border border-[rgba(31,39,36,0.2)] px-4 py-2.5 text-[12px] uppercase tracking-[0.12em] text-[#1F2724]`}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[clamp(1.5rem,3.4vw,2.1rem)] font-extrabold uppercase tracking-[-0.02em]">
              {t.referencesTitle}
            </h2>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
              {REFERENCES.map((name) => (
                <li key={name} className="text-[17px] font-extrabold uppercase tracking-[-0.01em] text-[#1F2724]/80">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </DarkChrome>
  );
}
