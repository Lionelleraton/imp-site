import type { NextConfig } from "next";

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
  // Transitions animées entre l'index du portfolio et les pages de thème
  // (composant <ViewTransition> de React).
  experimental: {
    viewTransition: true,
    // Deux mises en page racines (une par langue) : les adresses inconnues
    // utilisent src/app/global-not-found.tsx.
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
    ];
  },
  // Accueil statique généré par scripts/home/build.mjs : public/home.html sur "/"
  // (français) et public/en/home.html sur "/en" (anglais). beforeFiles passe
  // avant l'App Router.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/home.html" },
        { source: "/en", destination: "/en/home.html" },
      ],
    };
  },
};

export default nextConfig;
