import type { Metadata } from "next";
import "../globals.css";
import CookieConsent from "@/site/chrome/CookieConsent";
import { SITE_URL } from "@/app/site-url";
import { siteJsonLd } from "@/site/seo";

const siteName = "InMotion Performance";
const siteTitle =
  "Photographe outdoor, sportif & événementiel · Chamonix, Mont-Blanc, Annecy";
const siteDescription =
  "Lionel Jouannaud, photographe outdoor, sportif et événementiel à Chamonix, dans le Pays du Mont-Blanc et à Annecy : courses, trail, ski, biathlon, soirées de marque et shootings produits. Galeries privées et devis en ligne.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: siteTitle,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: "Lionel Jouannaud" }],
  creator: "Lionel Jouannaud",
  category: "Photography",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/hero-social.jpg",
        width: 1200,
        height: 630,
        alt: "Photographe outdoor et sportif à Chamonix, Mont-Blanc et Annecy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/hero-social.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png" }],
  },
};

export default function FrenchRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-surface text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd("fr")) }}
        />
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
