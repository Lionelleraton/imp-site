"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  type FactDoc,
  type FactRights,
  type RightsDuration,
  type RightsSupport,
  type RightsZone,
} from "@/lib/facturation/document";
import { displayStatus, serializeDocs, type DocStatus, type StoredDoc } from "@/lib/facturation/history";
import { PRESETS, PRESET_GROUPS, type Preset, type PresetGroup } from "@/lib/facturation/presets";
import {
  duplicateOf,
  formToDoc,
  freshForm,
  fromStored,
  mergeLast,
  refreshSuggested,
  toInvoice,
  withLang,
  withPreset,
  withType,
  type FormState,
  type LastNumbers,
  type LineState,
} from "@/lib/facturation/form";
import Logo from "./Logo";
import Suivi, { type HistoryState } from "./Suivi";
import { Field, IconButton, Section, Segmented, capitalize, download, todayIso } from "./ui";

// ── Mémoire de l'appareil : brouillon en cours et derniers numéros exportés ──
const DRAFT_KEY = "imp-facturation:brouillon";
const lastKey = (t: DocType) => `imp-facturation:dernier-numero:${t}`;
const NO_NUMBERS: LastNumbers = { devis: null, facture: null };

function readLocalLast(): LastNumbers {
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

type Status = { kind: "idle" | "busy" | "error" | "done"; message?: string };
type Tab = "creer" | "suivi";
type SaveResult = { kind: "saved"; doc: StoredDoc } | { kind: "refused" | "failed" | "expired" | "off"; message: string };

const API = "/api/facturation/documents";
const EXPIRED = "Ta session a expiré. Recharge la page pour te reconnecter : ton document reste enregistré sur cet appareil.";
const OFFLINE = "Connexion impossible. Vérifie ton réseau et réessaie.";

const LANGS: { id: Lang; label: string }[] = [
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
];
const TYPES: { id: DocType; label: string }[] = [
  { id: "devis", label: "Devis" },
  { id: "facture", label: "Facture" },
];

const tabFromUrl = (): Tab => (window.location.hash === "#suivi" ? "suivi" : "creer");

async function errorOf(res: Response, fallback: string): Promise<string> {
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  return body.error && body.error !== "not-enabled" ? body.error : fallback;
}

export default function Editor() {
  const [tab, setTab] = useState<Tab>(tabFromUrl);
  const [localLast, setLocalLast] = useState<LastNumbers>(readLocalLast);
  const [history, setHistory] = useState<HistoryState & { last: LastNumbers }>({ state: "loading", docs: [], last: NO_NUMBERS });
  const [form, setForm] = useState<FormState>(() => loadDraft() ?? freshForm("devis", "fr", todayIso(), readLocalLast()));
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [focusId, setFocusId] = useState<string | null>(null);

  const known = useMemo(() => mergeLast(localLast, history.last), [localLast, history.last]);
  const knownRef = useRef(known);
  useEffect(() => {
    knownRef.current = known;
  }, [known]);

  // Brouillon gardé à chaque modification : rien n'est perdu si la page se ferme.
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  }, [form]);

  // Onglets : l'adresse suit (#suivi) pour que le bouton retour du téléphone marche.
  useEffect(() => {
    const sync = () => setTab(tabFromUrl());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function goTab(t: Tab) {
    if (t !== tab) window.history.pushState(null, "", t === "suivi" ? "#suivi" : window.location.pathname);
    setTab(t);
    window.scrollTo({ top: 0 });
  }

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch(API, { cache: "no-store" });
      if (res.status === 401) return setHistory((h) => ({ ...h, state: "expired" }));
      if (res.status === 503) return setHistory((h) => ({ ...h, state: "off" }));
      if (!res.ok) {
        const info = (await res.json().catch(() => null)) as { error?: unknown } | null;
        const message = typeof info?.error === "string" ? info.error : "Le suivi n'a pas pu être chargé.";
        return setHistory((h) => ({ ...h, state: "error", message }));
      }
      const body = (await res.json()) as { documents: StoredDoc[]; lastNumbers: LastNumbers };
      const before = knownRef.current;
      const after = mergeLast(readLocalLast(), body.lastNumbers);
      setForm((f) => refreshSuggested(f, before, after));
      setHistory({ state: "ready", docs: body.documents, last: body.lastNumbers });
    } catch {
      setHistory((h) => ({ ...h, state: "error", message: OFFLINE }));
    }
  }, []);

  useEffect(() => {
    // Chargement au démarrage ; setHistory n'arrive qu'après la réponse du serveur.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadHistory();
  }, [loadHistory]);

  const doc = useMemo(() => formToDoc(form), [form]);
  const countable = doc.lines.filter((l) => Number.isFinite(l.qty) && Number.isFinite(l.unitPrice));
  const total = docTotal({ lines: countable });
  const euro = (n: number) => formatEuro(n, "fr");
  const termsLength = form.terms.join("").length;
  const historyOn = history.state === "ready";
  const storedCurrent = form.docId ? history.docs.find((d) => d.id === form.docId) : undefined;

  /** Des changements pas encore enregistrés dans le suivi ? */
  const dirty = useMemo(() => {
    if (storedCurrent) {
      const v = validateDoc(doc);
      return !v.ok || JSON.stringify(v.doc) !== JSON.stringify(storedCurrent.doc);
    }
    return form.lines.length > 0 || form.client.name.trim() !== "";
  }, [doc, storedCurrent, form.lines.length, form.client.name]);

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

  function replaceForm(next: FormState, message: string): boolean {
    if (dirty && !window.confirm("Remplacer le document en cours ? Les changements pas encore enregistrés seront perdus.")) return false;
    setForm(next);
    setStatus({ kind: "done", message });
    goTab("creer");
    return true;
  }

  function newDocument() {
    if (dirty && !window.confirm("Commencer un nouveau document ? Les changements pas encore enregistrés seront perdus.")) return;
    setForm(freshForm(form.type, form.lang, todayIso(), known));
    setStatus({ kind: "idle" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function makeInvoice() {
    setForm((f) => toInvoice(f, knownRef.current, todayIso()));
    setStatus({ kind: "done", message: "Devis transformé en facture : vérifie le numéro et l'adresse du client." });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function logout() {
    await fetch("/api/facturation/session", { method: "DELETE" }).catch(() => {});
    window.location.reload();
  }

  /** Enregistre le document dans le suivi et relie le formulaire à lui. */
  async function saveToHistory(d: FactDoc, markSent: boolean): Promise<SaveResult> {
    const post = (id?: string) =>
      fetch(API, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, doc: d, markSent, quoteId: form.quoteId }),
      });
    try {
      let res = await post(form.docId);
      if (res.status === 409 && form.docId) {
        // Supprimé du suivi depuis un autre appareil : on l'enregistre comme nouveau.
        const message = await errorOf(res.clone(), "");
        if (/n'existe plus/.test(message)) res = await post(undefined);
      }
      if (res.status === 401) return { kind: "expired", message: EXPIRED };
      if (res.status === 503) {
        setHistory((h) => ({ ...h, state: "off" }));
        return { kind: "off", message: "" };
      }
      if (res.status === 409 || res.status === 400) return { kind: "refused", message: await errorOf(res, "Enregistrement refusé.") };
      if (!res.ok) return { kind: "failed", message: await errorOf(res, "Le suivi ne répond pas.") };
      const body = (await res.json()) as { document: StoredDoc };
      setForm((f) => ({ ...f, docId: body.document.id, quoteId: body.document.quoteId }));
      await loadHistory();
      return { kind: "saved", doc: body.document };
    } catch {
      return { kind: "failed", message: OFFLINE };
    }
  }

  async function saveOnly() {
    const check = validateDoc(doc);
    if (!check.ok) return setStatus({ kind: "error", message: check.error });
    setStatus({ kind: "busy", message: "Enregistrement…" });
    const r = await saveToHistory(check.doc, false);
    if (r.kind === "saved") setStatus({ kind: "done", message: `Enregistré dans le suivi : ${r.doc.doc.type === "devis" ? "devis" : "facture"} ${r.doc.doc.number}.` });
    else setStatus({ kind: "error", message: r.kind === "off" ? "Le suivi n'est pas encore activé." : r.message });
  }

  async function fetchPdf(d: FactDoc): Promise<string | null> {
    try {
      const res = await fetch("/api/facturation/pdf", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(d),
      });
      if (res.status === 401) return EXPIRED;
      if (!res.ok) return errorOf(res, "Le PDF n'a pas pu être créé. Réessaie.");
      download(await res.blob(), pdfFileName(d));
      return null;
    } catch {
      return OFFLINE;
    }
  }

  async function exportPdf() {
    const check = validateDoc(doc);
    if (!check.ok) return setStatus({ kind: "error", message: check.error });
    setStatus({ kind: "busy" });

    let saved = false;
    let warning = "";
    if (historyOn) {
      const r = await saveToHistory(check.doc, true);
      // Un numéro déjà pris : pas de PDF, sinon deux documents porteraient le même numéro.
      if (r.kind === "refused" || r.kind === "expired") return setStatus({ kind: "error", message: r.message });
      if (r.kind === "failed") warning = ` Attention : il n'est pas dans le suivi (${r.message}). Réessaie avec Enregistrer.`;
      saved = r.kind === "saved";
    }

    const error = await fetchPdf(check.doc);
    if (error) return setStatus({ kind: "error", message: error });
    localStorage.setItem(lastKey(check.doc.type), check.doc.number);
    setLocalLast(readLocalLast());
    setStatus({
      kind: warning ? "error" : "done",
      message: `PDF prêt : ${pdfFileName(check.doc)}${saved ? ". Enregistré dans le suivi." : "."}${warning}`,
    });
  }

  // ── Actions du suivi ──
  async function changeStatus(s: StoredDoc, next: DocStatus, paidAt?: string): Promise<string | null> {
    try {
      const res = await fetch(API, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: s.id, status: next, paidAt }),
      });
      if (res.status === 401) return EXPIRED;
      if (!res.ok) return errorOf(res, "Le statut n'a pas pu être changé.");
      await loadHistory();
      return null;
    } catch {
      return OFFLINE;
    }
  }

  async function deleteStored(s: StoredDoc): Promise<string | null> {
    try {
      const res = await fetch(`${API}?id=${encodeURIComponent(s.id)}`, { method: "DELETE" });
      if (res.status === 401) return EXPIRED;
      if (!res.ok) return errorOf(res, "La suppression n'a pas marché.");
      if (form.docId === s.id) setForm((f) => ({ ...f, docId: undefined }));
      await loadHistory();
      return null;
    } catch {
      return OFFLINE;
    }
  }

  function backup() {
    const blob = new Blob([serializeDocs(history.docs)], { type: "application/json" });
    download(blob, `suivi-facturation-${todayIso()}.json`);
  }

  const groups = Object.keys(PRESET_GROUPS) as PresetGroup[];
  const rightsText = rightsParagraphs(form.rights, form.lang);
  const allSupports = form.rights.supports.length === Object.keys(RIGHTS_SUPPORTS).length;
  const currentState = storedCurrent ? displayStatus(storedCurrent, todayIso()) : null;
  const busy = status.kind === "busy";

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
        <nav className="fx-tabs" aria-label="Sections de l'outil">
          <div className="fx-tabs-inner">
            <button type="button" className={`fx-tab ${tab === "creer" ? "fx-tab-on" : ""}`} aria-current={tab === "creer" ? "page" : undefined} onClick={() => goTab("creer")}>
              Créer
            </button>
            <button type="button" className={`fx-tab ${tab === "suivi" ? "fx-tab-on" : ""}`} aria-current={tab === "suivi" ? "page" : undefined} onClick={() => goTab("suivi")}>
              Suivi
              {historyOn && history.docs.length > 0 && <span className="fx-tab-count">{history.docs.length}</span>}
            </button>
          </div>
        </nav>
      </header>

      {tab === "suivi" ? (
        <main className="fx-main fx-main-suivi" key="suivi">
          <Suivi
            history={history}
            today={todayIso()}
            onRetry={() => {
              setHistory((h) => ({ ...h, state: "loading" }));
              void loadHistory();
            }}
            onOpen={(s) => replaceForm(fromStored(s, newId), `Document ouvert : ${s.doc.type === "devis" ? "devis" : "facture"} ${s.doc.number}.`)}
            onDuplicate={(s) => replaceForm(duplicateOf(s, known, todayIso(), newId), "Copie prête : vérifie le client, la date et le numéro.")}
            onInvoice={(s) => replaceForm(toInvoice(fromStored(s, newId), known, todayIso()), "Facture préparée depuis le devis : vérifie l'adresse du client, puis télécharge le PDF.")}
            onPdf={(s) => fetchPdf(s.doc)}
            onStatus={changeStatus}
            onDelete={deleteStored}
            onBackup={backup}
          />
        </main>
      ) : (
        <>
          <main className="fx-main" key="creer">
            <Section num="01" title="Document">
              {historyOn && (
                <p className="fx-doc-state">
                  {currentState ? (
                    <>
                      <span className={`fx-pill fx-pill-${currentState.tone}`}>{currentState.label}</span>
                      <span>{dirty ? "Dans le suivi, avec des changements pas encore enregistrés" : "Enregistré dans le suivi"}</span>
                    </>
                  ) : (
                    <span>Nouveau document : il rejoint le suivi quand tu l&apos;enregistres ou télécharges le PDF.</span>
                  )}
                </p>
              )}
              <div className="fx-seg-row">
                <Segmented label="Type de document" options={TYPES} value={form.type} onChange={(t) => setForm((f) => withType(f, t, knownRef.current))} />
                <Segmented label="Langue du document" options={LANGS} value={form.lang} onChange={(l) => setForm((f) => withLang(f, l))} />
              </div>
              <div className="fx-grid">
                <Field label="Numéro" hint="Le numéro suivant est proposé tout seul">
                  <input className="fx-input" value={form.number} onChange={(e) => update({ number: e.target.value })} />
                </Field>
                <Field label="Date">
                  <input className="fx-input" type="date" value={form.date} onChange={(e) => update({ date: e.target.value })} />
                </Field>
                <Field label="Échéance" hint="Ex. À réception, 30 jours, 15/02/2027">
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
                <div className="fx-bar-buttons">
                  {historyOn && (
                    <button type="button" className="btn fx-btn-ghost" onClick={saveOnly} disabled={busy}>
                      Enregistrer
                    </button>
                  )}
                  <button type="button" className="btn btn-signal" onClick={exportPdf} disabled={busy}>
                    {busy && !status.message ? "Création du PDF…" : "Télécharger le PDF"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function presetPrice(p: Preset): string {
  if (p.rate !== undefined) return `${p.rate > 0 ? "+" : "-"}${Math.round(Math.abs(p.rate) * 100)} %`;
  if (p.unitPrice === 0) return "Inclus";
  if (p.id === "km") return `${formatEuro(p.unitPrice, "fr")} / km`;
  return formatEuro(p.unitPrice, "fr");
}
