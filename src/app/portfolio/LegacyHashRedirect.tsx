"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LEGACY_HASH_TO_THEME } from "@/data/portfolio-themes";

/** Redirige les anciens liens `/portfolio#trail` vers la page du thème. */
export default function LegacyHashRedirect() {
  const router = useRouter();
  useEffect(() => {
    const slug = LEGACY_HASH_TO_THEME[window.location.hash.slice(1)];
    if (slug) router.replace(`/portfolio/${slug}`);
  }, [router]);
  return null;
}
