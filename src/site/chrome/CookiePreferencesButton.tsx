"use client";

import { OPEN_PREFERENCES_EVENT } from "./CookieConsent";

export default function CookiePreferencesButton({
  className,
  label,
}: {
  className?: string;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT))}
      className={className}
    >
      {label}
    </button>
  );
}
