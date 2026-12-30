import { facturation } from "@/lib/facturation/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Connexion à l'outil caché de devis et factures.
export function POST(req: Request) {
  return facturation.login(req);
}

// Déconnexion.
export function DELETE() {
  return facturation.logout();
}
