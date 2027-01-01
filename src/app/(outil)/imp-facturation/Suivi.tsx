"use client";

import { useMemo, useState } from "react";
import { formatEuro } from "@/lib/euro";
import { docTotal, formatDocDate, type DocType } from "@/lib/facturation/document";
import {
  STATUSES,
  canDelete,
  displayStatus,
  dueDate,
  filterDocs,
  isOverdue,
  statusLabel,
  summarize,
  type DocStatus,
  type Period,
  type StoredDoc,
} from "@/lib/facturation/history";
import { IconButton, Segmented, capitalize } from "./ui";

export type HistoryState = {
  state: "loading" | "ready" | "off" | "error" | "expired";
  docs: StoredDoc[];
  message?: string;
};

type Props = {
  history: HistoryState;
  today: string;
  onRetry: () => void;
  onOpen: (s: StoredDoc) => void;
  onDuplicate: (s: StoredDoc) => void;
  onInvoice: (s: StoredDoc) => void;
  onPdf: (s: StoredDoc) => Promise<string | null>;
  onStatus: (s: StoredDoc, status: DocStatus, paidAt?: string) => Promise<string | null>;
  onDelete: (s: StoredDoc) => Promise<string | null>;
  onBackup: () => void;
};

type Filter = "all" | "devis" | "facture" | "unpaid";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "devis", label: "Devis" },
  { id: "facture", label: "Factures" },
  { id: "unpaid", label: "À encaisser" },
];
const KIND: Record<DocType, string> = { devis: "Devis", facture: "Facture" };

const euro = (n: number) => formatEuro(n, "fr");
const monthName = (p: Period) =>
  p.month === undefined
    ? `Année ${p.year}`
    : capitalize(new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(p.year, p.month - 1, 1)));

function shift(p: Period, dir: -1 | 1): Period {
  if (p.month === undefined) return { year: p.year + dir };
  const m = p.month + dir;
  return m < 1 ? { year: p.year - 1, month: 12 } : m > 12 ? { year: p.year + 1, month: 1 } : { year: p.year, month: m };
}

export default function Suivi(props: Props) {
  const { history, today } = props;
  const [year, month] = today.split("-").map(Number);
  const [period, setPeriod] = useState<Period>({ year, month });
  const [filter, setFilter] = useState<Filter>("all");
  const [text, setText] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const docs = history.docs;
  const summary = useMemo(() => summarize(docs, period, today), [docs, period, today]);
  const atLatest = period.month === undefined ? period.year >= year : period.year > year || (period.year === year && period.month >= month);

  const list = useMemo(() => {
    if (filter === "unpaid") return filterDocs(docs, { type: "facture", text }).filter((s) => s.status === "sent");
    // Une recherche regarde toutes les périodes : on retrouve un client même ancien.
    return filterDocs(docs, { type: filter === "all" ? undefined : filter, period: text.trim() ? undefined : period, text });
  }, [docs, filter, text, period]);

  if (history.state === "loading") {
    return (
      <div className="fx-suivi">
        <p className="fx-empty" role="status">Chargement du suivi…</p>
      </div>
    );
  }
  if (history.state !== "ready") {
    const messages = {
      off: "Le suivi n'est pas encore activé. Il reste à relier le stockage « imp-facturation » au site dans Vercel. En attendant, les PDF se téléchargent normalement.",
      expired: "Ta session a expiré. Recharge la page pour te reconnecter.",
      error: history.message ?? "Le suivi n'a pas pu être chargé.",
    };
    return (
      <div className="fx-suivi">
        <div className="fx-notice" role={history.state === "error" ? "alert" : "status"}>
          <p>{messages[history.state]}</p>
          {history.state === "error" && (
            <button type="button" className="btn btn-line btn-sm" onClick={props.onRetry}>
              Réessayer
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fx-suivi">
      <div className="fx-period">
        <Segmented
          label="Période"
          hideLabel
          options={[
            { id: "month", label: "Mois" },
            { id: "year", label: "Année" },
          ]}
          value={period.month === undefined ? "year" : "month"}
          onChange={(v) => setPeriod(v === "year" ? { year: period.year } : { year: period.year, month: period.year === year ? month : 12 })}
        />
        <div className="fx-period-nav">
          <IconButton label="Période précédente" onClick={() => setPeriod((p) => shift(p, -1))}>
            <path d="M15 18l-6-6 6-6" />
          </IconButton>
          <span className="fx-period-label" aria-live="polite">
            {monthName(period)}
          </span>
          <IconButton label="Période suivante" onClick={() => setPeriod((p) => shift(p, 1))} disabled={atLatest}>
            <path d="M9 18l6-6-6-6" />
          </IconButton>
        </div>
      </div>

      <div className="fx-kpis">
        <Kpi label="Facturé" value={euro(summary.invoiced)} hint={monthName(period)} />
        <Kpi label="Encaissé" value={euro(summary.cashed)} hint="À déclarer à l'Urssaf" accent />
        <Kpi
          label="À encaisser"
          value={euro(summary.toCash)}
          hint={summary.overdue > 0 ? `Dont ${euro(summary.overdue)} en retard` : "En ce moment"}
          danger={summary.overdue > 0}
        />
        <Kpi
          label="Devis en attente"
          value={euro(summary.quotesPending)}
          hint={summary.quotesPendingCount === 0 ? "Aucun" : `${summary.quotesPendingCount} devis envoyé${summary.quotesPendingCount > 1 ? "s" : ""}`}
        />
      </div>

      <div className="fx-filters">
        <div className="fx-chips" role="group" aria-label="Afficher">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={`fx-toggle fx-filter ${filter === f.id ? "fx-toggle-on" : ""}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <label className="fx-field">
          <span className="fx-visually-hidden">Rechercher un client ou un numéro</span>
          <input className="fx-input" type="search" value={text} placeholder="Rechercher un client ou un numéro" onChange={(e) => setText(e.target.value)} />
        </label>
      </div>

      <p className="fx-group-label fx-list-count">
        {list.length} document{list.length > 1 ? "s" : ""}
        {filter === "unpaid" ? " à encaisser" : text.trim() ? " trouvé" + (list.length > 1 ? "s" : "") : ` · ${monthName(period)}`}
      </p>

      {list.length === 0 ? (
        <p className="fx-empty">
          {docs.length === 0
            ? "Aucun document pour le moment. Les devis et factures que tu télécharges en PDF arrivent ici tout seuls."
            : "Rien pour cette période ou cette recherche."}
        </p>
      ) : (
        <ul className="fx-docs">
          {list.map((s) => (
            <DocRow key={s.id} {...props} s={s} all={docs} open={openId === s.id} onToggle={() => setOpenId((id) => (id === s.id ? null : s.id))} />
          ))}
        </ul>
      )}

      <div className="fx-backup">
        <button type="button" className="btn btn-line btn-sm" onClick={props.onBackup} disabled={docs.length === 0}>
          Télécharger une sauvegarde
        </button>
        <span className="fx-hint">Tout le suivi dans un fichier, à garder de côté : les factures se conservent 10 ans.</span>
      </div>
    </div>
  );
}

function Kpi({ label, value, hint, accent, danger }: { label: string; value: string; hint: string; accent?: boolean; danger?: boolean }) {
  return (
    <div className={`fx-kpi ${accent ? "fx-kpi-accent" : ""}`}>
      <span className="fx-group-label">{label}</span>
      <strong>{value}</strong>
      <span className={`fx-hint ${danger ? "fx-hint-danger" : ""}`}>{hint}</span>
    </div>
  );
}

type RowProps = Props & { s: StoredDoc; all: StoredDoc[]; open: boolean; onToggle: () => void };

function DocRow({ s, all, today, open, onToggle, onOpen, onDuplicate, onInvoice, onPdf, onStatus, onDelete }: RowProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [paying, setPaying] = useState(false);
  const [paidAt, setPaidAt] = useState(today);
  const shown = displayStatus(s, today);
  const total = docTotal(s.doc);
  const panelId = `doc-${s.id}`;
  const due = s.doc.type === "facture" ? dueDate(s.doc) : null;
  const quote = s.quoteId ? all.find((d) => d.id === s.quoteId) : undefined;
  const invoice = s.invoiceId ? all.find((d) => d.id === s.invoiceId) : undefined;

  async function run(action: () => Promise<string | null>, success?: string) {
    setBusy(true);
    setMessage(null);
    const error = await action();
    setBusy(false);
    if (error) setMessage({ text: error, error: true });
    else if (success) setMessage({ text: success, error: false });
  }

  function changeStatus(status: DocStatus) {
    if (status === s.status) return;
    if (status === "paid") {
      setPaying(true);
      return;
    }
    setPaying(false);
    void run(() => onStatus(s, status));
  }

  async function remove() {
    const what = s.doc.type === "devis" ? `le devis ${s.doc.number}` : `la facture ${s.doc.number}`;
    if (!window.confirm(`Supprimer ${what} du suivi ? C'est définitif.`)) return;
    await run(() => onDelete(s));
  }

  return (
    <li className={`fx-doc ${open ? "fx-doc-open" : ""}`}>
      <button type="button" className="fx-doc-row" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
        <span className="fx-doc-main">
          <span className="fx-doc-kind">
            {KIND[s.doc.type]} {s.doc.number}
          </span>
          <span className="fx-doc-client">{s.doc.client.name}</span>
          <span className="fx-doc-meta">
            {formatDocDate(s.doc.date)}
            {s.doc.subject ? ` · ${s.doc.subject}` : ""}
          </span>
        </span>
        <span className="fx-doc-side">
          <span className={`fx-pill fx-pill-${shown.tone}`}>{shown.label}</span>
          <strong className="fx-doc-amount">{euro(total)}</strong>
        </span>
      </button>

      {open && (
        <div className="fx-doc-panel" id={panelId}>
          <div className="fx-doc-facts">
            {s.doc.type === "facture" && s.status === "paid" && s.paidAt && <p>Payée le {formatDocDate(s.paidAt)}</p>}
            {s.doc.type === "facture" && s.status === "sent" && due && (
              <p className={isOverdue(s, today) ? "fx-hint-danger" : ""}>
                {isOverdue(s, today) ? "En retard, échéance" : "Échéance"} le {formatDocDate(due)}
              </p>
            )}
            {quote && <p>Issue du devis {quote.doc.number}</p>}
            {invoice && <p>Facturé : facture {invoice.doc.number}</p>}
          </div>

          <Segmented
            label="Statut"
            options={STATUSES[s.doc.type].map((id) => ({ id, label: statusLabel(s.doc.type, id) }))}
            value={paying ? "paid" : s.status}
            onChange={changeStatus}
          />

          {paying && (
            <div className="fx-pay-row">
              <label className="fx-field">
                <span className="fx-field-label">Payée le</span>
                <input className="fx-input" type="date" value={paidAt} max={today} onChange={(e) => setPaidAt(e.target.value)} />
              </label>
              <button
                type="button"
                className="btn btn-ink btn-sm"
                disabled={busy || !paidAt}
                onClick={() => run(async () => {
                  const error = await onStatus(s, "paid", paidAt);
                  if (!error) setPaying(false);
                  return error;
                })}
              >
                Valider le paiement
              </button>
              <button type="button" className="fx-text-btn" onClick={() => setPaying(false)}>
                Annuler
              </button>
            </div>
          )}

          <div className="fx-doc-actions">
            <button type="button" className="btn btn-line btn-sm" onClick={() => onOpen(s)}>
              Ouvrir
            </button>
            <button type="button" className="btn btn-line btn-sm" disabled={busy} onClick={() => run(() => onPdf(s))}>
              PDF
            </button>
            <button type="button" className="btn btn-line btn-sm" onClick={() => onDuplicate(s)}>
              Dupliquer
            </button>
            {s.doc.type === "devis" && !s.invoiceId && s.status !== "refused" && (
              <button type="button" className="btn btn-line btn-sm" onClick={() => onInvoice(s)}>
                Facturer
              </button>
            )}
          </div>

          {canDelete(s) ? (
            <button type="button" className="fx-text-btn fx-danger" disabled={busy} onClick={remove}>
              Supprimer
            </button>
          ) : (
            <p className="fx-hint">Une facture envoyée ne se supprime pas. En cas d&apos;erreur, fais un avoir.</p>
          )}

          {message && (
            <p className={message.error ? "fx-error" : "fx-hint"} role={message.error ? "alert" : "status"}>
              {message.text}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
