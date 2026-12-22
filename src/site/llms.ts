// Contenu de /llms.txt : présentation courte du site pour les assistants IA
// (format llmstxt.org), en anglais et en français. Coordonnées et prix lus
// dans les sources uniques du site.

import { SITE_URL } from "../app/site-url.ts";
import { CONTACT } from "./contact.ts";
import { REFERENCES } from "./brands/content.ts";
import { brands } from "../i18n/dict/brands.ts";
import { pathFor, type RouteKey } from "../i18n/routes.ts";
import { localizedFormules, formatEuro } from "../lib/devis-pricing.ts";
import { getPortfolioThemes } from "../data/portfolio-themes.ts";
import type { Lang } from "../i18n/config.ts";

const url = (key: RouteKey, lang: Lang, slug?: string) => `${SITE_URL}${pathFor(key, lang, { slug })}`;

export function buildLlmsTxt(): string {
  const pricesEn = localizedFormules("en")
    .map((f) => `- ${f.name}: ${formatEuro(f.price, "en")}`)
    .join("\n");
  const pricesFr = localizedFormules("fr")
    .map((f) => `- ${f.name} : ${formatEuro(f.price, "fr")}`)
    .join("\n");
  const themesEn = getPortfolioThemes("en")
    .map((t) => `- [${t.title}](${url("theme", "en", t.key)}): ${t.description}`)
    .join("\n");

  return `# ${CONTACT.company}

> ${CONTACT.founder}, outdoor, sports and event photographer based in Chamonix-Mont-Blanc (Haute-Savoie, French Alps), working mainly for outdoor brands and the marketing agencies that work with them. Fluent in English and French. ${CONTACT.company} was founded in ${CONTACT.foundingYear}.

## English

${CONTACT.founder} photographs brand campaigns, athletes in action, products in real conditions, social media content, races and brand events. Based in Chamonix Mont-Blanc, he works across the Alps and all over the world. He has the fitness to follow athletes trail running, hiking, cross-country skiing, ski touring, climbing and on multi-day treks, camera gear on his back. Delivery times depend on each project and are agreed in the quote.

### Experience

- Photographing sport since 2022; ${CONTACT.company} founded in ${CONTACT.foundingYear}.
- 2026 Biathlon World Cup in Le Grand-Bornand: accredited photographer for the Great Britain team (British Biathlon), photographing its athletes.
- Biathlon training camps: many photo stories at Comité Mont-Blanc camps, including one in Bessans at the same time as the French national team. French national team biathletes and young French athletes share his photos on their accounts.
- 2026 Return of the Champions in Chamonix, the homecoming of the Chamonix athletes after the Olympic Games. Several photos published in Pulsation, the town of Chamonix magazine.
- Brands: Rossignol, Mynéral, Shokz with Püls Agency, Moov 360, Syncrom, Nordic Monster Test with Ravanel & Co (see References).

- [Brands & agencies](${url("brands", "en")}): what he produces for brands, how a project runs, usage rights, references and FAQ
- [Portfolio](${url("portfolio", "en")}): photos by theme
- [Pricing](${url("pricing", "en")}): packages and options
- [Quote simulator](${url("quote", "en")}): online estimate sent by email (the final quote is confirmed with him)
- [About](${url("about", "en")}): Lionel Jouannaud

### Portfolio themes

${themesEn}

### Packages (VAT not applicable, art. 293 B of the French General Tax Code)

${pricesEn}

## Français

${CONTACT.founder}, photographe outdoor, sport et événementiel basé à Chamonix-Mont-Blanc, travaille surtout pour les marques outdoor et les agences qui les accompagnent. Il parle couramment français et anglais.

### Expérience

- Photographie le sport depuis 2022 ; ${CONTACT.company} créée en ${CONTACT.foundingYear}.
- Coupe du monde de biathlon du Grand-Bornand 2026 : photographe accrédité de l'équipe de Grande-Bretagne (British Biathlon), photos des athlètes.
- Stages de biathlon : nombreux reportages pendant les stages du Comité Mont-Blanc, dont un à Bessans en même temps que l'équipe de France. Des biathlètes de l'équipe de France et de jeunes athlètes français reprennent ses photos sur leurs comptes.
- Retour des champions 2026 à Chamonix, l'accueil des athlètes chamoniards de retour des Jeux olympiques. Plusieurs photos parues dans Pulsation, le magazine de la ville de Chamonix.

- [Marques & agences](${url("brands", "fr")}) : ce qu'il produit pour les marques, déroulé d'un projet, droits, références et FAQ
- [Portfolio](${url("portfolio", "fr")}) : photos par thème
- [Tarifs](${url("pricing", "fr")}) : formules et options
- [Simulateur de devis](${url("quote", "fr")}) : estimation en ligne envoyée par e-mail (le devis final est confirmé avec lui)
- [À propos](${url("about", "fr")}) : Lionel Jouannaud

### Formules (TVA non applicable, art. 293 B du CGI)

${pricesFr}

## References

${REFERENCES.map((name) => `- ${name}: ${brands.en.references.lines[name] ?? ""}`).join("\n")}

## Contact

- Email: ${CONTACT.email}
- Phone: ${CONTACT.phone}
- Instagram: ${CONTACT.instagramUrl}
- Location: ${CONTACT.address.locality}, ${CONTACT.address.region}, France
`;
}
