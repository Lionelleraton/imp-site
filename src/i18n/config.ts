// Langues du site. Le français est la langue par défaut (adresses sans préfixe),
// l'anglais vit sous /en.

export type Lang = "fr" | "en";

export const LANGS: readonly Lang[] = ["fr", "en"];

export const DEFAULT_LANG: Lang = "fr";

/** Valeur de l'attribut `lang` de la balise <html>. */
export const HTML_LANG: Record<Lang, string> = { fr: "fr", en: "en" };

/** Locale Open Graph. */
export const OG_LOCALE: Record<Lang, string> = { fr: "fr_FR", en: "en_GB" };

/** Locale des formats de nombres et de dates. */
export const NUMBER_LOCALE: Record<Lang, string> = { fr: "fr-FR", en: "en-GB" };
