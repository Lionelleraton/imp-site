// Données affichées sur la page tarifs, calculées depuis la grille unique
// (src/lib/devis-pricing.ts) pour que la page et le simulateur ne divergent jamais.

import type { Lang } from "../../i18n/config.ts";
import { pricing } from "../../i18n/dict/pricing.ts";
import {
  EXPRESS_PRICE,
  HOUR_PRICE,
  KM_PRICE,
  LICENCE_RATE,
  formatEuro,
  localizedFormules,
  type FormuleId,
} from "../../lib/devis-pricing.ts";

/** Prix de la soirée de marque en version 3 h. */
const EVENING_3H_PRICE = 540;

export type PricingCard = {
  id: FormuleId;
  name: string;
  tag: string;
  target: string;
  deliver: string;
  price: string;
  note?: string;
};

export type PricingOption = { label: string; price: string; note?: string };

export function pricingCards(lang: Lang): PricingCard[] {
  const t = pricing[lang];
  return localizedFormules(lang).map((f) => ({
    id: f.id,
    name: f.name.split(" · ")[0],
    tag: f.tag,
    target: f.target,
    deliver: f.deliver,
    price: formatEuro(f.price, lang),
    note:
      f.id === "soiree-marque"
        ? t.eveningNote.replace("{price}", formatEuro(EVENING_3H_PRICE, lang))
        : undefined,
  }));
}

export function pricingOptions(lang: Lang): PricingOption[] {
  const o = pricing[lang].options;
  const percent = Math.round(LICENCE_RATE * 100);
  return [
    { label: o.express, price: formatEuro(EXPRESS_PRICE, lang) },
    { label: o.hour, price: formatEuro(HOUR_PRICE, lang) },
    { label: o.licence, price: lang === "fr" ? `+${percent} %` : `+${percent}%`, note: o.licenceNote },
    { label: o.travel, price: `${formatEuro(KM_PRICE, lang)} / km` },
    { label: o.extras, price: o.extrasPrice },
  ];
}
