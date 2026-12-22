// Envoie toutes les pages du plan du site à IndexNow (Bing, Yandex, Seznam, Naver).
// À lancer après une mise en ligne : npm run indexnow
// Vérifie d'abord que la clé est bien en ligne, sinon Bing refuse l'envoi.

import { INDEXNOW_ENDPOINT, INDEXNOW_KEY, indexNowPayload } from "../../src/site/indexnow.ts";

const payload = indexNowPayload();
const live = await fetch(payload.keyLocation).then((r) => (r.ok ? r.text() : "")).catch(() => "");
if (live.trim() !== INDEXNOW_KEY) {
  console.error(`La clé n'est pas encore en ligne (${payload.keyLocation}). Mets le site en ligne puis relance.`);
  process.exit(1);
}
const res = await fetch(INDEXNOW_ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});
const ok = res.status === 200 || res.status === 202;
console.log(`${ok ? "Envoyé" : "Refusé"} : ${payload.urlList.length} pages, réponse ${res.status} ${res.statusText}`);
if (!ok) {
  console.error(await res.text());
  process.exit(1);
}
