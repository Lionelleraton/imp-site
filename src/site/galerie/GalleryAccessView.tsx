import Link from "next/link";
import { spaceMono } from "@/site/chrome/DarkChrome";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { gallery } from "@/i18n/dict/gallery";
import GalleryAccessClient from "./GalleryAccessClient";

const mono = spaceMono.className;
const outline = `${mono} inline-flex min-h-11 items-center justify-center rounded-full border border-[#1F2724]/20 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`;

export default function GalleryAccessView({ lang }: { lang: Lang }) {
  const t = gallery[lang].access;
  return (
    <main className="mx-auto w-full max-w-[1300px] px-[clamp(20px,5vw,64px)] pb-24 pt-14 sm:pt-20">
      <section className="grid gap-12 lg:grid-cols-[1fr_0.8fr] lg:items-start lg:gap-20">
        <div>
          <p className={`${mono} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>{t.eyebrow}</p>
          <h1 className="mt-5 max-w-[12ch] text-[clamp(2.2rem,6.5vw,4rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.02em]">
            {t.title}
          </h1>
          <p className="mt-6 max-w-[50ch] text-[17px] leading-[1.7] text-[#5E655D]">{t.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={pathFor("portfolio", lang)} className={outline}>
              {t.portfolio}
            </Link>
            <Link href={`${pathFor("home", lang)}#contact`} className={outline}>
              {t.help}
            </Link>
          </div>
        </div>
        <div className="border-t border-[#1F2724]/20 pt-6 lg:mt-1">
          <p className={`${mono} text-[11px] uppercase tracking-[0.2em] text-[#B15F38]`}>{t.step}</p>
          <GalleryAccessClient lang={lang} t={t.form} />
        </div>
      </section>
    </main>
  );
}
