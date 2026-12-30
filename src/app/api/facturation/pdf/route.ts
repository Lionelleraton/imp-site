import { facturation } from "@/lib/facturation/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// PDF d'un devis ou d'une facture (refusé sans session).
export function POST(req: Request) {
  return facturation.pdf(req);
}
