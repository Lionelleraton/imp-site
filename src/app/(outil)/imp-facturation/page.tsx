import { headers } from "next/headers";
import { configuredPassword } from "@/lib/facturation/auth";
import { facturation } from "@/lib/facturation/server";
import EditorLoader from "./EditorLoader";
import LoginForm from "./LoginForm";

// Lue à chaque visite : la session se vérifie côté serveur.
export const dynamic = "force-dynamic";

export default async function FacturationPage() {
  const cookie = (await headers()).get("cookie");
  if (!facturation.isAuthenticated(cookie)) {
    return <LoginForm configured={configuredPassword() !== null} />;
  }
  return <EditorLoader />;
}
