import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-url.ts";

// Espaces privés : jamais indexés, ni par les moteurs ni par les IA.
const PRIVATE = ["/galleries/", "/services/photo/galerie/", "/en/client-area/", "/api/"];

// Robots des moteurs de recherche et des assistants IA (ChatGPT, Perplexity,
// Claude, Gemini, Bing / Copilot), nommés explicitement pour qu'aucun réglage
// par défaut ne les bloque.
const SEARCH_AND_AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: SEARCH_AND_AI_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
