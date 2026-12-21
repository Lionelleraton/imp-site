import Link from "next/link";
import Image from "next/image";
import { Archivo, Space_Mono } from "next/font/google";
import type { ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { chrome } from "@/i18n/dict/chrome";
import { CONTACT } from "@/site/contact";
import CookiePreferencesButton from "./CookiePreferencesButton";
import LangSwitch from "./LangSwitch";
import PhotoMobileMenu from "./PhotoMobileMenu";

// Typographie de la DA (cf. public/home.html) : Archivo + Space Mono.
export const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});
export const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"] });

/** Liens du menu, identiques sur toutes les pages (accueil compris). */
export function navLinks(lang: Lang) {
  const t = chrome[lang].nav;
  return [
    { href: pathFor("portfolio", lang), label: t.portfolio },
    { href: pathFor("brands", lang), label: t.brands },
    { href: pathFor("about", lang), label: t.about },
    { href: pathFor("pricing", lang), label: t.pricing },
    { href: pathFor("clientArea", lang), label: t.clientArea },
  ];
}

// Année en cours seulement (choix de Lionel).
const COPYRIGHT_YEAR = new Date().getFullYear();

/**
 * Habillage commun (en-tête + pied de page) de toutes les pages App Router,
 * dans les deux langues.
 */
export default function DarkChrome({ children, lang }: { children: ReactNode; lang: Lang }) {
  const t = chrome[lang];
  const links = navLinks(lang);
  const quoteHref = pathFor("quote", lang);
  const mono = spaceMono.className;
  const langSwitch = (
    <LangSwitch
      lang={lang}
      label={t.lang.label}
      names={{ fr: t.lang.fr, en: t.lang.en }}
      className={`${mono} text-[12px] uppercase tracking-[0.13em]`}
    />
  );

  return (
    <div className={`${archivo.className} min-h-screen bg-[#F4F1E8] text-[#1F2724]`}>
      <header className="sticky top-0 z-40 border-b border-[rgba(31,39,36,0.12)] bg-[#F4F1E8]/85 backdrop-blur">
        <div className="mx-auto flex h-[70px] max-w-[1300px] items-center justify-between gap-4 px-[clamp(20px,5vw,64px)]">
          <Link href={pathFor("home", lang)} aria-label={t.homeLabel} className="flex min-h-11 shrink-0 items-center">
            <Image
              src="/brand/logo-black.svg"
              alt="InMotion Performance"
              width={200}
              height={34}
              className="h-6 w-[141.4px]"
              priority
            />
          </Link>
          <div className="flex items-center gap-3 min-[1100px]:gap-6">
            <nav
              className={`${mono} hidden items-center gap-6 text-[12px] uppercase tracking-[0.13em] min-[1100px]:flex`}
            >
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-[#5E655D] transition hover:text-[#1F2724]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <Link
              href={quoteHref}
              className={`${mono} hidden whitespace-nowrap rounded-full bg-[#9E5230] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FBF9F3] shadow-[0_6px_18px_rgba(31,39,36,0.2)] transition hover:-translate-y-px hover:bg-[#8A4A2B] min-[1100px]:inline-flex`}
            >
              {t.quote}
            </Link>
            {langSwitch}
            <PhotoMobileMenu
              links={[...links, { href: quoteHref, label: t.quote }, { href: `${pathFor("home", lang)}#contact`, label: t.contact }]}
              labels={t.menu}
            />
          </div>
        </div>
      </header>

      {children}

      <footer className="border-t border-[rgba(31,39,36,0.12)] bg-[#F4F1E8]">
        <div className="mx-auto grid max-w-[1300px] gap-8 px-[clamp(20px,5vw,64px)] py-10 sm:grid-cols-[1.2fr_1fr] sm:items-end">
          <div>
            <Image
              src="/brand/logo-black.svg"
              alt="InMotion Performance"
              width={200}
              height={34}
              className="h-5 w-auto"
            />
            <p className={`${mono} mt-3 text-[11px] uppercase tracking-[0.13em] text-[#8A8475]`}>
              © {COPYRIGHT_YEAR} InMotion Performance · {t.footer.tagline}
            </p>
            <address className="mt-4 flex flex-col text-[15px] not-italic text-[#5E655D]">
              <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-11 w-fit items-center transition hover:text-[#B15F38]">
                {CONTACT.email}
              </a>
              <a href={`tel:${CONTACT.phoneE164}`} className="inline-flex min-h-11 w-fit items-center transition hover:text-[#B15F38]">
                {CONTACT.phone}
              </a>
              <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center transition hover:text-[#B15F38]">
                @{CONTACT.instagramHandle}
              </a>
            </address>
            <p className="mt-3 text-[14px] text-[#5E655D]">{t.footer.languages}</p>
          </div>
          <nav
            className={`${mono} flex flex-wrap items-center gap-x-5 gap-y-0 text-[11px] uppercase tracking-[0.13em] sm:justify-end`}
          >
            <Link href={pathFor("legalNotice", lang)} className="inline-flex min-h-11 items-center text-[#5E655D] transition hover:text-[#1F2724]">
              {t.footer.legalNotice}
            </Link>
            <Link href={pathFor("terms", lang)} className="inline-flex min-h-11 items-center text-[#5E655D] transition hover:text-[#1F2724]">
              {t.footer.terms}
            </Link>
            <Link href={pathFor("privacy", lang)} className="inline-flex min-h-11 items-center text-[#5E655D] transition hover:text-[#1F2724]">
              {t.footer.privacy}
            </Link>
            <CookiePreferencesButton
              label={t.footer.cookies}
              className="inline-flex min-h-11 items-center uppercase tracking-[0.13em] text-[#5E655D] transition hover:text-[#1F2724]"
            />
          </nav>
        </div>
      </footer>
    </div>
  );
}
