import type { NextConfig } from "next";
import { STATIC_DIR, staticRewrites } from "./src/site/static-routes.ts";
import { VCARD_PATH } from "./src/site/vcard.ts";

// En-têtes de sécurité appliqués à toutes les réponses.
// HSTS force HTTPS côté navigateur (Vercel redirige déjà HTTP -> HTTPS).
const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  experimental: {
    // Deux mises en page racines (une par langue) : les adresses inconnues
    // utilisent src/app/global-not-found.tsx.
    globalNotFound: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Les fichiers générés ne s'affichent que sous leur adresse publique :
      // Google ne doit pas indexer /_site/... (les en-têtes suivent l'adresse demandée).
      { source: `${STATIC_DIR}/:path*`, headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      // Outil caché de devis et factures : jamais indexé, jamais mis en cache.
      ...["/imp-facturation", "/api/facturation/:path*"].map((source) => ({
        source,
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      })),
      // Fiches contact : servies en vCard, le téléphone propose d'enregistrer
      // le contact. « inline » et non « attachment » : sinon l'iPhone range le
      // fichier dans Téléchargements au lieu d'ouvrir la fiche.
      ...Object.values(VCARD_PATH).map((source) => ({
        source,
        headers: [
          { key: "Content-Type", value: "text/vcard; charset=utf-8" },
          { key: "Content-Disposition", value: 'inline; filename="Lionel-Jouannaud.vcf"' },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      })),
    ];
  },
  // Site recentré 100 % photo : les anciennes pages renvoient vers l'accueil.
  // Redirections permanentes (308) : Google transfère leur ancienneté.
  async redirects() {
    const toHome = [
      "/services",
      "/services/web",
      "/services/ios",
      "/services/3d",
      "/solutions",
      "/skitrack",
      "/choose-skis",
    ];
    return [
      ...toHome.map((source) => ({
        source,
        destination: "/",
        permanent: true,
      })),
      // L'ancienne page /contact est remplacée par la section contact de la home.
      { source: "/contact", destination: "/#contact", permanent: true },
      // L'ancienne page service photo est remplacée par la page Marques & agences.
      { source: "/services/photo", destination: "/marques-et-agences", permanent: true },
      // Espace client retiré pour le moment : retour à l'accueil de la langue.
      { source: "/services/photo/galerie", destination: "/", permanent: true },
      { source: "/services/photo/galerie/:path*", destination: "/", permanent: true },
      { source: "/en/client-area", destination: "/en", permanent: true },
      { source: "/en/client-area/:path*", destination: "/en", permanent: true },
    ];
  },
  // Pages publiques générées en HTML statique par scripts/site/build.mjs
  // (public/_site/...). beforeFiles passe avant l'App Router.
  async rewrites() {
    return { beforeFiles: staticRewrites() };
  },
};

export default nextConfig;
