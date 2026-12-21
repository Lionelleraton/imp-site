import Link from "next/link";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import DarkChrome, { spaceMono } from "./DarkChrome";

const TEXT = {
  fr: {
    eyebrow: "Erreur 404",
    title: "Page introuvable",
    body: "Le lien est peut-être ancien ou la page a été déplacée.",
    home: "Retour à l'accueil",
    portfolio: "Voir le portfolio",
  },
  en: {
    eyebrow: "Error 404",
    title: "Page not found",
    body: "The link may be old, or the page has moved.",
    home: "Back to the home page",
    portfolio: "See the portfolio",
  },
} as const;

export default function NotFoundView({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <DarkChrome lang={lang}>
      <main className="mx-auto flex min-h-[60vh] w-full max-w-[820px] flex-col items-center justify-center px-[clamp(20px,5vw,64px)] py-20 text-center">
        <p className={`${spaceMono.className} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>
          {t.eyebrow}
        </p>
        <h1 className="mt-5 text-[clamp(2.2rem,6.5vw,4rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.02em]">
          {t.title}
        </h1>
        <p className="mt-6 max-w-md text-[17px] leading-[1.7] text-[#5E655D]">{t.body}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href={pathFor("home", lang)}
            className={`${spaceMono.className} inline-flex min-h-11 items-center rounded-full bg-[#9E5230] px-6 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#8A4A2B]`}
          >
            {t.home}
          </Link>
          <Link
            href={pathFor("portfolio", lang)}
            className={`${spaceMono.className} inline-flex min-h-11 items-center rounded-full border border-[#1F2724]/20 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`}
          >
            {t.portfolio}
          </Link>
        </div>
      </main>
    </DarkChrome>
  );
}
