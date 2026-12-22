# Port de la maquette sur le vrai site

**But :** mettre le design validé de la maquette (`maquette/`, en ligne sur inmotion-maquette.vercel.app) sur inmotionperformance.com, en français et en anglais, sans galerie client. Garder le simulateur (mail + PDF via /api/devis), le référencement (balises, hreflang, JSON-LD, sitemap, robots, llms.txt) et le consentement cookies.

**Architecture :**
- Toutes les pages publiques sont du HTML statique généré par `npm run site:build` (`scripts/site/build.mjs`), à partir de `src/site/html/` (gabarits TS) et des dictionnaires `src/i18n/dict/`. Fichiers écrits dans `public/_site/{fr,en}/…html`.
- `next.config.ts` réécrit chaque adresse publique vers son fichier (`src/site/static-routes.ts`, source unique utilisée aussi par le générateur). En-tête `X-Robots-Tag: noindex` sur `/_site/*` pour éviter les doublons.
- Style et interactions communs : `public/site.css`, `public/site.js` (repris de la maquette, sans pastille ni faux simulateur). Calcul de l'estimation : `public/quote-calc.js` (testé contre `computeQuote`).
- Restent dans Next : pages légales, page introuvable, API, sitemap, robots, llms.txt. Elles réutilisent l'en-tête et le pied de page HTML (`src/site/html/chrome.ts`) et chargent site.css / site.js.
- Galerie client supprimée ; anciennes adresses redirigées (301) vers l'accueil de la langue.
- Polices auto-hébergées : Archivo (axes wght + wdth) et Instrument Serif (@fontsource).

**Décisions prises (à signaler à Lionel) :**
- Textes visibles = ceux de la maquette : « Basé à Chamonix Mont-Blanc, partout dans le monde ». Annecy disparaît du texte visible et des descriptions Google ; il reste dans les zones desservies (JSON-LD) et dans le simulateur.
- Pages légales toujours en français.

## Avancement
- [x] 1. Dictionnaires : chrome (nouveau), home (nouveau), brands/about/portfolio/pricing/quote alignés sur la maquette, thèmes
- [x] 2. Gabarits HTML `src/site/html/*` + routes statiques + générateur + polices
- [x] 3. site.css / site.js / quote-calc.js (cookies, GA, i18n, vrai envoi du devis)
- [x] 4. next.config (réécritures, redirections galerie, noindex), Next restant (RootDocument, légal, introuvable)
- [x] 5. Suppression galerie + anciennes vues + Tailwind
- [x] 6. Tests mis à jour, `npm test`, `tsc`, `next build`
- [x] 7. Vérification navigateur ordinateur + téléphone, commit, commande de mise en ligne

## Décisions prises en cours de route

- Ruling : `getTheme()` cherche par slug de la langue ; les gabarits cherchent par clé (slug français) avec `themeByKey()`. Coût si faux : aucun, testé par la génération des 24 pages.
- Ruling : les libellés des lignes du devis (`LINE_TEXT`) deviennent des modèles `{n}` / `{km}` exportés, pour que le simulateur affiche exactement les lignes du serveur. Parité testée par tests/quote-calc.test.ts.
- Ruling : groupe `(en)` supprimé (plus aucune page Next en anglais) ; les adresses anglaises inconnues passent par global-not-found, bilingue.
- Ruling : refuser les cookies après les avoir acceptés coupe Google Analytics (`ga-disable-<id>`), sans attendre la page suivante.
- Ruling : le dossier public/galleries et le proxy qui le bloque restent en place (fichiers clients, pas de suppression demandée).
- Vérification : la page À propos paraît pâle dans les captures quand le panneau du navigateur est masqué ; la maquette se comporte pareil (animations gelées en arrière-plan), ce n'est pas un défaut.
