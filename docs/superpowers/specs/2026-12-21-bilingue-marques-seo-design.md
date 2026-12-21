# Site bilingue, orienté marques, référencement et mobile : conception

Date : 2026-12-21. Site : inmotionperformance.com (Next.js 16.1.6, App Router, DA crème / terracotta).

## Intention

Lionel veut que des **marques outdoor** (type Adidas Terrex) et des **agences marketing
qui travaillent pour des marques** le trouvent sur Google et dans les réponses de
ChatGPT, en français comme en anglais, puis le contactent. Les particuliers ne sont
pas la cible. Il parle couramment français et anglais : le site doit le dire, et être
entièrement disponible dans les deux langues, avec un choix de langue visible.
L'expérience sur téléphone doit être irréprochable.

## Objectifs

- Une vraie version anglaise, indexable, de chaque page publique, avec un bouton FR / EN
  qui mène à la même page dans l'autre langue.
- Un discours tourné vers les marques et les agences : campagnes, athlètes en action,
  produits en conditions réelles, contenus pour les réseaux sociaux.
- Deux nouvelles pages : « Marques & agences » (avec FAQ) et « À propos ».
- Toutes les corrections de référencement technique relevées pendant l'audit.
- Des pages rapides et sans défaut d'affichage sur téléphone.

## Non-objectifs

- Pas de nouvelle direction artistique : on garde la DA actuelle.
- Pas de traduction juridique des pages légales (voir Décisions).
- Pas d'autres langues que FR et EN.
- Pas de blog ni de publication régulière de contenu dans ce lot.

## Anti-objectifs (échec même si « ça marche »)

- Aucun texte caché, aucune liste de mots clés invisible, aucune page satellite
  vide : Google les sanctionne.
- Aucune affirmation inventée : pas de chiffres d'expérience, pas de détails de
  prestation que Lionel n'a pas donnés, pas de délai de livraison fixe.
- Aucune adresse française existante ne change : les liens déjà partagés et le
  référencement acquis restent valides.
- Pas de redirection automatique selon la langue du navigateur (Google le
  déconseille, et ça empêche Googlebot de voir la version française).

## Contraintes

- Rédaction : aucun tiret long « — », aucun underscore, pas de formules typées IA,
  dans les deux langues (règle existante du site).
- Micro-entreprise : prix en TTC, « TVA non applicable, art. 293 B du CGI »
  (EN : « VAT not applicable, art. 293 B of the French General Tax Code »).
- Pas de « livraison sous 72 h » : le délai dépend du projet. À retirer partout
  (tarifs, simulateur, PDF, accueil).
- Aucun secret dans le code ; les originaux photo de Lionel ne sont jamais modifiés.
- Le push est fait par Lionel.

## Approches considérées (langue)

1. **Version anglaise avec ses propres adresses sous `/en`** (retenue). Chaque page
   existe deux fois, rendue côté serveur, avec des balises `hreflang` qui relient les
   deux versions. Google, Bing et donc ChatGPT indexent l'anglais.
2. Bouton qui remplace les textes en JavaScript sur la même adresse (l'ancien
   sélecteur de l'accueil). Écartée : les moteurs ne voient que le français, aucun
   trafic anglophone.
3. Service de traduction automatique (type Weglot). Écartée : abonnement mensuel,
   traduction automatique peu crédible pour des marques, moins de contrôle.

Choix technique (décision de Claude) : deux **groupes de routes** avec chacun sa mise
en page racine, `src/app/(fr)/` (`<html lang="fr">`, adresses actuelles inchangées) et
`src/app/(en)/en/` (`<html lang="en">`). Alternative écartée : un segment `[lang]`
avec réécriture d'adresses dans `proxy.ts`, plus fragile (exclusions pour l'API, les
fichiers statiques, les adresses traduites). Les groupes imposent
`experimental.globalNotFound` (disponible en 16.1.6) et un `global-not-found.tsx`
bilingue pour les adresses inconnues.

## Décisions

### Adresses

| Page | Français | Anglais |
|---|---|---|
| Accueil | `/` | `/en` |
| Portfolio | `/portfolio` | `/en/portfolio` |
| Thème | `/portfolio/<slug-fr>` | `/en/portfolio/<slug-en>` |
| Marques & agences (nouvelle) | `/marques-et-agences` | `/en/brands-and-agencies` |
| À propos (nouvelle) | `/a-propos` | `/en/about` |
| Tarifs | `/tarifs` | `/en/pricing` |
| Devis | `/devis` | `/en/quote` |
| Espace client | `/services/photo/galerie` (+ `/[code]`) | `/en/client-area` (+ `/[code]`) |
| Légal | `/mentions-legales`, `/cgu`, `/confidentialite` | pas de version EN |

Slugs anglais des thèmes : `biathlon-world-cup`, `biathlon-training-camp`,
`trail-running`, `brands`, `events`, `mountain-wildlife`. Les images restent dans
`public/portfolio/<slug-fr>/`.

`/services/photo` (ancienne page service, hors menu) est redirigée en permanent vers
`/marques-et-agences`, qui la remplace. Les redirections existantes (anciennes pages,
`/contact`) passent en permanent.

### Architecture des langues

- Une table unique des routes (`src/i18n/routes.ts`) : clé de page, chemin FR, chemin
  EN. Elle sert au bouton de langue, aux balises `hreflang`, aux URL canoniques et au
  plan du site. Une adresse sans équivalent mène à l'accueil de l'autre langue.
- Les textes vivent dans des dictionnaires typés par page (`src/i18n/`) : la version
  anglaise doit avoir exactement les mêmes clés que la française (vérifié par
  TypeScript et par un test).
- Chaque page reçoit la langue et passe aux composants clients uniquement les textes
  dont ils ont besoin (même règle que pour les données du portfolio : rien de lourd
  dans le JavaScript public).
- Menu identique sur toutes les pages (exigence de Lionel) : Portfolio, Marques,
  À propos, Tarifs, Espace client, bouton « Faire un devis », puis FR / EN. « Contact »
  sort du menu et reste dans le pied de page et en bas de l'accueil.
- Bouton FR / EN dans l'en-tête et dans le menu mobile, sur toutes les pages, y compris
  l'accueil. Sur une page légale vue depuis le site anglais, il mène à l'accueil EN.
- Pages légales : version française seule, précédée d'une phrase en anglais
  (« This page is available in French only. »).
- 404 : chaque langue a sa page ; les adresses inconnues tombent sur une 404 bilingue.

### Accueil (fichier statique)

L'accueil reste du HTML statique (`public/home.html`), pour ne pas risquer sa mise en
page. Il devient un **gabarit unique** (`scripts/home/`) avec des textes FR et EN à
part ; un script génère `public/home.html` et `public/en/home.html`, et un test vérifie
que les fichiers générés sont à jour. `/en` est servi par une réécriture vers
`/en/home.html`, comme `/` l'est vers `/home.html`. Les anciens attributs
`data-fr` / `data-en` et leur code sont supprimés.

### Contenu pour les marques

- **Accueil** : titre et textes recentrés sur les marques et agences, sans retirer le
  sport ni l'événementiel. Le chiffre « 72 h Livraison » devient « FR · EN Bilingue ».
  La photo de la section « Le studio » devient le portrait fourni par Lionel (veste
  Terrex, appareil Olympus).
- **Rangée de références** (accueil et page Marques) : Rossignol, Mynéral, Shokz,
  Püls Agency, Moov 360, British Biathlon (fédération britannique de biathlon),
  Syncrom, Nordic Monster Test, CSC.
- **Page Marques & agences**, dans cet ordre :
  1. Accroche : photographe outdoor pour les marques et les agences, basé à Chamonix,
     dans les Alpes, bilingue FR / EN.
  2. Ce que je produis : campagnes, athlètes en action, produits en conditions réelles,
     contenus pour les réseaux sociaux, couverture d'événements et d'activations.
  3. Sur le terrain : capable de suivre les athlètes en trail, randonnée, ski de
     randonnée, ski de fond et itinérance sur plusieurs jours.
  4. Déroulé d'un projet : brief, repérage, planification selon la météo, prise de vue,
     sélection et retouche, livraison dans un délai défini avec le client selon le
     projet (aucun délai chiffré).
  5. Droits d'utilisation : usages web et réseaux inclus, licence publicité ou print
     en option (+30 %, déjà en place dans les tarifs et le simulateur).
  6. Références : la rangée de logos texte, puis quatre réalisations décrites de façon
     neutre, d'après les photos, chacune liée à sa série du portfolio :
     - Mynéral : casquettes et tenues de running portées en montagne face au massif du
       Mont-Blanc, en été, scènes de pique-nique et de course sur les alpages.
     - Rossignol : vestes et gilets d'hydratation de trail, en automne, autour de
       chalets d'alpage, avec des photos de produits mis en scène.
     - Syncrom : collection textile photographiée en pleine nature, au milieu d'un
       troupeau de vaches, avec un rendu argentique.
     - Nordic Monster Test : reportage sur un test de matériel de ski de fond en
       station, entre stands des marques et neige fraîche.
     Les autres références (Shokz, Püls Agency, Moov 360, British Biathlon, CSC) sont
     citées sans description, faute de détails fournis.
  7. FAQ (balisée `FAQPage`) : combien coûte un shooting de marque ; les droits
     d'utilisation ; vous déplacez-vous hors de Chamonix ; que se passe-t-il en cas de
     mauvais temps ; pouvez-vous suivre des athlètes en altitude ou sur plusieurs
     jours ; travaillez-vous en anglais avec des agences étrangères ; quels sont les
     délais de livraison (réponse : selon le projet, fixés au devis).
  8. Appel à l'action : devis en ligne et contact direct.
- **Page À propos** : le portrait ; Lionel Jouannaud, fondateur d'InMotion Performance
  (créée en 2025) ; vit entre Annecy et Chamonix ; photographe de sport, d'outdoor et
  d'événementiel ; parle couramment français et anglais ; capacités physiques (liste
  ci-dessus) ; références ; liens vers portfolio, marques et contact. Balisage `Person`.

### Référencement technique

- **Données structurées** uniques et cohérentes sur toutes les pages, accueil compris :
  `ProfessionalService` (adresse, zone servie : Chamonix, Pays du Mont-Blanc, Annecy,
  Haute-Savoie, Alpes), `Person` (Lionel, `knowsLanguage` fr et en, `sameAs`
  Instagram), `WebSite` avec `inLanguage`. Les offres reprennent les prix réels de
  `src/lib/devis-pricing.ts` (une seule source).
- **Balises `hreflang`** (fr, en, x-default vers le français) et URL canonique sur
  chaque page, accueil compris.
- **Plan du site** : les paires de langues déclarées, et les photos du portfolio
  déclarées comme images (Google Images).
- **robots.txt** : robots de recherche des IA explicitement autorisés (OAI-SearchBot,
  ChatGPT-User, GPTBot, PerplexityBot, ClaudeBot, Google-Extended, Bingbot), espaces
  privés toujours exclus.
- **`/llms.txt`** : présentation courte de l'activité en FR et EN, avec les pages clés.
- **Titres et descriptions** réécrits pour les marques. Cibles FR : photographe marque
  outdoor, photographe outdoor Chamonix, photographe sport Haute-Savoie, shooting de
  marque en montagne, photographe trail, biathlon, ski. Cibles EN : outdoor brand
  photographer French Alps, outdoor photographer Chamonix, sports photographer
  Chamonix, commercial outdoor photography Alps, trail running photographer, biathlon
  photographer.
- **Partage (Open Graph)** : langue et image par page ; texte alternatif sans tiret long.
- **Textes alternatifs** des photos du portfolio traduits en anglais.

### Téléphone et vitesse

- Photo d'accueil en plusieurs tailles (`srcset`), préchargée, priorité haute.
- Polices de l'accueil hébergées sur le site au lieu de Google Fonts.
- Vérification de chaque page FR et EN à 375 px : pas de débordement horizontal,
  zones tactiles d'au moins 44 px, texte lisible, bouton de langue accessible dans le
  menu mobile.

### Devis, PDF, mails, Espace client

- Simulateur de devis traduit. Le PDF et le mail de copie au client sont dans la
  langue du client ; le mail reçu par Lionel reste en français et indique
  « Langue du client : anglais ».
- Espace client traduit, messages d'erreur compris.
- Bandeau cookies traduit.

## Ce que Lionel fait lui-même (hors code)

- Google Search Console : vérifier le domaine, envoyer le plan du site.
- Bing Webmaster Tools : importer depuis Search Console (c'est l'index utilisé par
  ChatGPT).
- Vercel : passer la redirection `inmotionperformance.com` vers `www` en permanente (308).
- Fiche Google Business Profile (Chamonix), profil LinkedIn avec lien vers le site,
  et demander aux marques un crédit photo avec lien.

## Laissé au builder

Le découpage exact des dictionnaires, le nom des composants, le format du gabarit de
l'accueil, la formulation finale des textes dans le respect des règles ci-dessus.

## Réalisations sans description (décision de Lionel, 21/12/2026)

Les quatre réalisations de la page Marques n'ont plus de texte descriptif : les
descriptions déduites des photos étaient inexactes (Mynéral : uniquement des
casquettes ; Rossignol : shooting d'une athlète sponsorisée par Rossignol). Chaque
carte montre le nom de la marque, une photo et le lien vers sa série. Le texte du
thème Marques du portfolio cite seulement les marques.

## Adresse mail (décision de Lionel)

Une seule adresse partout : `lioneljouannaud@gmail.com` (accueil, pied de page, pages
légales, données structurées, simulateur, PDF, mails, llms.txt). Les mentions de
`inmotionperformance@icloud.com` et `inmotionperformance@icloud.fr` disparaissent.
Un test vérifie qu'aucune autre adresse ne reste dans le site.
