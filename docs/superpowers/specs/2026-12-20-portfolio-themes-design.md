# Portfolio par thèmes : conception

Date : 2026-12-20. Site : inmotionperformance.com (Next.js 16, App Router, DA crème / terracotta).

## Intention

Lionel remplace entièrement le portfolio par sa nouvelle sélection (dossier
`~/Desktop/PHOTOS /Photo pour site `, 158 photos, 2,6 Go ; 157 retenues, la 139 est écartée). Les visiteurs (marques,
organisateurs, fédérations, offices de tourisme) doivent pouvoir aller directement
vers le type de travail qui les concerne. Lionel doit pouvoir envoyer à un prospect
le lien d'un thème précis. Il veut un rendu « vraiment pro », avec des transitions
fluides et du motion design.

## Objectifs

- 6 thèmes, une page par thème, chacun avec son lien et son référencement.
- Zéro texte sur les photos : ni titre, ni légende, ni badge, ni dégradé avec texte,
  y compris dans la visionneuse plein écran. Les noms de thèmes sont écrits à côté
  des images, jamais dessus.
- Transitions fluides entre l'index et les thèmes, et à l'ouverture d'une photo.
- Parfait sur téléphone (la majorité des photos est verticale 9:16).
- Chargement rapide malgré 158 photos.

## Non-objectifs

- Pas de bouton de téléchargement dans le portfolio (c'est le rôle de l'Espace client).
- Pas d'interface d'administration : ajouter une photo plus tard passe par le fichier
  de correspondance et le script (voir plus bas).
- On ne touche pas aux originaux du Bureau.

## Anti-objectifs (échec même si ça marche)

- Des animations qui ralentissent la navigation ou saccadent sur iPhone.
- Des photos recadrées qui coupent des têtes ou cassent les compositions.
- Du texte posé sur une photo.
- Des tirets longs ou une ponctuation « IA » dans les textes.

## Approches envisagées

- **A. Une page par thème (retenue par Lionel).** Index avec 6 grandes vignettes
  animées, puis une page par thème. Liens partageables, référencement par thème,
  transitions de page possibles.
- B. Une seule page avec onglets et réorganisation animée. Plus rapide à parcourir,
  mais un seul lien et une page lourde.
- C. Mise en scène plein écran avec défilement horizontal. Spectaculaire sur
  ordinateur, lent et inconfortable sur téléphone.

## Thèmes et URL

Montagne et Faune sont regroupés en un seul thème à la demande de Lionel.

| Ordre | Thème | URL | Photos |
|---|---|---|---|
| 01 | Biathlon · Coupe du monde | `/portfolio/biathlon-coupe-du-monde` | 48 |
| 02 | Biathlon · Équipe de France | `/portfolio/biathlon-equipe-de-france` | 20 |
| 03 | Trail & Running | `/portfolio/trail-running` | 18 |
| 04 | Marques | `/portfolio/marques` | 42, en 4 séries |
| 05 | Événementiel | `/portfolio/evenementiel` | 7 |
| 06 | Montagne & Faune | `/portfolio/montagne-faune` | 22 |

La page Marques est découpée en séries, chacune précédée de son nom en petit texte
au-dessus du groupe de photos : Mynéral, Rossignol, Syncrom, Nordic Monster Test.

La répartition photo par photo est en annexe (numéros de la planche contact).

## Expérience

### Index `/portfolio`

- En-tête texte : « Portfolio », une phrase d'intro, comme aujourd'hui.
- Grille de 6 vignettes : 1 colonne sur téléphone, 2 sur tablette, 3 sur ordinateur
  (la première plus grande sur ordinateur pour donner du rythme).
- Chaque vignette : une image au format 4:5 qui fait défiler 4 photos du thème en
  fondu enchaîné avec un léger zoom lent. Le défilement ne tourne que lorsque la
  vignette est visible et les vignettes sont décalées dans le temps.
- Sous l'image : numéro (01), nom du thème, nombre de photos. Rien sur l'image.
- Au survol (ordinateur) : l'image grossit légèrement, les autres vignettes
  s'atténuent un peu.
- Les vignettes apparaissent en cascade à l'arrivée sur la page.

### Page de thème

- Image d'ouverture : la photo de couverture du thème, en grand (environ 70 % de la
  hauteur d'écran), sans texte dessus.
- Sous l'image : nom du thème en grand, avec une apparition « par masque » (le texte
  glisse vers le haut), nombre de photos, une phrase de description.
- Barre de thèmes collante sous la navigation : les 6 noms, défilable à
  l'horizontale sur téléphone, indicateur du thème actif qui glisse.
- Photos en maçonnerie sans recadrage : 2 colonnes sur téléphone, 3 sur tablette,
  4 sur grand écran. Les quelques photos horizontales gardent leur format.
- Chaque photo apparaît en douceur quand elle entre à l'écran (fondu, légère montée,
  léger flou qui se dissipe).
- Pendant le chargement, chaque emplacement prend la couleur dominante de sa photo.
- En bas : bloc « Thème suivant » avec un aperçu, pour continuer la visite sans
  remonter, puis l'appel à l'action existant (devis, contact).

### Transitions de page

- Index vers thème : la vignette cliquée s'agrandit et devient l'image d'ouverture
  de la page du thème (élément partagé), le reste fond.
- Thème vers thème via la barre : fondu croisé rapide.
- Navigateurs sans support des View Transitions : l'animation d'entrée de page
  actuelle sert de repli.

### Visionneuse

- Ouverture : la photo s'agrandit depuis sa place dans la grille jusqu'au plein écran.
  Fermeture : retour à sa place.
- Fond noir, photo entière (`object-contain`), rien sur la photo.
- Barre du haut, hors de la photo : fermer, et un petit compteur discret « 12 / 48 ».
- Glisser à gauche ou à droite : photo suivante ou précédente, la photo suit le doigt
  pendant le geste. Glisser vers le bas : la photo suit le doigt, le fond s'éclaircit,
  et la visionneuse se ferme au relâchement passé un seuil.
- Flèches à l'écran sur ordinateur, clavier (flèches, Échap).
- Préchargement des photos voisines.

### Accessibilité et confort

- `prefers-reduced-motion` : pas de diaporama, pas de zoom, transitions réduites à
  des fondus courts.
- Textes alternatifs descriptifs pour chaque photo (lus par les lecteurs d'écran,
  jamais affichés sur l'image).

## Référencement

- Métadonnées propres à chaque thème (titre, description, URL canonique, image OG).
- Données structurées `ImageGallery` par thème.
- Sitemap : `/portfolio` et les 6 pages de thème.
- `/portfolio#trail` et les autres anciennes ancres redirigent vers le thème le plus
  proche quand c'est possible (sinon vers l'index).

## Photos : traitement

- Copies web générées depuis le dossier du Bureau, sans modifier les originaux :
  orientation EXIF appliquée, profil couleur conservé, plus grand côté 2000 px,
  JPEG qualité ~82, progressif. Taille totale visée : moins de 80 Mo.
- Rangement : `public/portfolio/<theme>/<nn>.jpg`.
- Données générées : `src/data/portfolio.ts` (thèmes, séries, photos avec largeur,
  hauteur, couleur dominante, texte alternatif).
- Un fichier de correspondance (nom de fichier original vers thème et série) et un
  script rejouable sont versionnés dans le dépôt, pour ajouter des photos plus tard.
- Affichage via `next/image` (formats modernes, tailles adaptées, lazy loading),
  priorité sur les premières images.

## Accueil

- Les 3 photos des blocs services de l'accueil (`svc-media`) et le fond du bloc
  d'appel à l'action passent sur des photos de la nouvelle sélection.
- L'ancienne vue portfolio intégrée à `home.html` (tableau `PHOTOS`, devenue inutile
  depuis la page `/portfolio`) est supprimée, ainsi que les anciennes images `g00` à
  `g45` qui ne sont plus utilisées.

## Contraintes

- `public/home.html` est un fichier statique servi sur `/` (hors React).
- Les pages React utilisent `DarkChrome` (navigation identique partout).
- Textes en français, sans tiret long ni underscore.
- Lionel pousse lui-même sur `main` ; toujours récupérer `origin/main` avant de
  commencer, il committe aussi depuis un autre dossier.
- Next.js 16.1.6, React 19.2 : utiliser `<ViewTransition>` de React si l'option
  `experimental.viewTransition` est disponible, sinon `view-transition-name` en CSS
  avec `document.startViewTransition`.

## Choix laissés au constructeur

- Durées et courbes exactes des animations (cible : 300 à 700 ms, courbes douces).
- Choix précis des 4 photos de chaque diaporama de vignette et de l'ordre des photos
  dans chaque thème (photo forte en premier).
- Bibliothèque d'animation : aucune par défaut (CSS, Web Animations API, View
  Transitions) ; n'en ajouter une que si un effet l'exige vraiment.

## Annexe : répartition (numéros de la planche contact, ordre alphabétique des fichiers)

- **Biathlon · Coupe du monde (48)** : 050 à 061, 063 à 066, 068, 076, 080 à 086,
  088, 089, 092 à 094, 097 à 112, 114, 118.
- **Biathlon · Équipe de France (20)** : 009 à 024, 070 à 073.
- **Trail & Running (18)** : 000 à 004, 040 à 048, 144, 146, 147, 148.
- **Marques (42)** :
  - Mynéral : 025 à 039.
  - Rossignol : 113, 115, 116, 117, 119, 123, 128, 129, 130, 132 à 138.
  - Syncrom : 149 à 155.
  - Nordic Monster Test : 127, 131, 156, 157.
- **Événementiel (7)** : 067, 069, 074, 075, 077, 078, 079.
- **Montagne & Faune (22)** : 005, 006, 007, 008, 049, 062, 087, 090, 091, 095,
  096, 120, 121, 122, 124, 125, 126, 140, 141, 142, 143, 145.
- **Écartée** : 139 (lampadaire au bord du lac, hors thème, retirée à la demande de
  Lionel).

Total : 157 photos publiées.
