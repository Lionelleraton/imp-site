// Petits outils partagés par les gabarits HTML statiques.

import type { Lang } from "../../i18n/config.ts";
import { formatEuro } from "../../lib/devis-pricing.ts";

/** Échappe un texte pour le HTML (contenu et attributs). */
export function esc(text: string | number): string {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Texte qui contient un <em> voulu (titres « Html » des dictionnaires) :
 * tout est échappé sauf les balises <em> et </em>.
 */
export function withEm(text: string): string {
  return esc(text).replace(/&lt;(\/?)em&gt;/g, "<$1em>");
}

/** JSON sûr à l'intérieur d'une balise <script>. */
export function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/** Remplace les {clés} d'un texte. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (all, key: string) => (key in vars ? String(vars[key]) : all));
}

/** Montant en euros dans la langue de la page, échappé. */
export function euro(n: number, lang: Lang): string {
  return esc(formatEuro(n, lang));
}

/** Numéro sur deux chiffres : 1 → 01. */
export const pad = (n: number) => String(n).padStart(2, "0");

export const ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
export const ARROW_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>';
export const ARR = '<span class="arr" aria-hidden="true">→</span>';

type Img = { src: string; width: number; height: number; alt: string };

/** Balise <img> d'une photo, chargée en différé sauf demande contraire. */
export function img(
  photo: Img,
  opts: { alt?: string; cls?: string; eager?: boolean; priority?: boolean; style?: string } = {},
): string {
  const attrs = [
    opts.cls ? ` class="${opts.cls}"` : "",
    opts.style ? ` style="${opts.style}"` : "",
    opts.eager || opts.priority ? "" : ' loading="lazy"',
    ' decoding="async"',
    opts.priority ? ' fetchpriority="high"' : "",
  ].join("");
  return `<img${attrs} src="${photo.src}" alt="${esc(opts.alt ?? photo.alt)}" width="${photo.width}" height="${photo.height}">`;
}

/**
 * Nom d'un thème avec sa seconde partie en italique fine :
 * « Biathlon · Coupe du monde » → Biathlon <em>Coupe du monde</em>,
 * « Montagne & Faune » → Montagne <em>&amp; Faune</em>.
 */
export function themeNameHtml(title: string): string {
  const dot = title.indexOf(" · ");
  if (dot > 0) return `${esc(title.slice(0, dot))} <em>${esc(title.slice(dot + 3))}</em>`;
  const amp = title.indexOf(" & ");
  if (amp > 0) return `${esc(title.slice(0, amp))} <em>${esc(title.slice(amp + 1))}</em>`;
  return esc(title);
}
