import { NUMBER_LOCALE, type Lang } from "../i18n/config.ts";

// Montants toujours en 2 décimales sur les documents (format facture : « 660,00 € »).
export function formatEuro(n: number, lang: Lang): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[lang], {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}
