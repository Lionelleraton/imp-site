import { facturation } from "@/lib/facturation/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Historique des devis et factures (refusé sans session).
export function GET(req: Request) {
  return facturation.documents(req);
}

export function POST(req: Request) {
  return facturation.documents(req);
}

export function PATCH(req: Request) {
  return facturation.documents(req);
}

export function DELETE(req: Request) {
  return facturation.documents(req);
}
