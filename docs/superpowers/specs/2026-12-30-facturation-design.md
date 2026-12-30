# Outil devis et factures (page cachée) : design

Demande de Lionel (2026-12-30) : une page cachée sur le site, protégée par mot de passe, pour faire ses devis et ses factures et les exporter en PDF dans la mise en page de l'app IMP Facturation, avec le nom InMotion Performance. Droits d'utilisation inclus, lignes présélectionnées (reprises de son brief : journée photo + vidéo, film monté, clips, témoignages, drone, droits publicitaires +30 %) et lignes libres.

## Décisions de Lionel

- Générateur seul : rien n'est gardé sur le serveur. Un historique viendra peut-être plus tard.
- Protection : page de connexion à l'image du site, vérifiée par le serveur (et non la fenêtre du navigateur, ni un mot de passe vérifié dans la page, ni la protection payante de Vercel).
- « Fais tout » : construire, vérifier, puis lui donner la commande pour mettre en ligne.

## Approches considérées

1. Page de connexion vérifiée par le serveur, cookie de session signé (choisie).
2. Authentification de base du navigateur : fenêtre grise, pas de déconnexion, redemandée souvent sur iPhone.
3. Mot de passe vérifié dans le navigateur : contournable, IBAN lisible dans le code. Écartée.
4. Protection par mot de passe de Vercel : payante. Écartée.

## Ce qui est construit

- Adresse : `/imp-facturation`, liée nulle part, absente du plan du site, `noindex` (en-tête et balise). Elle n'est pas citée dans robots.txt, pour ne pas la révéler.
- Mot de passe : variable `FACTURATION_PASSWORD`, saisie par Lionel dans Vercel. En dessous de 12 caractères, l'outil refuse toute connexion (« outil non configuré »).
- Session : cookie `HttpOnly`, `Secure`, `SameSite=Strict`, 30 jours, signé par HMAC avec une clé dérivée du mot de passe (changer le mot de passe déconnecte tout le monde). Comparaison en temps constant, pause sur un mauvais mot de passe, 10 échecs par 15 min et par adresse IP avant un refus temporaire.
- PDF fabriqué par le serveur (`/api/facturation/pdf`, refusé sans session) : l'IBAN ne sort jamais sans mot de passe.
- Mise en page reprise du PDF du simulateur (même fond crème, liseré, logo, colonnes, règlement, termes), généralisée : devis ou facture, plusieurs pages si besoin, objet, adresse du client, quantités, ligne à 0 € affichée « Inclus », bloc « Droits d'utilisation ».
- Mentions légales : SIREN et « EI » dans l'émetteur ; sur les factures, adresse du client obligatoire, pénalités de retard, indemnité de 40 €, pas d'escompte.
- Langue du document : français ou anglais (clients étrangers).
- Saisie (mobile d'abord) : document, client, prestations (lignes toutes prêtes + lignes libres, ordre modifiable), droits d'utilisation (supports, durée, zone, exclusivité, crédit photo, précisions), conditions (texte par défaut modifiable). Total visible en permanence, bouton de téléchargement.
- Confort : brouillon gardé sur l'appareil, numéro suivant proposé à partir du dernier exporté sur l'appareil, « Transformer en facture » qui garde les lignes.

## Laissé au constructeur

Noms de fichiers internes, découpage des composants, détails de style dans la DA du site (papier, encre, orange, Archivo).

## Tâches

1. Extraire les outils communs du PDF (`src/lib/pdf-common.ts`) sans changer le PDF du simulateur.
2. Modèle du document : validation, totaux, numéro suivant, nom du fichier, textes des droits et des conditions, lignes toutes prêtes.
3. PDF du document (pagination comprise).
4. Session : jeton signé, mot de passe, limite d'essais ; gestionnaires des routes (connexion, déconnexion, PDF).
5. Page cachée : mise en page racine, écran de connexion, écran de saisie, en-têtes `noindex` et `no-store`.
6. Vérification dans le navigateur (ordinateur et téléphone), suite de tests, build.
