import Link from "next/link";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { portfolio } from "@/i18n/dict/portfolio";

/** Appel à l'action commun à l'index et aux pages de thème. */
export default function PortfolioCta({ monoClass, lang }: { monoClass: string; lang: Lang }) {
  const t = portfolio[lang].cta;
  return (
    <section className="mt-20 rounded-3xl border border-[rgba(31,39,36,0.14)] bg-[#ECE6D7] p-8 text-center sm:p-12">
      <h2 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.02em]">
        {t.title}
      </h2>
      <p className="mx-auto mt-4 max-w-[48ch] text-[15.5px] leading-[1.6] text-[#5E655D]">{t.body}</p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href={pathFor("quote", lang)}
          className={`${monoClass} inline-flex min-h-11 items-center justify-center rounded-full bg-[#B15F38] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#C4773F]`}
        >
          {t.quote}
        </Link>
        <Link
          href={`${pathFor("home", lang)}#contact`}
          className={`${monoClass} inline-flex min-h-11 items-center justify-center rounded-full border border-[rgba(31,39,36,0.22)] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`}
        >
          {t.contact}
        </Link>
      </div>
    </section>
  );
}
