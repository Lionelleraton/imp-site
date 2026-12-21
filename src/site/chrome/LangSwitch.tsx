"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/i18n/config";
import { switchLangPath } from "@/i18n/routes";

const ORDER: Lang[] = ["fr", "en"];

/** Bouton FR / EN : mène à la même page dans l'autre langue. */
export default function LangSwitch({
  lang,
  label,
  names,
  className = "",
}: {
  lang: Lang;
  label: string;
  names: Record<Lang, string>;
  className?: string;
}) {
  const pathname = usePathname() ?? "/";
  return (
    <nav aria-label={label} className={`flex items-center ${className}`}>
      {ORDER.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 ? (
            <span aria-hidden="true" className="opacity-35">
              /
            </span>
          ) : null}
          {l === lang ? (
            <span
              aria-current="true"
              title={names[l]}
              className="inline-flex min-h-11 min-w-9 items-center justify-center font-bold text-[#1F2724]"
            >
              {l.toUpperCase()}
            </span>
          ) : (
            <Link
              href={switchLangPath(pathname, l)}
              hrefLang={l}
              lang={l}
              title={names[l]}
              aria-label={names[l]}
              className="inline-flex min-h-11 min-w-9 items-center justify-center text-[#8A8475] transition hover:text-[#B15F38]"
            >
              {l.toUpperCase()}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
