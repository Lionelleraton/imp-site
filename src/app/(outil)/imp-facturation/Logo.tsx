import { IMP_LOGO_PATH, IMP_LOGO_VIEWBOX } from "@/lib/imp-logo-path";

export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${IMP_LOGO_VIEWBOX.w} ${IMP_LOGO_VIEWBOX.h}`} role="img" aria-label="InMotion Performance">
      <path d={IMP_LOGO_PATH} fill="currentColor" />
    </svg>
  );
}
