"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { formatEuro } from "@/lib/euro";
import {
  MAX_LINES,
  MAX_TERMS_CHARS,
  RIGHTS_DURATIONS,
  RIGHTS_SUPPORT_GROUPS,
  RIGHTS_SUPPORTS,
  RIGHTS_ZONES,
  defaultTerms,
  docTotal,
  lineTotal,
  pdfFileName,
  rightsParagraphs,
  validateDoc,
  type DocType,
  type FactClient,
  type FactRights,
  type RightsDuration,
  type RightsSupport,
  type RightsZone,
} from "@/lib/facturation/document";
import { PRESETS, PRESET_GROUPS, type Preset, type PresetGroup } from "@/lib/facturation/presets";
import {
  formToDoc,
  freshForm,
  toInvoice,
  withLang,
  withPreset,
  withType,
  type FormState,
  type LastNumbers,
  type LineState,
} from "@/lib/facturation/form";
import Logo from "./Logo";

// ── Mémoire de l'appareil : brouillon en cours et derniers numéros exportés ──
const DRAFT_KEY = "imp-facturation:brouillon";
const lastKey = (t: DocType) => `imp-facturation:dernier-numero:${t}`;

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function readLast(): LastNumbers {
  return { devis: localStorage.getItem(lastKey("devis")), facture: localStorage.getItem(lastKey("facture")) };
}

function loadDraft(): FormState | null {
  try {
    const f = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as FormState | null;
    if (!f || !Array.isArray(f.lines) || !f.client || !f.rights || !Array.isArray(f.terms)) return null;
    return f;
  } catch {
    return null;
  }
}

let seq = 0;
const newId = () => `l${Date.now().toString(36)}${(seq++).toString(36)}`;

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

type Status = { kind: "idle" | "busy" | "error" | "done"; message?: string };

const LANGS: { id: Lang; label: string }[] = [
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
];
const TYPES: { id: DocType; label: string }[] = [
  { id: "devis", label: "Devis" },
  { id: "facture", label: "Facture" },
];

export default function Editor() {
  const [last, setLast] = useState<LastNumbers>(readLast);
  const [form, setForm] = useState<FormState>(() => loadDraft() ?? freshForm("devis", "fr", today(), readLast()));
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [focusId, setFocusId] = useState<string | null>(null);

  // Brouillon gardé à chaque modification : rien n'est perdu si la page se ferme.
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  }, [form]);

  const doc = useMemo(() => formToDoc(form), [form]);
  const countable = doc.lines.filter((l) => Number.isFinite(l.qty) && Number.isFinite(l.unitPrice));
  const total = docTotal({ lines: countable });
  const euro = (n: number) => formatEuro(n, "fr");
  const termsLength = form.terms.join("").length;

  const update = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));
  const setClient = (key: keyof FactClient, value: string) => setForm((f) => ({ ...f, client: { ...f.client, [key]: value } }));
  const setRights = (patch: Partial<FactRights>) => setForm((f) => ({ ...f, rights: { ...f.rights, ...patch } }));
  const setLine = (id: string, patch: Partial<LineState>) =>
    setForm((f) => ({ ...f, lines: f.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
  const removeLine = (id: string) => setForm((f) => ({ ...f, lines: f.lines.filter((l) => l.id !== id) }));
  const moveLine = (id: string, dir: -1 | 1) =>
    setForm((f) => {
      const i = f.lines.findIndex((l) => l.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= f.lines.length) return f;
      const lines = [...f.lines];
      [lines[i], lines[j]] = [lines[j], lines[i]];
      return { ...f, lines };
    });

  function addPreset(p: Preset) {
    if (form.lines.length >= MAX_LINES) return;
    const id = newId();
    setForm((f) => withPreset(f, p, id));
  }

  function addFreeLine() {
    if (form.lines.length >= MAX_LINES) return;
    const id = newId();
    setForm((f) => ({ ...f, lines: [...f.lines, { id, description: "", detail: "", qty: "1", unitPrice: "" }] }));
    setFocusId(id);
  }

  function newDocument() {
    if (!window.confirm("Commencer un nouveau document ? Le brouillon en cours sera effacé.")) return;
    setForm(freshForm(form.type, form.lang, today(), readLast()));
    setStatus({ kind: "idle" });
  }

  function makeInvoice() {
    setForm((f) => toInvoice(f, readLast(), today()));
    setStatus({ kind: "done", message: "Devis transformé en facture : vérifie le numéro et l'adresse du client." });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function logout() {
    await fetch("/api/facturation/session", { method: "DELETE" }).catch(() => {});
    window.location.reload();
  }

  async function exportPdf() {
    const check = validateDoc(doc);
    if (!check.ok) {
      setStatus({ kind: "error", message: check.error });
      return;
    }
    setStatus({ kind: "busy" });
    try {
      const res = await fetch("/api/facturation/pdf", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(check.doc),
      });
      if (res.status === 401) {
        setStatus({ kind: "error", message: "Ta session a expiré. Recharge la page pour te reconnecter : ton document reste enregistré sur cet appareil." });
        return;
      }
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus({ kind: "error", message: body.error ?? "Le PDF n'a pas pu être créé. Réessaie." });
        return;
      }
      const name = pdfFileName(check.doc);
      download(await res.blob(), name);
      localStorage.setItem(lastKey(check.doc.type), check.doc.number);
      setLast(readLast());
      setStatus({ kind: "done", message: `PDF prêt : ${name}` });
    } catch {
      setStatus({ kind: "error", message: "Connexion impossible. Vérifie ton réseau et réessaie." });
    }
  }

  const groups = Object.keys(PRESET_GROUPS) as PresetGroup[];
  const rightsText = rightsParagraphs(form.rights, form.lang);
  const allSupports = form.rights.supports.length === Object.keys(RIGHTS_SUPPORTS).length;

  return (
    <div className="fx-shell">
      <header className="fx-top">
        <div className="fx-top-inner">
          <Logo className="fx-top-logo" />
          <span className="fx-top-title">Devis et factures</span>
          <button type="button" className="fx-text-btn" onClick={logout}>
            Se déconnecter
          </button>
        </div>
      </header>

      <main className="fx-main">
        <Section num="01" title="Document">
          <div className="fx-seg-row">
            <Segmented label="Type de document" options={TYPES} value={form.type} onChange={(t) => setForm((f) => withType(f, t, last))} />
            <Segmented label="Langue du document" options={LANGS} value={form.lang} onChange={(l) => setForm((f) => withLang(f, l))} />
          </div>
          <div className="fx-grid">
            <Field label="Numéro" hint="Le numéro suivant est proposé tout seul">
              <input className="fx-input" value={form.number} onChange={(e) => update({ number: e.target.value })} />
            </Field>
            <Field label="Date">
              <input className="fx-input" type="date" value={form.date} onChange={(e) => update({ date: e.target.value })} />
            </Field>
            <Field label="Échéance">
              <input className="fx-input" value={form.due} onChange={(e) => update({ due: e.target.value })} />
            </Field>
            <Field label="Objet" hint="Facultatif">
              <input className="fx-input" value={form.subject} placeholder="Ex. Séjour trail, 6 jours" onChange={(e) => update({ subject: e.target.value })} />
            </Field>
          </div>
          {form.type === "devis" && (
            <div className="fx-inline-action">
              <button type="button" className="btn btn-line btn-sm" onClick={makeInvoice}>
                Transformer en facture
              </button>
              <span className="fx-hint">Garde le client et les lignes, avec un numéro de facture.</span>
            </div>
          )}
        </Section>

        <Section num="02" title="Client">
          <div className="fx-grid">
            <Field label="Nom ou société">
              <input className="fx-input" value={form.client.name} autoComplete="organization" onChange={(e) => setClient("name", e.target.value)} />
            </Field>
            <Field label="Contact" hint="Facultatif">
              <input className="fx-input" value={form.client.contact} autoComplete="name" onChange={(e) => setClient("contact", e.target.value)} />
            </Field>
            <Field label="Adresse" hint={form.type === "facture" ? "Obligatoire sur une facture" : "Facultative sur un devis"} wide>
              <textarea className="fx-textarea" rows={2} value={form.client.address} autoComplete="street-address" onChange={(e) => setClient("address", e.target.value)} />
            </Field>
            <Field label="E-mail" hint="Facultatif">
              <input className="fx-input" type="email" inputMode="email" value={form.client.email} autoComplete="email" onChange={(e) => setClient("email", e.target.value)} />
            </Field>
            <Field label="Téléphone" hint="Facultatif">
              <input className="fx-input" type="tel" inputMode="tel" value={form.client.phone} autoComplete="tel" onChange={(e) => setClient("phone", e.target.value)} />
            </Field>
          </div>
        </Section>

        <Section num="03" title="Prestations">
          {groups.map((g) => (
            <div key={g} className="fx-preset-group">
              <p className="fx-group-label">{PRESET_GROUPS[g]}</p>
              <div className="fx-chips">
                {PRESETS.filter((p) => p.group === g).map((p) => (
                  <button key={p.id} type="button" className="fx-chip" onClick={() => addPreset(p)} disabled={form.lines.length >= MAX_LINES}>
                    <span className="fx-chip-plus" aria-hidden="true">+</span>
                    <span className="fx-chip-text">
                      <span>{p.label[form.lang]}</span>
                      <span className="fx-chip-price">{presetPrice(p)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}

          <ol className="fx-lines">
            {form.lines.map((l, i) => {
              const line = doc.lines[i];
              const ok = Number.isFinite(line.qty) && Number.isFinite(line.unitPrice);
              return (
                <li key={l.id} className="fx-line">
                  <div className="fx-line-head">
                    <span className="fx-group-label">Ligne {i + 1}</span>
                    <span className="fx-line-actions">
                      <IconButton label={`Monter la ligne ${i + 1}`} onClick={() => moveLine(l.id, -1)} disabled={i === 0}>
                        <path d="M12 19V5M5 12l7-7 7 7" />
                      </IconButton>
                      <IconButton label={`Descendre la ligne ${i + 1}`} onClick={() => moveLine(l.id, 1)} disabled={i === form.lines.length - 1}>
                        <path d="M12 5v14M5 12l7 7 7-7" />
                      </IconButton>
                      <IconButton label={`Supprimer la ligne ${i + 1}`} onClick={() => removeLine(l.id)}>
                        <path d="M6 6l12 12M18 6L6 18" />
                      </IconButton>
                    </span>
                  </div>
                  <Field label="Description" srOnly>
                    <input
                      className="fx-input"
                      value={l.description}
                      placeholder="Description"
                      autoFocus={focusId === l.id}
                      onChange={(e) => setLine(l.id, { description: e.target.value })}
                    />
                  </Field>
                  <Field label="Précision" srOnly>
                    <input className="fx-input fx-input-small" value={l.detail} placeholder="Précision (facultatif)" onChange={(e) => setLine(l.id, { detail: e.target.value })} />
                  </Field>
                  <div className="fx-line-numbers">
                    <Field label="Qté">
                      <input className="fx-input" inputMode="decimal" value={l.qty} onChange={(e) => setLine(l.id, { qty: e.target.value })} />
                    </Field>
                    <Field label="Prix unitaire HT (€)">
                      <input className="fx-input" inputMode="decimal" value={l.unitPrice} placeholder="0" onChange={(e) => setLine(l.id, { unitPrice: e.target.value })} />
                    </Field>
                    <p className="fx-line-total">
                      <span className="fx-group-label">Total HT</span>
                      <strong>{!ok ? "À compléter" : line.unitPrice === 0 ? "Inclus" : euro(lineTotal(line))}</strong>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          {form.lines.length === 0 && <p className="fx-empty">Ajoute une ligne toute prête ci-dessus, ou une ligne libre.</p>}
          <button type="button" className="btn btn-line btn-sm" onClick={addFreeLine} disabled={form.lines.length >= MAX_LINES}>
            + Ligne libre
          </button>
        </Section>

        <Section num="04" title="Droits d'utilisation">
          <label className="fx-switch">
            <input type="checkbox" checked={form.rights.enabled} onChange={(e) => setRights({ enabled: e.target.checked })} />
            <span>Ajouter les droits d&apos;utilisation au document</span>
          </label>
          {form.rights.enabled && (
            <>
              <fieldset className="fx-fieldset">
                <div className="fx-legend-row">
                  <legend className="fx-field-label">Usages</legend>
                  <button
                    type="button"
                    className="fx-text-btn"
                    onClick={() => setRights({ supports: allSupports ? [] : (Object.keys(RIGHTS_SUPPORTS) as RightsSupport[]) })}
                  >
                    {allSupports ? "Tout décocher" : "Tout cocher"}
                  </button>
                </div>
                {RIGHTS_SUPPORT_GROUPS.map((g) => (
                  <div key={g.label} className="fx-preset-group">
                    <p className="fx-group-label">{g.label}</p>
                    <div className="fx-chips">
                      {g.supports.map((id) => {
                        const on = form.rights.supports.includes(id);
                        return (
                          <label key={id} className={`fx-toggle ${on ? "fx-toggle-on" : ""}`}>
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() =>
                                setRights({
                                  supports: on ? form.rights.supports.filter((x) => x !== id) : [...form.rights.supports, id],
                                })
                              }
                            />
                            {capitalize(RIGHTS_SUPPORTS[id].fr)}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </fieldset>
              <div className="fx-grid">
                <Field label="Durée">
                  <select className="fx-input" value={form.rights.duration} onChange={(e) => setRights({ duration: e.target.value as RightsDuration })}>
                    {(Object.keys(RIGHTS_DURATIONS) as RightsDuration[]).map((id) => (
                      <option key={id} value={id}>
                        {RIGHTS_DURATIONS[id].fr}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Zone">
                  <select className="fx-input" value={form.rights.zone} onChange={(e) => setRights({ zone: e.target.value as RightsZone })}>
                    {(Object.keys(RIGHTS_ZONES) as RightsZone[]).map((id) => (
                      <option key={id} value={id}>
                        {id === "world" ? "Monde" : RIGHTS_ZONES[id].fr}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="fx-seg-row">
                <Segmented
                  label="Exclusivité"
                  options={[
                    { id: "non", label: "Sans exclusivité" },
                    { id: "oui", label: "Avec exclusivité" },
                  ]}
                  value={form.rights.exclusive ? "oui" : "non"}
                  onChange={(v) => setRights({ exclusive: v === "oui" })}
                />
                <Segmented
                  label="Crédit photo"
                  options={[
                    { id: "oui", label: "Crédit demandé" },
                    { id: "non", label: "Pas de crédit" },
                  ]}
                  value={form.rights.credit ? "oui" : "non"}
                  onChange={(v) => setRights({ credit: v === "oui" })}
                />
              </div>
              <Field label="Précisions" hint="Facultatif, ajouté au texte des droits" wide>
                <textarea className="fx-textarea" rows={2} value={form.rights.notes} onChange={(e) => setRights({ notes: e.target.value })} />
              </Field>
              <div className="fx-preview">
                <p className="fx-group-label">Texte sur le document</p>
                {rightsText.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </>
          )}
        </Section>

        <Section num="05" title="Conditions">
          <Field label="Termes et conditions" hint={`Une condition par ligne · ${termsLength} / ${MAX_TERMS_CHARS} caractères`} wide>
            <textarea className="fx-textarea" rows={6} value={form.terms.join("\n")} onChange={(e) => update({ terms: e.target.value.split("\n") })} />
          </Field>
          <button type="button" className="fx-text-btn" onClick={() => update({ terms: defaultTerms(form.type, form.lang) })}>
            Remettre le texte par défaut
          </button>
        </Section>

        <div className="fx-footer-actions">
          <button type="button" className="fx-text-btn" onClick={newDocument}>
            Nouveau document
          </button>
        </div>
      </main>

      <div className="fx-bar">
        <div className="fx-bar-inner">
          <p className={`fx-bar-status ${status.kind === "error" ? "fx-bar-error" : ""}`} role={status.kind === "error" ? "alert" : "status"} aria-live="polite">
            {status.message ?? ""}
          </p>
          <div className="fx-bar-row">
            <p className="fx-bar-total">
              <span className="fx-group-label">Total</span>
              <strong>{euro(total)}</strong>
            </p>
            <button type="button" className="btn btn-signal" onClick={exportPdf} disabled={status.kind === "busy"}>
              {status.kind === "busy" ? "Création du PDF…" : "Télécharger le PDF"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function presetPrice(p: Preset): string {
  if (p.rate !== undefined) return `${p.rate > 0 ? "+" : "-"}${Math.round(Math.abs(p.rate) * 100)} %`;
  if (p.unitPrice === 0) return "Inclus";
  if (p.id === "km") return `${formatEuro(p.unitPrice, "fr")} / km`;
  return formatEuro(p.unitPrice, "fr");
}

function Section({ num, title, children }: { num: string; title: string; children: ReactNode }) {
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

function Field({ label, hint, wide, srOnly, children }: { label: string; hint?: string; wide?: boolean; srOnly?: boolean; children: ReactNode }) {
  return (
    <label className={`fx-field ${wide ? "fx-wide" : ""}`}>
      <span className={srOnly ? "fx-visually-hidden" : "fx-field-label"}>{label}</span>
      {children}
      {hint && <span className="fx-hint">{hint}</span>}
    </label>
  );
}

function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="fx-seg-wrap">
      <span className="fx-field-label">{label}</span>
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

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" className="fx-icon-btn" onClick={onClick} disabled={disabled} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
