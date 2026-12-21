import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { archivo, spaceMono } from "@/site/chrome/DarkChrome";

// Page 404 des adresses qui ne correspondent à aucune page, en français et en
// anglais (le site a deux mises en page racines, une par langue).
export const metadata: Metadata = {
  title: "Page introuvable · Page not found | InMotion Performance",
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body className={`${archivo.className} min-h-screen bg-[#F4F1E8] text-[#1F2724] antialiased`}>
        <main className="mx-auto flex min-h-screen w-full max-w-[820px] flex-col items-center justify-center px-6 py-20 text-center">
          <p className={`${spaceMono.className} text-[12px] uppercase tracking-[0.26em] text-[#B15F38]`}>
            Erreur 404 · Error 404
          </p>
          <h1 className="mt-5 text-[clamp(2rem,6vw,3.6rem)] font-extrabold uppercase leading-[1] tracking-[-0.02em]">
            Page introuvable
          </h1>
          <p lang="en" className="mt-2 text-[clamp(1.2rem,3.5vw,1.8rem)] font-bold uppercase text-[#5E655D]">
            Page not found
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className={`${spaceMono.className} inline-flex min-h-11 items-center rounded-full bg-[#9E5230] px-6 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3]`}
            >
              Accueil
            </Link>
            <Link
              href="/en"
              lang="en"
              className={`${spaceMono.className} inline-flex min-h-11 items-center rounded-full border border-[#1F2724]/20 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1F2724]`}
            >
              English home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
