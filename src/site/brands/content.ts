// Contenu partagé de la page Marques (et de l'accueil pour la rangée de références).

import type { Lang } from "../../i18n/config.ts";
import { pathFor } from "../../i18n/routes.ts";
import { brands } from "../../i18n/dict/brands.ts";
import { FORMULES, KM_PRICE, formatEuro, type FormuleId } from "../../lib/devis-pricing.ts";

/** Marques, agences et fédérations citées par Lionel, dans son ordre. */
export const REFERENCES: string[] = [
  "Rossignol",
  "Mynéral",
  "Shokz",
  "Püls Agency",
  "Moov 360",
  "British Biathlon",
  "Comité Mont-Blanc",
  "Syncrom",
  "Nordic Monster Test",
  "Ravanel & Co",
];

function price(id: FormuleId, lang: Lang): string {
  const formule = FORMULES.find((f) => f.id === id);
  if (!formule) throw new Error(`Formule inconnue : ${id}`);
  return formatEuro(formule.price, lang);
}

/** Questions et réponses de la FAQ, avec les prix lus dans la grille. */
export function brandsFaq(lang: Lang): { q: string; a: string }[] {
  return brands[lang].faq.items.map(({ q, a }) => ({
    q,
    a: a
      .replace("{product}", price("shooting-produits", lang))
      .replace("{day}", price("journee", lang))
      .replace("{km}", formatEuro(KM_PRICE, lang)),
  }));
}

/** Les quatre réalisations, chacune liée à sa série du portfolio Marques. */
export function brandCases(lang: Lang): { series: string; brand: string; href: string }[] {
  const theme = pathFor("theme", lang, { slug: "marques" });
  return brands[lang].cases.map((c) => ({ ...c, href: `${theme}#${c.series}` }));
}
