import Link from "next/link";

/** Appel à l'action commun à l'index et aux pages de thème. */
export default function PortfolioCta({ monoClass }: { monoClass: string }) {
  return (
    <section className="mt-20 rounded-3xl border border-[rgba(31,39,36,0.14)] bg-[#ECE6D7] p-8 text-center sm:p-12">
      <h2 className="text-[clamp(1.7rem,4vw,2.5rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.02em]">
        Un projet photo ?
      </h2>
      <p className="mx-auto mt-4 max-w-[48ch] text-[15.5px] leading-[1.6] text-[#5E655D]">
        Course, événement, marque ou shooting produits : estimez votre devis en une minute ou
        écrivez-moi directement.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/devis"
          className={`${monoClass} inline-flex items-center justify-center rounded-full bg-[#B15F38] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#C4773F]`}
        >
          Faire mon devis
        </Link>
        <Link
          href="/#contact"
          className={`${monoClass} inline-flex items-center justify-center rounded-full border border-[rgba(31,39,36,0.22)] px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]`}
        >
          Me contacter
        </Link>
      </div>
    </section>
  );
}
