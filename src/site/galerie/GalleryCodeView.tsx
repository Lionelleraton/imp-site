import Link from "next/link";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import GalleryViewClient from "./GalleryViewClient";
import { PHOTO_GALLERIES } from "@/data/photo-galleries";
import {
  buildPrefixCandidates,
  normalizeGalleryCode,
  normalizeGalleryCodeLoose,
  slugifyPrefix,
} from "@/lib/gallery-code";
import { getGallerySessionCookieName, verifyGallerySessionToken } from "@/lib/security-tokens";
import { isDriveConfigured } from "@/lib/drive";
import { isDropboxConfigured } from "@/lib/dropbox";
import type { Lang } from "@/i18n/config";
import { pathFor } from "@/i18n/routes";
import { gallery as galleryDict } from "@/i18n/dict/gallery";

function withCodeInManifestUrl(url: string, code: string): string {
  try {
    const parsed = new URL(url, "https://inmotionperformance.com");
    parsed.searchParams.set("code", code);
    parsed.searchParams.set("includeMeta", "1");
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    const prefixes = buildPrefixCandidates(code);
    return `/api/blob/list?prefixes=${encodeURIComponent(prefixes.join(","))}&code=${encodeURIComponent(code)}&includeMeta=1`;
  }
}

const primary =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-deep px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:-translate-y-0.5";
const outline =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-deep/20 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-deep transition hover:bg-deep/5";

function Card({
  eyebrow,
  title,
  body,
  wide,
  children,
  actions,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  wide?: boolean;
  children?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <main className="pb-24">
      <section
        className={`mx-auto w-full ${wide ? "max-w-[1400px]" : "max-w-[1200px]"} px-4 pt-10 sm:px-6 sm:pt-12 xl:px-10`}
      >
        <div className="rounded-3xl border border-line bg-white/85 p-5 shadow-[0_18px_50px_rgba(35,48,54,0.1)] sm:p-8">
          <p className="text-[10px] uppercase tracking-[0.25em] text-ink/60">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
          {body ? <p className="mt-4 text-sm text-ink/70 sm:text-base">{body}</p> : null}
          {children ? <div className="mt-6">{children}</div> : null}
          <div className="mt-6 flex flex-wrap gap-3">{actions}</div>
        </div>
      </section>
    </main>
  );
}

export default async function GalleryCodeView({ lang, code }: { lang: Lang; code: string }) {
  const t = galleryDict[lang];
  const accessHref = pathFor("clientArea", lang);
  const contactHref = `${pathFor("home", lang)}#contact`;
  const rawCode = decodeURIComponent(code ?? "");
  const normalizedCode = normalizeGalleryCode(rawCode);

  const cookieStore = await cookies();
  const session = verifyGallerySessionToken(cookieStore.get(getGallerySessionCookieName())?.value);

  const galleryActions = (
    <>
      <Link href={accessHref} className={outline}>
        {t.page.otherCode}
      </Link>
      <Link href={contactHref} className={primary}>
        {t.page.help}
      </Link>
    </>
  );

  if (!session || !normalizedCode || session.code !== normalizedCode) {
    return (
      <Card
        eyebrow={t.page.unauthorized.eyebrow}
        title={t.page.unauthorized.title}
        body={t.page.unauthorized.body}
        actions={
          <>
            <Link href={accessHref} className={primary}>
              {t.page.unauthorized.cta}
            </Link>
            <Link href={contactHref} className={outline}>
              {t.page.help}
            </Link>
          </>
        }
      />
    );
  }

  const declared = PHOTO_GALLERIES.find(
    (item) => normalizeGalleryCodeLoose(item.code) === normalizeGalleryCodeLoose(normalizedCode),
  );
  const title = t.page.title.replace("{code}", normalizedCode);

  if (declared) {
    const manifestUrl = declared.manifest
      ? withCodeInManifestUrl(declared.manifest, normalizedCode)
      : declared.folder
        ? `/${declared.folder}/manifest.json`
        : undefined;
    return (
      <Card wide eyebrow={t.page.eyebrow} title={declared.title} body={declared.description} actions={galleryActions}>
        <GalleryViewClient
          t={t.viewer}
          accessHref={accessHref}
          manifestUrl={manifestUrl}
          initialImages={declared.images ?? []}
          downloadAllUrl={declared.downloadZip}
        />
      </Card>
    );
  }

  // Galerie non déclarée en dur : si Dropbox (ou Drive) est configuré, on lit
  // le dossier distant nommé comme le code (aucune config à ajouter par client).
  if (isDropboxConfigured() || isDriveConfigured()) {
    const listEndpoint = isDropboxConfigured() ? "/api/gallery/dropbox/list" : "/api/gallery/drive/list";
    return (
      <Card wide eyebrow={t.page.eyebrow} title={title} body={t.page.ready} actions={galleryActions}>
        <GalleryViewClient
          t={t.viewer}
          accessHref={accessHref}
          manifestUrl={withCodeInManifestUrl(listEndpoint, normalizedCode)}
          unoptimized
        />
      </Card>
    );
  }

  if (slugifyPrefix(rawCode).length === 0) {
    return (
      <Card
        eyebrow={t.page.invalid.eyebrow}
        title={t.page.invalid.title}
        body={t.page.invalid.body}
        actions={
          <>
            <Link href={accessHref} className={primary}>
              {t.page.invalid.cta}
            </Link>
            <Link href={contactHref} className={outline}>
              {t.page.help}
            </Link>
          </>
        }
      />
    );
  }

  const prefixes = buildPrefixCandidates(normalizedCode);
  const manifestUrl = `/api/blob/list?prefixes=${encodeURIComponent(prefixes.join(","))}&code=${encodeURIComponent(normalizedCode)}&includeMeta=1`;
  return (
    <Card wide eyebrow={t.page.eyebrow} title={title} body={t.page.direct} actions={galleryActions}>
      <GalleryViewClient t={t.viewer} accessHref={accessHref} manifestUrl={manifestUrl} />
    </Card>
  );
}
