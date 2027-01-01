# Historique et suivi des devis et factures : plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** garder chaque devis et facture dans un stockage privé et ajouter un onglet « Suivi » (chiffres, statuts, actions) à /imp-facturation.

**Architecture:** un modèle pur `history.ts` (statuts, numéros, chiffres, filtres), un accès stockage `store.ts` (Vercel Blob privé ou mémoire, écritures conditionnelles), des routes `documents` dans `handlers.ts`, puis l'écran (onglets Créer et Suivi).

**Tech Stack:** Next.js 16 App Router, React 19, @vercel/blob 3, node:test (type stripping).

**Spec:** `docs/superpowers/specs/2027-01-01-facturation-suivi-design.md`

## Global Constraints

- Textes en français, sans tiret long « — » ni underscore dans ce qui s'affiche.
- Tout passe par la session signée : 401 sans session, `cache-control: no-store`.
- Le SDK Blob reçoit toujours ses identifiants explicitement (`token`, ou `oidcToken` + `storeId`) ; jamais d'appel sans eux.
- Fichier : `facturation/documents.json`, `access: "private"`.
- Tests : `node --test tests/**/*.test.ts`, imports relatifs en `.ts`, pas de propriétés de paramètres dans les classes.

## Review Focus

1. Deux écritures simultanées (téléphone et ordinateur) : aucune ne doit écraser l'autre (ETag, nouvel essai).
2. Stockage non relié ou OIDC absent : le suivi dit « pas encore activé », le générateur marche toujours, rien n'est écrit ailleurs.
3. Numéro déjà pris par un autre document du même type : refus clair, pas d'écrasement.
4. Facture envoyée ou payée : suppression refusée côté serveur, pas seulement masquée à l'écran.
5. Brouillon local d'avant l'historique (sans `docId`) : il se recharge sans erreur.

---

### Task 1: Modèle de l'historique

**Files:** Create `src/lib/facturation/history.ts`, `tests/facturation-history.test.ts`

**Produces:**
- `type DocStatus = "draft" | "sent" | "accepted" | "refused" | "paid"`
- `type StoredDoc = { id: string; doc: FactDoc; status: DocStatus; createdAt: string; updatedAt: string; paidAt?: string; quoteId?: string; invoiceId?: string }`
- `STATUSES: Record<DocType, DocStatus[]>`, `statusLabel(type, status): string`
- `dueDate(doc): string | null`, `isOverdue(s, today): boolean`
- `lastNumbers(docs): LastNumbers`, `numberTaken(docs, type, number, exceptId?)`
- `saveDoc(docs, input: { id?; doc; markSent?; quoteId? }, newId, now): { docs; saved } | { error }`
- `setStatus(docs, id, status, paidAt?, now)`, `canDelete(s)`, `deleteDoc(docs, id)`
- `summarize(docs, period: { year: number; month?: number }, today)`, `filterDocs(docs, filter)`, `parseStoredDocs(raw): StoredDoc[]`

Tests (RED first): statuts par type ; échéance « À réception » = date + 30 j, « 30 jours », date écrite ; retard ; derniers numéros par type ; numéro déjà pris refusé ; brouillon exporté passe à envoyé ; facture depuis devis lie les deux et accepte le devis ; statut non permis refusé ; payée exige une date ; suppression refusée pour une facture envoyée ; chiffres d'une période ; filtre type, texte, période ; lecture d'un JSON abîmé.

### Task 2: Stockage

**Files:** Create `src/lib/facturation/store.ts`, `tests/facturation-store.test.ts`

**Produces:** `type DocStore = { read(): Promise<{ docs: StoredDoc[]; etag: string | null }>; write(docs, etag): Promise<void> }`, `class StoreConflict extends Error`, `memoryStore()`, `blobStore(auth)`, `storeFromEnv(env, getOidc)`, `mutate(store, fn, tries = 3)`.

Tests : mémoire lit et écrit ; écriture avec un ETag périmé lève `StoreConflict` ; `mutate` réessaie après un conflit et garde les deux changements ; `storeFromEnv` choisit le jeton, sinon OIDC + store, sinon mémoire hors production, sinon null.

### Task 3: Routes documents

**Files:** Modify `src/lib/facturation/handlers.ts`, `src/lib/facturation/server.ts`; Create `src/app/api/facturation/documents/route.ts`; Test `tests/facturation-documents.test.ts`; Modify `tests/next-config.test.ts` (no-store et noindex sur la route).

GET liste + `lastNumbers` ; POST enregistre ; PATCH statut ; DELETE. 401 sans session, 503 sans stockage, 409 numéro pris ou suppression interdite, 400 document invalide.

### Task 4: Écran

**Files:** Modify `src/lib/facturation/form.ts` (`docId`, `quoteId`, `fromStored`, `duplicateOf`), `Editor.tsx`; Create `Suivi.tsx`; Modify `public/facturation.css`; Test `tests/facturation-form.test.ts`.

Onglets Créer et Suivi (ancre `#suivi`), Enregistrer et Télécharger le PDF, numéros depuis l'historique, suivi avec chiffres, filtres, liste, actions, sauvegarde JSON.

### Task 5: Vérification et livraison

Suite complète, lint, build, essai dans le navigateur (ordinateur et téléphone 375 px) avec le stockage mémoire, commit, instructions à Lionel (relier le store dans Vercel, pousser).
