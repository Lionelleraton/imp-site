# Site bilingue, orienté marques, référencement et mobile : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rendre tout le site public disponible en FR et EN (adresses `/en/...`), le réorienter vers les marques et agences, corriger le référencement technique et soigner le mobile.

**Architecture:** Deux groupes de routes avec chacun sa mise en page racine (`src/app/(fr)`, `src/app/(en)/en`). Les pages deviennent de fines enveloppes autour de vues partagées (`src/site/**`) qui reçoivent `lang`. Les textes vivent dans des dictionnaires typés (`src/i18n/dict/*`). Une table de routes unique (`src/i18n/routes.ts`) alimente le bouton de langue, les `hreflang`, les canoniques et le plan du site. L'accueil statique est généré en FR et EN depuis un gabarit (`scripts/home/`).

**Tech Stack:** Next.js 16.1.6 App Router, React 19.2 canary, Tailwind v4, TypeScript, sharp, pdf-lib, tests `node --test` (type stripping Node 24).

**Spec:** `docs/superpowers/specs/2026-12-21-bilingue-marques-seo-design.md`

## Global Constraints

- Aucune adresse française existante ne change (sauf `/services/photo`, redirigée en permanent vers `/marques-et-agences`).
- Copie FR et EN : aucun tiret long « — », aucun underscore, pas de formules typées IA, aucun « 72 h ».
- Une seule adresse mail partout : `lioneljouannaud@gmail.com`.
- Prix TTC ; « TVA non applicable, art. 293 B du CGI » / « VAT not applicable, art. 293 B of the French General Tax Code ».
- Aucun texte caché, aucune affirmation inventée, pas de redirection automatique selon la langue du navigateur.
- Les composants clients n'importent que des types depuis les modules de données lourds (`@/data/portfolio-themes`) ; ils reçoivent leurs textes en props.
- Pas de secret dans le code ; originaux photo de Lionel en lecture seule ; Lionel fait le push.
- Pages légales FR seules, avec une phrase EN en tête. Admin galerie FR seul.

## Review Focus

1. Bouton de langue sur une page de thème ou une galerie client : doit mener à l'équivalent exact (slug traduit, code conservé), jamais à une 404.
2. Galerie client ouverte depuis `/en/client-area` : la redirection après saisie du code doit rester en anglais, avec des messages d'erreur en anglais.
3. Devis envoyé depuis `/en/quote` : PDF et mail de copie en anglais, mail de Lionel en français avec la langue du client ; le total doit rester identique à la version FR.
4. Adresse inconnue (`/en/xyz`, `/abc`) : 404 propre, sans plantage lié aux deux mises en page racines.
5. Accueil généré : `public/home.html` doit rester visuellement identique hors changements voulus ; les fichiers générés doivent être à jour (test).

---

### Task 1: Fondations i18n (langues, routes, contact, SEO commun)

**Files:**
- Create: `src/i18n/config.ts`, `src/i18n/routes.ts`, `src/site/contact.ts`, `src/site/seo.ts`
- Test: `tests/i18n-routes.test.ts`, `tests/seo.test.ts`

**Interfaces:**
- Produces:
  - `type Lang = "fr" | "en"`, `LANGS`, `OG_LOCALE: Record<Lang, string>`, `HTML_LANG`.
  - `type RouteKey = "home" | "portfolio" | "theme" | "brands" | "about" | "pricing" | "quote" | "clientArea" | "clientGallery" | "legalNotice" | "terms" | "privacy"`.
  - `THEME_SLUGS: Record<string, string>` (slug FR vers slug EN, 6 entrées).
  - `pathFor(key: RouteKey, lang: Lang, params?: { slug?: string; code?: string }): string` (pour `theme`, `params.slug` est le slug FR ; les pages légales en EN renvoient le chemin FR).
  - `langFromPath(pathname: string): Lang`.
  - `switchLangPath(pathname: string, to: Lang): string` (inconnu ou sans équivalent : accueil de la langue cible).
  - `alternatesFor(key, lang, params?): { canonical: string; languages: Record<"fr" | "en" | "x-default", string> }` (pages légales : pas d'entrée `en`).
  - `CONTACT` (email, phone, phoneE164, address, instagram, founder, company, foundingYear 2025).
  - `siteJsonLd(lang: Lang): object[]` (ProfessionalService + Person avec `knowsLanguage` + WebSite), `faqJsonLd(items: { q: string; a: string }[]): object`.

- [ ] Step 1: écrire les tests : aller-retour `switchLangPath` pour chaque route et chaque thème (`/portfolio/marques` ↔ `/en/portfolio/brands`), code galerie conservé (`/services/photo/galerie/ABC-1` ↔ `/en/client-area/ABC-1`), `/cgu` vers EN donne `/en`, chemin inconnu donne l'accueil cible, `alternatesFor("pricing","en")` = `{canonical:"/en/pricing", languages:{fr:"/tarifs", en:"/en/pricing", "x-default":"/tarifs"}}` ; `siteJsonLd` contient l'email Gmail, `knowsLanguage` fr et en, les 5 prix de `FORMULES`.
- [ ] Step 2: lancer `npm test` : échec (modules absents).
- [ ] Step 3: implémenter les quatre modules.
- [ ] Step 4: `npm test` : tout passe.
- [ ] Step 5: commit.

### Task 2: Groupes de routes, nettoyage, redirections permanentes

**Files:**
- Move: toutes les pages publiques de `src/app/` vers `src/app/(fr)/` (adresses inchangées) ; composants partagés vers `src/site/` (`chrome/`, `portfolio/`, `galerie/`, `devis/`).
- Create: `src/app/(fr)/layout.tsx`, `src/app/global-not-found.tsx`
- Delete: pages déjà redirigées et mortes (`page.tsx` racine, `services/page.tsx`, `services/web`, `services/ios`, `solutions`, `skitrack`, `choose-skis`, `contact`, `_page-v*-backup.tsx`), composants hérités (`SiteHeader`, `SiteFooter`, `HideOnLegalRoutes`, `ScrollReveal`, `StickyMobileCTA`, `ServicesExperience`), données inutilisées (`ski-choose.json`) si plus importées.
- Modify: `next.config.ts` (`experimental.globalNotFound`, redirections `permanent: true`, `/services/photo` vers `/marques-et-agences`), `src/app/layout.tsx` supprimé au profit des layouts de groupe.
- Test: `tests/next-config.test.ts`

- [ ] Step 1: test : toutes les redirections de `next.config.ts` sont permanentes ; `/services/photo` redirige vers `/marques-et-agences` ; `experimental.globalNotFound` vaut `true`.
- [ ] Step 2: `npm test` : échec.
- [ ] Step 3: déplacer, supprimer, créer les layouts et la 404 globale bilingue ; mettre à jour `tests/portfolio-client-boundary.test.ts` (nouveaux chemins).
- [ ] Step 4: `npm test`, `npx tsc --noEmit`, `npm run build` : tout passe ; les adresses FR répondent comme avant.
- [ ] Step 5: commit.

### Task 3: Adresse mail unique, retrait des « 72 h », données structurées partagées

**Files:**
- Modify: `src/lib/devis-pricing.ts`, `src/lib/devis-pdf.ts`, `src/app/api/devis/route.ts`, pages légales, `src/site/chrome/*`, `src/app/(fr)/layout.tsx` (JSON-LD via `siteJsonLd`), `src/app/(fr)/tarifs/page.tsx`
- Test: `tests/content-rules.test.ts`

- [ ] Step 1: test : aucun fichier de `src/` ni `public/home.html` ne contient une adresse mail autre que `lioneljouannaud@gmail.com` ni « 72 h » / « 72h ».
- [ ] Step 2: `npm test` : échec (icloud, 72 h présents).
- [ ] Step 3: remplacer par `CONTACT.email`, retirer les mentions de délai fixe, brancher `siteJsonLd("fr")`.
- [ ] Step 4: `npm test` : passe.
- [ ] Step 5: commit.

### Task 4: Habillage bilingue (menu, bouton de langue, pied de page, cookies, pages légales)

**Files:**
- Create: `src/i18n/dict/chrome.ts`, `src/site/chrome/LangSwitch.tsx`, `src/app/(en)/en/layout.tsx`
- Modify: `src/site/chrome/DarkChrome.tsx` (prop `lang`, menu : Portfolio, Marques, À propos, Tarifs, Espace client, Faire un devis, FR / EN), `PhotoMobileMenu.tsx`, `CookieConsent.tsx`, `CookiePreferencesButton.tsx`, `LegalShell.tsx` (phrase EN)
- Test: `tests/i18n-dicts.test.ts`

**Interfaces:**
- Produces: `type Dict<T> = Record<Lang, T>` ; chaque module de `src/i18n/dict/` exporte un objet `Record<Lang, ...>` dont fr et en ont les mêmes clés.

- [ ] Step 1: test générique : pour chaque module de `src/i18n/dict/`, mêmes clés profondes en fr et en ; aucune valeur avec « — », « _ » ou « 72 h ».
- [ ] Step 2: `npm test` : échec (dictionnaire absent).
- [ ] Step 3: implémenter ; le layout EN rend `<html lang="en">`, le même JSON-LD en EN, le bandeau cookies en EN.
- [ ] Step 4: `npm test`, build ; vérifier dans le navigateur le menu FR, le menu mobile et le bouton de langue.
- [ ] Step 5: commit.

### Task 5: Portfolio bilingue

**Files:**
- Modify: `src/data/portfolio-themes.ts` (copie EN, slugs EN via `THEME_SLUGS`, `getPortfolioThemes(lang)`, `getTheme(slug, lang)`, `getNextTheme(slug, lang)`, alt EN ; `PORTFOLIO_THEMES` reste la version FR), vues `src/site/portfolio/*`
- Create: `src/app/(en)/en/portfolio/page.tsx`, `src/app/(en)/en/portfolio/[slug]/{page,layout}.tsx`, `src/i18n/dict/portfolio.ts`
- Test: `tests/portfolio-data.test.ts` (ajouts EN)

- [ ] Step 1: tests : 6 thèmes EN aux slugs `biathlon-world-cup`, `biathlon-training-camp`, `trail-running`, `brands`, `events`, `mountain-wildlife` ; mêmes photos (src) que FR ; alt EN sans mot français ; `getNextTheme` EN cohérent.
- [ ] Step 2: échec.
- [ ] Step 3: implémenter ; métadonnées avec `alternatesFor("theme", lang, {slug})`.
- [ ] Step 4: tests, build, navigateur (index, thème, visionneuse, bouton de langue sur un thème).
- [ ] Step 5: commit.

### Task 6: Tarifs et devis bilingues (formulaire, PDF, mails)

**Files:**
- Modify: `src/lib/devis-pricing.ts` (`localizedFormules(lang)`, `computeQuote(sel, lang = "fr")`, `formatEuro(n, lang = "fr")`), `src/lib/devis-pdf.ts` (`DevisPdfData.lang`), `src/app/api/devis/route.ts` (champ `lang`, copie client dans sa langue, mail de Lionel en FR avec « Langue du client »), vues tarifs et devis
- Create: `src/i18n/dict/pricing.ts`, `src/i18n/dict/quote.ts`, `src/app/(en)/en/pricing/page.tsx`, `src/app/(en)/en/quote/page.tsx`
- Test: `tests/devis.test.ts`

- [ ] Step 1: tests : `computeQuote(sel,"en")` a le même total que `"fr"` et des libellés EN ; `buildDevisPdf` produit un PDF non vide en fr et en ; la page tarifs FR et EN lisent les prix depuis `FORMULES`.
- [ ] Step 2: échec.
- [ ] Step 3: implémenter.
- [ ] Step 4: tests, build, navigateur (simulateur EN, calcul identique).
- [ ] Step 5: commit.

### Task 7: Espace client bilingue

**Files:**
- Modify: `src/app/api/gallery/access/route.ts` (champ `lang`, messages et `redirectTo` localisés), vues galerie (`src/site/galerie/*`)
- Create: `src/i18n/dict/gallery.ts`, `src/app/(en)/en/client-area/page.tsx`, `src/app/(en)/en/client-area/[code]/page.tsx`
- Test: `tests/gallery-i18n.test.ts`

- [ ] Step 1: tests : `galleryRedirectPath(code, "en")` = `/en/client-area/<code encodé>` ; messages d'erreur EN distincts des FR.
- [ ] Step 2: échec.
- [ ] Step 3: implémenter ; robots exclut `/en/client-area/*`.
- [ ] Step 4: tests, build, navigateur (code invalide en EN).
- [ ] Step 5: commit.

### Task 8: Pages Marques & agences et À propos

**Files:**
- Create: `src/i18n/dict/brands.ts`, `src/i18n/dict/about.ts`, `src/site/brands/BrandsView.tsx`, `src/site/about/AboutView.tsx`, routes FR `/marques-et-agences`, `/a-propos`, EN `/en/brands-and-agencies`, `/en/about`, `public/imp-images/lionel-jouannaud.jpg` (portrait fourni, redimensionné)
- Test: `tests/brands-about.test.ts`

- [ ] Step 1: tests : FAQ FR et EN de même longueur (7 questions), `faqJsonLd` valide ; les 4 réalisations pointent vers la série du portfolio existante ; aucune mention de délai chiffré.
- [ ] Step 2: échec.
- [ ] Step 3: implémenter selon la section « Contenu pour les marques » de la conception.
- [ ] Step 4: tests, build, navigateur FR et EN à 375 px et 1280 px.
- [ ] Step 5: commit.

### Task 9: Accueil bilingue généré

**Files:**
- Create: `scripts/home/template.html`, `scripts/home/strings.ts` (FR et EN), `scripts/home/build.mjs`, `public/en/home.html`, `public/fonts/*` (Archivo, Space Mono, via `@fontsource`)
- Modify: `public/home.html` (généré), `package.json` (`home:build`), `next.config.ts` (réécriture `/en`)
- Test: `tests/home.test.ts`

- [ ] Step 1: tests : les fichiers générés correspondent à la sortie du générateur ; FR a `lang="fr"`, EN `lang="en"` ; chacun a canonical, `hreflang` fr / en / x-default ; plus de `data-fr` ni `data-en` ; aucune requête vers fonts.googleapis.com ; image d'accueil avec `srcset` et préchargement.
- [ ] Step 2: échec.
- [ ] Step 3: implémenter (menu identique au reste du site, rangée de références à jour, « FR · EN Bilingue », portrait, JSON-LD `siteJsonLd`).
- [ ] Step 4: tests, build, navigateur FR et EN, comparaison visuelle avec l'accueil actuel.
- [ ] Step 5: commit.

### Task 10: Plan du site, robots, llms.txt

**Files:**
- Modify: `src/app/sitemap.ts` (paires de langues, images du portfolio), `src/app/robots.ts` (robots IA)
- Create: `src/app/llms.txt/route.ts` + `src/site/llms.ts` (`buildLlmsTxt(): string`)
- Test: `tests/sitemap-robots.test.ts`

- [ ] Step 1: tests : chaque page à deux langues apparaît avec ses alternates ; les pages de thème déclarent toutes leurs images ; robots autorise OAI-SearchBot, GPTBot, PerplexityBot, ClaudeBot, Bingbot et exclut les galeries FR et EN ; `buildLlmsTxt()` contient l'email, les deux langues et les pages clés.
- [ ] Step 2: échec.
- [ ] Step 3: implémenter.
- [ ] Step 4: tests, build.
- [ ] Step 5: commit.

### Task 11: Passe mobile et vérification finale

- [ ] Step 1: navigateur à 375 px puis 1280 px, chaque page FR et EN : pas de débordement horizontal, zones tactiles ≥ 44 px, bouton de langue, images chargées, aucune erreur console.
- [ ] Step 2: corriger chaque défaut trouvé avec un test quand c'est testable.
- [ ] Step 3: `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build` dans une copie propre.
- [ ] Step 4: commit.
