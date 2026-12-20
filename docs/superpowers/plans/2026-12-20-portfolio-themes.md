# Portfolio par thèmes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer le portfolio par les 157 photos de Lionel, réparties en 6 pages de thème animées, sans aucun texte sur les photos.

**Architecture:** Un script Node (sharp) lit un fichier de correspondance versionné, produit les copies web dans `public/portfolio/<slug>/` et un JSON de photos. Un module de données typé assemble thèmes, séries et textes. L'index `/portfolio` et les pages `/portfolio/[slug]` (statiques) consomment ce module ; une visionneuse client gère plein écran et gestes. Les transitions utilisent View Transitions, CSS et Web Animations API, sans librairie.

**Tech Stack:** Next.js 16.1.6 (App Router, `next/image`), React 19.2, Tailwind v4, TypeScript, sharp, `node --test` (Node 24, types effacés nativement).

**Spec:** `docs/superpowers/specs/2026-12-20-portfolio-themes-design.md`

## Global Constraints

- Aucun texte, badge ni dégradé sur une photo, y compris en plein écran.
- Textes en français, sans tiret long « — » ni underscore visible.
- 6 thèmes, dans cet ordre : `biathlon-coupe-du-monde` (48), `biathlon-equipe-de-france` (20), `trail-running` (18), `marques` (42, séries Mynéral 15, Rossignol 16, Syncrom 7, Nordic Monster Test 4), `evenementiel` (7), `montagne-faune` (22). Total 157. Photo 139 écartée.
- Copies web : plus grand côté 2000 px, JPEG qualité 82, progressif, orientation EXIF appliquée, sRGB. Total < 80 Mo.
- Originaux du Bureau en lecture seule.
- Pages React habillées par `DarkChrome` (header collant de 70 px de haut).
- `prefers-reduced-motion` : pas de diaporama ni de zoom, fondus courts uniquement.
- Lionel pousse lui-même ; `git fetch origin main` avant de commencer et avant de livrer.

## Review Focus

1. Navigateur sans View Transitions (Firefox ancien, iOS < 18) : la navigation index vers thème doit rester instantanée et propre, avec l'animation d'entrée existante.
2. Glisser en diagonale ou très lentement dans la visionneuse sur iPhone : pas de défilement de la page derrière, pas de fermeture accidentelle, la photo revient à sa place si le seuil n'est pas atteint.
3. Anciens liens `/portfolio#trail`, `#marque`, `#faune` partagés par le passé : ils doivent mener au bon thème.
4. Ouvrir directement `/portfolio/marques` (lien envoyé à un prospect) sur téléphone en 4G : la première image et le titre s'affichent vite, les suivantes se chargent au défilement.
5. Retour arrière du navigateur depuis la visionneuse ouverte : on doit revenir à la grille, pas quitter la page.

Les tests correspondants sont dans les tâches 4 (points 1, 3, 4) et 5 (points 2, 5).

---

### Task 1: Pipeline photos (correspondance, script, copies web)

**Files:**
- Create: `scripts/portfolio/sources.json`
- Create: `scripts/portfolio/build.mjs`
- Create: `src/data/portfolio-photos.json` (généré)
- Create: `public/portfolio/<slug>/<nn>.jpg` (généré, 157 fichiers)
- Modify: `package.json` (scripts `portfolio:build`, `test`)

**Interfaces:**
- Produces: `sources.json` :
  `{ "sourceDir": string, "themes": [{ "slug": string, "cover": string, "slides": string[4], "series": [{ "key": string, "files": string[] }] }] }`
  (`series` a une seule entrée `{ "key": "main" }` hors Marques ; Marques : `myneral`, `rossignol`, `syncrom`, `nordic-monster-test` dans cet ordre).
- Produces: `portfolio-photos.json` :
  `{ [slug: string]: { [seriesKey: string]: { file: string; src: string; width: number; height: number; color: string }[] } }`
  où `src` vaut `/portfolio/<slug>/<nn>.jpg` (`nn` sur 2 chiffres, numérotation continue dans le thème, dans l'ordre de `sources.json`) et `color` est `#rrggbb` (couleur dominante sharp).

- [ ] **Step 1:** `npm ci` dans le worktree (node_modules absent), puis vérifier `node -p "require('sharp/package.json').version"`. Si sharp manque, `npm i -D sharp`.
- [ ] **Step 2:** Écrire `sources.json` à partir de l'annexe de la spec et de la planche (index → nom de fichier : `scratchpad/photos.json`, ordre alphabétique du dossier). Ordre dans chaque thème : photo la plus forte en premier, puis alternance plans larges et serrés. `cover` = première photo ; `slides` = 4 photos variées du thème, la couverture en premier.
- [ ] **Step 3:** Implémenter `build.mjs` : vérifie que chaque fichier listé existe et n'apparaît qu'une fois (sinon sortie code 1 avec le nom), vide puis régénère `public/portfolio/`, `sharp(file).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).toColorspace("srgb").jpeg({ quality: 82, progressive: true, mozjpeg: true })`, lit `stats().dominant`, écrit le JSON (2 espaces d'indentation).
- [ ] **Step 4:** Lancer `npm run portfolio:build`. Attendu : 157 fichiers, `du -sh public/portfolio` < 80M.
- [ ] **Step 5:** Commit `feat(portfolio): pipeline photos et copies web des 157 photos`.

### Task 2: Module de données et tests

**Files:**
- Create: `src/data/portfolio-themes.ts`
- Create: `tests/portfolio-data.test.ts`
- Delete: `src/data/portfolio.ts` (à la tâche 3, quand plus rien ne l'importe)

**Interfaces:**
- Consumes: `portfolio-photos.json` (Task 1).
- Produces (exports de `src/data/portfolio-themes.ts`) :
  - `type PortfolioPhoto = { src: string; width: number; height: number; color: string; alt: string }`
  - `type PortfolioSeries = { key: string; title: string | null; photos: PortfolioPhoto[] }`
  - `type PortfolioTheme = { slug: string; number: string; title: string; description: string; seoTitle: string; seoDescription: string; cover: PortfolioPhoto; slides: PortfolioPhoto[]; series: PortfolioSeries[]; photos: PortfolioPhoto[] }` (`photos` = séries aplaties, ordre d'affichage)
  - `const PORTFOLIO_THEMES: PortfolioTheme[]`
  - `function getTheme(slug: string): PortfolioTheme | undefined`
  - `function getNextTheme(slug: string): PortfolioTheme` (boucle : le dernier renvoie le premier)
  - `const LEGACY_HASH_TO_THEME: Record<string, string>` : `trail→trail-running`, `ski→montagne-faune`, `evenement→evenementiel`, `marque→marques`, `paysage→montagne-faune`, `voyage→montagne-faune`, `nuit→montagne-faune`, `faune→montagne-faune`.

Textes (copie exacte) :

| slug | title | description |
|---|---|---|
| biathlon-coupe-du-monde | Biathlon · Coupe du monde | La Coupe du monde du Grand-Bornand au plus près des athlètes : vitesse, tir, public et podiums. |
| biathlon-equipe-de-france | Biathlon · Équipe de France | Stages et sélections de l'équipe de France à Bessans, entraînements au tir. |
| trail-running | Trail & Running | Courses en montagne, UTMB et événements running, de jour comme de nuit. |
| marques | Marques | Shootings pour Mynéral, Rossignol, Syncrom et Nordic Monster Test, produits portés sur le terrain. |
| evenementiel | Événementiel | Retour des champions : la scène, le public et les dédicaces. |
| montagne-faune | Montagne & Faune | Ski de randonnée, glaciers, nuits étoilées et bouquetins du massif du Mont-Blanc. |

`seoTitle` = `Photographe <title en minuscules naturelles> | InMotion Performance` (ex. « Photographe biathlon, Coupe du monde | InMotion Performance ») ; `seoDescription` = description + « Photographe basé à Chamonix et Annecy. ». `alt` = `<title>, photo <n>` (Marques : `Shooting <série>, photo <n>`). Titres de séries Marques : « Mynéral », « Rossignol », « Syncrom », « Nordic Monster Test » ; `null` ailleurs.

- [ ] **Step 1: Écrire les tests** (`node:test` + `node:assert/strict`) :
  - `has six themes in order` : slugs égaux à la liste des Global Constraints.
  - `photo counts match the spec` : `[48, 20, 18, 42, 7, 22]`, total 157.
  - `marques series order and counts` : clés `myneral, rossignol, syncrom, nordic-monster-test`, tailles `[15, 16, 7, 4]`.
  - `every photo file exists` : `existsSync("public" + src)` pour chaque photo, couverture et slides.
  - `no forbidden characters in visible copy` : aucun `—` ni `_` dans title, description, seoTitle, seoDescription, titres de séries, alt.
  - `getNextTheme loops` : `getNextTheme("montagne-faune").slug === "biathlon-coupe-du-monde"`.
  - `legacy hashes map to existing themes` : chaque valeur de `LEGACY_HASH_TO_THEME` vérifie `getTheme(v)`.
- [ ] **Step 2:** Ajouter `"test": "node --test tests/"` à `package.json`, lancer `npm test`. Attendu : échec, module introuvable.
- [ ] **Step 3:** Implémenter `portfolio-themes.ts` (import JSON avec `with { type: "json" }`, compatible Next et Node).
- [ ] **Step 4:** `npm test`. Attendu : 7 tests PASS.
- [ ] **Step 5:** Commit `feat(portfolio): données des 6 thèmes et tests`.

### Task 3: Index `/portfolio` avec vignettes animées

**Files:**
- Modify: `src/app/portfolio/page.tsx`
- Create: `src/app/portfolio/ThemeCard.tsx` (client)
- Create: `src/app/portfolio/LegacyHashRedirect.tsx` (client)
- Create: `src/app/portfolio/portfolio.css` (keyframes partagées : `kenburns`, `rise-in`, `mask-up`, `photo-in`)
- Delete: `src/app/portfolio/PortfolioGrid.tsx`, `src/data/portfolio.ts`

**Interfaces:**
- Consumes: `PORTFOLIO_THEMES`, `LEGACY_HASH_TO_THEME` (Task 2).
- Produces: `ThemeCard({ theme, index, large }: { theme: PortfolioTheme; index: number; large?: boolean })` ; nom de transition partagé `theme-cover-${slug}` posé sur le cadre image de la vignette.

- [ ] **Step 1:** Page : en-tête existant (« Portfolio », intro), grille `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, première vignette `lg:col-span-2` ; métadonnées et JSON-LD `CollectionPage` listant les 6 URL de thème ; CTA existant conservé.
- [ ] **Step 2:** `ThemeCard` : `Link` vers `/portfolio/<slug>` ; cadre `aspect-[4/5]` fond `color` de la couverture ; 4 slides `next/image` superposées (`fill`, `object-cover`, `sizes` 100vw / 50vw / 33vw), fondu 900 ms toutes les 4 s, décalage `index * 650 ms`, zoom 1 → 1,08 sur 6 s pour la slide active ; démarrage seulement si visible (IntersectionObserver, seuil 0,25) ; reduced-motion : couverture fixe. Sous l'image : `number`, `title`, « N photos ». Apparition en cascade (`rise-in`, délai `index * 80 ms`). Survol `@media (hover:hover)` : image à 1,03, autres vignettes à 0,75 d'opacité via `group/grid`.
- [ ] **Step 3:** `LegacyHashRedirect` : au montage, si `location.hash` (sans `#`) est une clé de `LEGACY_HASH_TO_THEME`, `router.replace('/portfolio/' + valeur)`.
- [ ] **Step 4:** Vérifier (preview, 375 px et 1280 px) : 6 vignettes, aucun texte sur les images, diaporama actif seulement à l'écran, `/portfolio#marque` → `/portfolio/marques`, aucune erreur console. `npm run lint` sur les fichiers touchés.
- [ ] **Step 5:** Commit `feat(portfolio): index en 6 thèmes avec vignettes animées`.

### Task 4: Pages de thème `/portfolio/[slug]`

**Files:**
- Create: `src/app/portfolio/[slug]/layout.tsx` (DarkChrome + ThemeBar, persiste entre thèmes)
- Create: `src/app/portfolio/[slug]/page.tsx`
- Create: `src/app/portfolio/[slug]/ThemeBar.tsx` (client)
- Create: `src/app/portfolio/[slug]/ThemeGallery.tsx` (client : grille + ouverture visionneuse)
- Modify: `src/app/sitemap.ts`, `next.config.ts` (si View Transitions React)

**Interfaces:**
- Consumes: `getTheme`, `getNextTheme`, `PORTFOLIO_THEMES` (Task 2) ; `theme-cover-${slug}` (Task 3) ; `PortfolioViewer` (Task 5).
- Produces: `generateStaticParams()` → 6 slugs ; `dynamicParams = false` ; `ThemeGallery({ theme }: { theme: PortfolioTheme })` ; attribut `data-photo-index` sur chaque tuile.

- [ ] **Step 1:** Vérifier si `next/dist/compiled/react` exporte `unstable_ViewTransition` et si `experimental.viewTransition` est accepté par Next 16.1.6. Si oui : flag activé, `<ViewTransition name={"theme-cover-" + slug}>` autour du cadre de vignette et de l'image d'ouverture. Sinon : `style={{ viewTransitionName }}` des deux côtés et navigation de la vignette enveloppée dans `document.startViewTransition` quand il existe, `Link` normal sinon. Thème vers thème (barre) : fondu croisé de la racine en 250 ms, sans élément partagé.
- [ ] **Step 2:** `layout.tsx` : `DarkChrome` puis `ThemeBar` collante `top-[70px]` (z sous le header), fond crème translucide, 6 liens, défilement horizontal sans barre visible sur téléphone, le lien actif ramené en vue, indicateur souligné qui glisse (transform, 350 ms) ; `aria-current="page"`.
- [ ] **Step 3:** `page.tsx` : `generateMetadata` (seoTitle, seoDescription, canonical `/portfolio/<slug>`, OG = couverture), JSON-LD `ImageGallery` (toutes les photos, URL absolues via `SITE_URL`) ; image d'ouverture `next/image` `priority`, hauteur `h-[70svh]`, `object-cover`, fond `color`, sans texte ; dessous : `number`, titre en `mask-up` (700 ms), « N photos », description ; `ThemeGallery` ; bloc « Thème suivant » (titre du suivant + bandeau de 3 slides, lien) ; CTA devis/contact existant. `notFound()` si slug inconnu.
- [ ] **Step 4:** `ThemeGallery` : par série, titre de série (petit texte au-dessus, Marques seulement) puis `columns-2 md:columns-3 xl:columns-4 gap-3` ; chaque tuile `next/image` aux dimensions réelles, fond `color`, `sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"`, lazy ; apparition `photo-in` (opacité 0 → 1, translateY 24 px → 0, flou 8 px → 0, 700 ms) déclenchée par IntersectionObserver ; survol : léger zoom de l'image dans son cadre ; clic → ouvre `PortfolioViewer` à l'index global.
- [ ] **Step 5:** Sitemap : ajouter les 6 URL de thème (priorité 0.8, `monthly`).
- [ ] **Step 6:** Vérifier : `npm run build` (6 pages statiques générées), chaque page à 375 px et 1280 px ; transition vignette → ouverture dans Chrome ; avec View Transitions désactivées (Review Focus 1) la navigation reste nette ; throttling « Fast 4G » sur `/portfolio/marques` (Review Focus 4) : image d'ouverture et titre visibles en moins de 2,5 s, images basses non chargées avant défilement ; anciens liens (Review Focus 3) vérifiés à la tâche 3.
- [ ] **Step 7:** Commit `feat(portfolio): pages de thème, barre de thèmes et transitions`.

### Task 5: Visionneuse plein écran

**Files:**
- Create: `src/app/portfolio/PortfolioViewer.tsx` (client, rendu via `createPortal` dans `document.body`)

**Interfaces:**
- Consumes: `PortfolioPhoto` (Task 2) ; élément source via `data-photo-index` (Task 4).
- Produces: `PortfolioViewer({ photos, index, onIndexChange, onClose, getSourceRect }: { photos: PortfolioPhoto[]; index: number; onIndexChange: (i: number) => void; onClose: () => void; getSourceRect: (i: number) => DOMRect | null })`.

- [ ] **Step 1:** Structure : `fixed inset-0 z-[10000] h-[100dvh] bg-black`, barre haute hors photo (compteur `i / n` en petit, bouton fermer), zone image `min-h-0 flex-1`, image `object-contain`, rien sur la photo ; flèches à l'écran seulement `@media (hover:hover)` ; `body` non défilable pendant l'ouverture.
- [ ] **Step 2:** Ouverture et fermeture FLIP : rectangle source (`getSourceRect`) vers rectangle final calculé avec le ratio réel, Web Animations API 420 ms `cubic-bezier(0.2,0.7,0.2,1)`, fond en fondu ; à la fermeture, retour vers le rectangle de la tuile courante (relu au moment de fermer, faire défiler la tuile en vue si elle est hors écran) ; reduced-motion : fondu 150 ms.
- [ ] **Step 3:** Gestes (Pointer Events, `touch-action: none` sur la zone) : verrouillage d'axe après 10 px ; horizontal : la bande suit le doigt, changement si |dx| > 20 % de la largeur ou vitesse > 0,5 px/ms, sinon retour animé ; vertical vers le bas : la photo suit, réduction jusqu'à 0,85, fond de 1 à 0,3 d'opacité, fermeture si dy > 120 px ou vitesse > 0,6 px/ms, sinon retour. Clavier : flèches, Échap. Préchargement des photos `i ± 1`.
- [ ] **Step 4:** Historique (Review Focus 5) : `history.pushState({ viewer: true }, "")` à l'ouverture, `popstate` ferme ; fermeture manuelle fait `history.back()` si l'entrée est la nôtre.
- [ ] **Step 5:** Vérifier sur 375 px (émulation tactile) puis 1280 px : ouverture depuis la tuile, glisser gauche/droite, glisser lent en diagonale (Review Focus 2) sans défilement de la page ni fermeture, glisser bas puis relâcher avant seuil (retour) puis après seuil (fermeture vers la tuile), bouton retour du navigateur ferme la visionneuse et reste sur la page, aucune erreur console.
- [ ] **Step 6:** Commit `feat(portfolio): visionneuse plein écran avec gestes et ouverture depuis la tuile`.

### Task 6: Accueil, nettoyage et livraison

**Files:**
- Modify: `public/home.html`
- Delete: `public/imp-images/g00.jpg` à `g45.jpg` (seulement celles qui ne sont plus référencées nulle part)

**Interfaces:**
- Consumes: chemins `/portfolio/<slug>/<nn>.jpg` (Task 1).

- [ ] **Step 1:** Remplacer les 3 images `svc-media` (01 sport : une photo Coupe du monde, 02 outdoor : un bouquetin ou trail en altitude, 03 événementiel et marque : une photo Mynéral ou Retour des champions) et le fond `ctaBg` (photo horizontale) par des photos de la nouvelle sélection ; mettre à jour leurs `alt` (sans tiret long).
- [ ] **Step 2:** Supprimer de `home.html` la vue portfolio morte : tableau `PHOTOS`, fonctions et balisage des collections et de son visualiseur, CSS devenue orpheline. Les liens vers `/portfolio` restent.
- [ ] **Step 3:** `grep -rn "imp-images/g[0-9]" public src` : supprimer les fichiers `g*.jpg` qui n'apparaissent plus.
- [ ] **Step 4:** Vérifier l'accueil à 375 px et 1280 px : sections services et appel à l'action affichées, menu mobile, bandeau cookies, aucune erreur console ; `npm test`, `npm run lint`, `npm run build` à zéro erreur ; `grep -rn "—" src/app/portfolio src/data public/home.html` vide.
- [ ] **Step 5:** `git fetch origin main` ; si `origin/main` a avancé, rebase puis rebuild. Commit `feat(accueil): photos de la nouvelle sélection, retrait de l'ancienne vue portfolio`.
- [ ] **Step 6:** Mettre à jour la mémoire `site-architecture-gotchas.md` (portfolio par thèmes, pipeline `npm run portfolio:build`, `sources.json`), puis donner à Lionel la commande de push.
