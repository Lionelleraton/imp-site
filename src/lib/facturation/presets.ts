// Lignes toutes prêtes de l'outil devis et factures.
// Les formules et les options reprennent les tarifs du site (devis-pricing.ts) ;
// la partie vidéo et séjours reprend le brief de Lionel. Prix modifiables après ajout.

import type { Lang } from "../../i18n/config.ts";
import {
  EXPRESS_PRICE,
  HOUR_PRICE,
  KM_PRICE,
  LICENCE_RATE,
  ASSOCIATIF_RATE,
  LINE_TEXT,
  localizedFormules,
} from "../devis-pricing.ts";
import { formatEuro } from "../euro.ts";
import { docTotal, type FactLine } from "./document.ts";

export type PresetGroup = "formules" | "video" | "options";

export type Preset = {
  id: string;
  group: PresetGroup;
  label: Record<Lang, string>;
  detail: Record<Lang, string>;
  unitPrice: number;
  /** Ligne calculée en pourcentage des lignes déjà saisies (+0,3 = +30 %). */
  rate?: number;
};

export const PRESET_GROUPS: Record<PresetGroup, string> = {
  formules: "Formules photo",
  video: "Vidéo et séjours",
  options: "Options",
};

const [formulesFr, formulesEn] = [localizedFormules("fr"), localizedFormules("en")];

const FORMULE_PRESETS: Preset[] = formulesFr.map((f, i) => ({
  id: f.id,
  group: "formules",
  label: { fr: f.name, en: formulesEn[i].name },
  detail: { fr: f.deliver, en: formulesEn[i].deliver },
  unitPrice: f.price,
}));

const plain = (fr: string, en: string) => ({ fr, en });

export const PRESETS: Preset[] = [
  ...FORMULE_PRESETS,
  {
    id: "journee-photo-video",
    group: "video",
    label: plain("Journée photo et vidéo", "Photo and video day"),
    detail: plain("Toute la journée sur place, photo et vidéo", "Full day on location, photo and video"),
    unitPrice: 800,
  },
  {
    id: "film",
    group: "video",
    label: plain("Film monté de 3 à 5 minutes", "Edited film, 3 to 5 minutes"),
    detail: plain("", ""),
    unitPrice: 1200,
  },
  {
    id: "clips",
    group: "video",
    label: plain("Clips verticaux bruts, classés par jour", "Raw vertical clips, sorted by day"),
    detail: plain("", ""),
    unitPrice: 0,
  },
  {
    id: "temoignages",
    group: "video",
    label: plain("Témoignages vidéo des participants", "Video testimonials from participants"),
    detail: plain("", ""),
    unitPrice: 0,
  },
  {
    id: "drone",
    group: "video",
    label: plain("Prises de vue au drone", "Drone footage"),
    detail: plain("Selon les règles de vol sur place", "Subject to local flight rules"),
    unitPrice: 0,
  },
  {
    id: "photos-triees",
    group: "video",
    label: plain("Photos triées et étalonnées", "Sorted and colour-graded photos"),
    detail: plain("", ""),
    unitPrice: 0,
  },
  {
    id: "heure-sup",
    group: "options",
    label: plain("Heure supplémentaire", "Extra hour"),
    detail: plain("", ""),
    unitPrice: HOUR_PRICE,
  },
  {
    id: "express",
    group: "options",
    label: plain(LINE_TEXT.fr.express, LINE_TEXT.en.express),
    detail: plain("", ""),
    unitPrice: EXPRESS_PRICE,
  },
  {
    id: "km",
    group: "options",
    label: plain("Déplacement aller-retour depuis Chamonix", "Travel, return trip from Chamonix"),
    detail: plain("Quantité en km", "Quantity in km"),
    unitPrice: KM_PRICE,
  },
  {
    id: "licence",
    group: "options",
    label: plain("Droits publicitaires (+30 %)", "Advertising rights (+30%)"),
    detail: plain("", ""),
    unitPrice: 0,
    rate: LICENCE_RATE,
  },
  {
    id: "remise-asso",
    group: "options",
    label: plain("Tarif associatif (-15 %)", "Non-profit rate (-15%)"),
    detail: plain("", ""),
    unitPrice: 0,
    rate: -ASSOCIATIF_RATE,
  },
];

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Ligne à ajouter au document, dans sa langue. */
export function presetLine(preset: Preset, lang: Lang, lines: FactLine[]): FactLine {
  if (preset.rate === undefined) {
    return { description: preset.label[lang], detail: preset.detail[lang], qty: 1, unitPrice: preset.unitPrice };
  }
  const base = docTotal({ lines });
  const pct = Math.round(Math.abs(preset.rate) * 100);
  const detail = lang === "fr" ? `${pct} % de ${formatEuro(base, lang)}` : `${pct}% of ${formatEuro(base, lang)}`;
  return { description: preset.label[lang], detail, qty: 1, unitPrice: round2(preset.rate * base) };
}
