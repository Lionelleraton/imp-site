import type { Metadata, Viewport } from "next";

// Mise en page de l'outil caché de devis et factures : sans en-tête du site,
// sans bandeau cookies ni mesure d'audience, jamais indexée.
export const metadata: Metadata = {
  title: "Devis et factures · InMotion Performance",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = { themeColor: "#F2F0EB" };

export default function OutilLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      {/* Polices, couleurs et boutons du site, puis le style de l'outil (dossier public). */}
      <head>
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/site.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/facturation.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
