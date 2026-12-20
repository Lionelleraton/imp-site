"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Redirige les anciens liens `/portfolio#trail` vers la page du thème. */
export default function LegacyHashRedirect({ map }: { map: Record<string, string> }) {
  const router = useRouter();
  useEffect(() => {
    const slug = map[window.location.hash.slice(1)];
    if (slug) router.replace(`/portfolio/${slug}`);
  }, [router, map]);
  return null;
}
