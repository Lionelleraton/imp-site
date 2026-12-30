"use client";

import { useState, type FormEvent } from "react";
import Logo from "./Logo";

const ERRORS: Record<number, string> = {
  401: "Mot de passe incorrect.",
  429: "Trop d'essais. Réessaie dans 15 minutes.",
  503: "L'outil n'est pas encore activé : ajoute FACTURATION_PASSWORD dans Vercel.",
};

export default function LoginForm({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(configured ? "" : ERRORS[503]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!password || pending) return;
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/facturation/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      setError(ERRORS[res.status] ?? "Connexion impossible. Réessaie.");
    } catch {
      setError("Connexion impossible. Vérifie ton réseau.");
    }
    setPending(false);
  }

  return (
    <main className="fx-login-shell">
      <form className="fx-login-card" onSubmit={submit}>
        <Logo className="fx-login-logo" />
        <p className="label">Devis et factures</p>
        {/* Aide les gestionnaires de mots de passe (trousseau iCloud) à retrouver le bon. */}
        <input className="fx-visually-hidden" type="text" name="username" autoComplete="username" value="InMotion Performance" readOnly tabIndex={-1} aria-hidden="true" />
        <label className="fx-field">
          <span className="fx-field-label">Mot de passe</span>
          <span className="fx-password-row">
            <input
              className="fx-input"
              type={show ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!configured}
              autoFocus
              required
            />
            <button type="button" className="fx-text-btn" onClick={() => setShow(!show)} aria-pressed={show}>
              {show ? "Masquer" : "Afficher"}
            </button>
          </span>
        </label>
        <p className="fx-error" role="alert" aria-live="polite">
          {error}
        </p>
        <button className="btn btn-ink btn-wide" type="submit" disabled={!configured || pending || !password}>
          {pending ? "Vérification…" : "Entrer"}
        </button>
      </form>
    </main>
  );
}
