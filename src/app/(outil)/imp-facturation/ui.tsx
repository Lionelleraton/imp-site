// Petits éléments d'interface partagés par l'écran de saisie et le suivi.
import type { ReactNode } from "react";

export function Section({ num, title, children }: { num: string; title: string; children: ReactNode }) {
  return (
    <section className="fx-section" aria-labelledby={`section-${num}`}>
      <h2 id={`section-${num}`} className="fx-section-title">
        <span className="fx-section-num">{num}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Field({ label, hint, wide, srOnly, children }: { label: string; hint?: string; wide?: boolean; srOnly?: boolean; children: ReactNode }) {
  return (
    <label className={`fx-field ${wide ? "fx-wide" : ""}`}>
      <span className={srOnly ? "fx-visually-hidden" : "fx-field-label"}>{label}</span>
      {children}
      {hint && <span className="fx-hint">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  hideLabel,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  hideLabel?: boolean;
}) {
  return (
    <div className="fx-seg-wrap">
      <span className={hideLabel ? "fx-visually-hidden" : "fx-field-label"}>{label}</span>
      <div className="fx-seg" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} type="button" className={`fx-seg-btn ${o.id === value ? "fx-seg-on" : ""}`} aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" className="fx-icon-btn" onClick={onClick} disabled={disabled} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
