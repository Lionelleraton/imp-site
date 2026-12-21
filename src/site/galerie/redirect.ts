import type { Lang } from "../../i18n/config.ts";
import { pathFor } from "../../i18n/routes.ts";

/** Page de la galerie ouverte après un code valide, dans la langue du visiteur. */
export function galleryRedirectPath(code: string, lang: Lang): string {
  return pathFor("clientGallery", lang, { code });
}
