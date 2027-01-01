# Historique et suivi des devis et factures (outil caché /imp-facturation)

## Pourquoi

Lionel fait maintenant ses devis et factures sur le site. Il veut retrouver ce
qu'il a fait, savoir ce qui est accepté, payé ou en attente, et ne plus gérer
les numéros à la main. C'est ce que prévoyait sa spec d'app IMP
(`~/Desktop/InMotion/Facturation_App_Spec.md`) : statuts, numérotation
automatique par type, statistiques du mois (facturé, payé, à encaisser),
filtres par type, statut et date.

## Objectifs

- Chaque document exporté (ou enregistré) est gardé, synchronisé entre le
  téléphone et l'ordinateur.
- Numéros qui se suivent par type à partir de l'historique (après le devis
  1202 et la facture 2620 de l'app IMP), jamais deux fois le même.
- Un onglet « Suivi » : chiffres par mois ou par année, liste filtrable,
  statuts, actions.

## Non-objectifs

- Pas de fichier clients ni de catalogue séparés (les lignes toutes prêtes
  suffisent).
- Pas d'envoi d'e-mail depuis l'outil.
- Pas de relance automatique.

## Anti-objectifs

- Aucune donnée de facturation accessible sans le mot de passe, ni stockée en
  public.
- Ne jamais écrire dans l'ancien stockage public des galeries.
- Ne pas perdre un document si le téléphone et l'ordinateur enregistrent en
  même temps.

## Approches envisagées

1. **Stockage privé Vercel Blob dédié (retenue, validée par Lionel).** Un
   seul fichier JSON privé `facturation/documents.json`, lu et écrit par le
   serveur après vérification de la session. Gratuit sur l'offre Hobby,
   aucun nouveau compte. Écritures conditionnelles (ETag, `ifMatch`) pour ne
   rien perdre en cas d'écritures simultanées.
2. Historique sur l'appareil seulement (localStorage) : pas de synchro entre
   téléphone et ordinateur, perdu si Safari est vidé. Écartée.
3. Base de données externe (Supabase, Neon) : un compte de plus pour quelques
   Ko de données. Écartée.

## Décisions

- Stockage : store Vercel Blob privé `imp-facturation` (`store_oy2Ewf4iF25Vh7Vr`,
  région cdg1), créé le 1er janvier 2027. Accès par le jeton OIDC du
  déploiement, passé explicitement avec l'identifiant du store, pour que le SDK
  ne retombe jamais sur `BLOB_READ_WRITE_TOKEN` (ancien store public). Si un
  jeton `FACTURATION_BLOB_READ_WRITE_TOKEN` existe, il est utilisé à la place.
  En développement local sans accès : stockage en mémoire.
- Sans accès au stockage, le générateur reste utilisable ; le suivi affiche
  « pas encore activé ».
- Statuts (spec IMP : draft, sent, pending, paid) :
  - devis : brouillon, envoyé, accepté, refusé ;
  - facture : brouillon, à payer, payée (avec la date de paiement) ;
  - « en retard » est calculé : facture à payer dont l'échéance est passée.
    Une date d'échéance écrite (jj/mm/aaaa) compte telle quelle ; « À
    réception » laisse 30 jours (délai légal par défaut, art. L441-10) ;
    « 30 jours » compte 30 jours après la date.
- « Télécharger le PDF » enregistre et passe un brouillon en « envoyé ».
  « Enregistrer » garde sans PDF (brouillon pour un nouveau document).
- Transformer un devis en facture garde le lien (devis marqué accepté et
  facturé).
- Suppression : devis et brouillons seulement. Une facture envoyée ne se
  supprime pas (il faut un avoir) ; on peut la repasser en brouillon si elle
  n'est jamais partie.
- Chiffres : « Facturé » (factures non brouillon datées dans la période),
  « Encaissé » (payées dans la période, c'est le chiffre déclaré à l'Urssaf),
  « À encaisser » et « Devis en attente » (en ce moment, toutes périodes).
- Sauvegarde : téléchargement de tout l'historique en JSON (factures à garder
  10 ans).

## Laissé au constructeur

Mise en page du suivi dans la DA de l'outil, textes des boutons, ordre de la
liste (date puis numéro, du plus récent au plus ancien).
