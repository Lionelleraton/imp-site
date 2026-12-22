// IndexNow : prévient Bing (et Yandex, Seznam, Naver) que des pages du site ont changé.
// ChatGPT cherche surtout dans l'index de Bing. La clé est publique par conception :
// le fichier public/<clé>.txt prouve seulement que le site nous appartient.

import { SITE_URL } from "../app/site-url.ts";
import { buildSitemap } from "./sitemap-entries.ts";

export const INDEXNOW_KEY = "38f64ef190a68b91b313e7685f9cd944";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export function indexNowPayload(): { host: string; key: string; keyLocation: string; urlList: string[] } {
  return {
    host: new URL(SITE_URL).host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: buildSitemap().map((e) => e.url),
  };
}
