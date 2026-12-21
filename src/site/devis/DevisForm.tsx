"use client";

import { useMemo, useState } from "react";
import { Space_Mono } from "next/font/google";
import {
  EXPRESS_PRICE,
  HOUR_PRICE,
  KM_PRICE,
  computeQuote,
  formatEuro,
  localizedFormules,
  type DevisSelection,
} from "@/lib/devis-pricing";
import type { Lang } from "@/i18n/config";
import type { QuoteFormText } from "@/i18n/dict/quote";

const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"] });
const mono = spaceMono.className;

type ContactState = {
  name: string;
  structure: string;
  email: string;
  phone: string;
  eventDate: string;
  place: string;
  message: string;
  website: string; // honeypot
};

const INITIAL_CONTACT: ContactState = {
  name: "",
  structure: "",
  email: "",
  phone: "",
  eventDate: "",
  place: "",
  message: "",
  website: "",
};

const INITIAL_SELECTION: DevisSelection = {
  formuleId: "",
  express: false,
  licence: false,
  associatif: false,
  extraHours: 0,
  kmAllerRetour: 0,
};

const fieldClass =
  "mt-1 w-full rounded-xl border border-[rgba(31,39,36,0.14)] bg-[#E3DBC8] px-3.5 py-3 text-[16px] text-[#1F2724] outline-none transition placeholder:text-[#8A8475] focus:border-[#B15F38] focus:ring-2 focus:ring-[#B15F38]/25";
const labelClass = "text-[13px] font-medium text-[#44504A]";

// Distances aller-retour indicatives depuis Chamonix (30 km inclus),
// dans l'ordre des libellés `presets` du dictionnaire.
const DISTANCE_PRESETS_KM = [0, 160, 200, 440];

export default function DevisForm({ lang, t }: { lang: Lang; t: QuoteFormText }) {
  const formules = localizedFormules(lang);
  const euro = (n: number) => formatEuro(n, lang);
  const [selection, setSelection] = useState<DevisSelection>(INITIAL_SELECTION);
  const [contact, setContact] = useState<ContactState>(INITIAL_CONTACT);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ number: string; total: number } | null>(null);

  const quote = useMemo(() => computeQuote(selection, lang), [selection, lang]);

  const setSel = <K extends keyof DevisSelection>(key: K, value: DevisSelection[K]) =>
    setSelection((prev) => ({ ...prev, [key]: value }));
  const setField = (key: keyof ContactState, value: string) =>
    setContact((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!selection.formuleId) {
      setError(t.chooseFirst);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, selection, lang }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        number?: string;
        total?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? t.sendFailed);
        return;
      }
      setSuccess({ number: data.number ?? "", total: data.total ?? quote.total });
      setContact(INITIAL_CONTACT);
      setSelection(INITIAL_SELECTION);
    } catch {
      setError(t.network);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-[#B15F38]/40 bg-[#ECE6D7] p-8 text-center">
        <p className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#B15F38]`}>
          {t.success.label} {success.number}
        </p>
        <h2 className="mt-4 text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold uppercase tracking-[-0.02em]">
          {t.success.title}
        </h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-[15px] leading-[1.6] text-[#5E655D]">
          {t.success.before}
          <strong className="text-[#1F2724]">{euro(success.total)}</strong>
          {t.success.after}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
      {/* Colonne gauche : sélection */}
      <div className="space-y-10">
        {/* Formules */}
        <fieldset>
          <legend className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#8A8475]`}>
            {t.step1}
          </legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {formules.map((f) => {
              const active = selection.formuleId === f.id;
              return (
                <label
                  key={f.id}
                  className={`flex cursor-pointer flex-col rounded-xl border p-4 transition ${
                    active
                      ? "border-[#B15F38] bg-[#E3DBC8]"
                      : "border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] hover:border-[rgba(31,39,36,0.2)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="formule"
                    className="sr-only"
                    checked={active}
                    onChange={() => setSel("formuleId", f.id)}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-extrabold uppercase tracking-[-0.01em]">
                      {f.name.split(" · ")[0]}
                    </span>
                    <span className="text-[15px] font-bold text-[#B15F38]">
                      {euro(f.price)}
                    </span>
                  </div>
                  <span className={`${mono} mt-1 text-[10px] uppercase tracking-[0.12em] text-[#8A8475]`}>
                    {f.tag}
                  </span>
                  <span className="mt-2 text-[12.5px] leading-[1.5] text-[#5E655D]">
                    {f.deliver}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Options */}
        <fieldset>
          <legend className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#8A8475]`}>
            {t.step2}
          </legend>
          <div className="mt-4 space-y-3">
            <OptionToggle
              checked={selection.express}
              onChange={(v) => setSel("express", v)}
              label={t.express}
              price={`+${euro(EXPRESS_PRICE)}`}
            />
            <OptionToggle
              checked={selection.licence}
              onChange={(v) => setSel("licence", v)}
              label={t.licence}
              price={lang === "fr" ? "+30 %" : "+30%"}
            />
            <OptionToggle
              checked={selection.associatif}
              onChange={(v) => setSel("associatif", v)}
              label={t.associatif}
              price={lang === "fr" ? "−15 %" : "−15%"}
            />

            {/* Heures supplémentaires : compteur cliquable */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] px-4 py-3">
              <div>
                <p className="text-[14px] text-[#44504A]">{t.extraHours}</p>
                <p className={`${mono} mt-0.5 text-[10px] uppercase tracking-[0.1em] text-[#8A8475]`}>
                  {t.perHour.replace("{price}", euro(HOUR_PRICE))}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={t.removeHour}
                  onClick={() => setSel("extraHours", Math.max(0, (selection.extraHours || 0) - 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(31,39,36,0.18)] text-[18px] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]"
                >
                  −
                </button>
                <span className="w-7 text-center text-[16px] font-bold tabular-nums">
                  {selection.extraHours || 0}
                </span>
                <button
                  type="button"
                  aria-label={t.addHour}
                  onClick={() => setSel("extraHours", Math.min(12, (selection.extraHours || 0) + 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(31,39,36,0.18)] text-[18px] text-[#1F2724] transition hover:border-[#B15F38] hover:text-[#B15F38]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Déplacement : aller-retour depuis Chamonix, choix cliquables */}
            <div className="rounded-xl border border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] px-4 py-3">
              <p className="text-[14px] text-[#44504A]">
                {t.travel}
              </p>
              <p className={`${mono} mt-0.5 text-[10px] uppercase tracking-[0.1em] text-[#8A8475]`}>
                {t.travelNote.replace("{price}", euro(KM_PRICE))}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DISTANCE_PRESETS_KM.map((km, i) => {
                  const active = (selection.kmAllerRetour || 0) === km;
                  return (
                    <button
                      key={km}
                      type="button"
                      onClick={() => setSel("kmAllerRetour", km)}
                      className={`min-h-11 rounded-full border px-3.5 py-2 text-[12.5px] transition ${
                        active
                          ? "border-[#B15F38] bg-[#B15F38] text-[#FBF9F3]"
                          : "border-[rgba(31,39,36,0.18)] text-[#44504A] hover:border-[#B15F38]"
                      }`}
                    >
                      {t.presets[i]}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={2000}
                  value={selection.kmAllerRetour || ""}
                  onChange={(e) => setSel("kmAllerRetour", Number(e.target.value))}
                  className="min-h-11 w-32 rounded-lg border border-[rgba(31,39,36,0.14)] bg-[#E3DBC8] px-3 py-2 text-[16px] text-[#1F2724] outline-none transition placeholder:text-[#8A8475] focus:border-[#B15F38]"
                  placeholder={t.kmOther}
                />
                <span className={`${mono} text-[11px] uppercase tracking-[0.1em] text-[#8A8475]`}>
                  {t.kmUnit}
                </span>
              </div>
            </div>
          </div>
        </fieldset>

        {/* Coordonnées */}
        <fieldset>
          <legend className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#8A8475]`}>
            {t.step3}
          </legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="name">{t.fields.name} <span className="text-[#B15F38]">*</span></label>
              <input id="name" required minLength={2} maxLength={120} value={contact.name} onChange={(e) => setField("name", e.target.value)} className={fieldClass} placeholder={t.fields.namePh} />
            </div>
            <div>
              <label className={labelClass} htmlFor="structure">{t.fields.structure}</label>
              <input id="structure" maxLength={120} value={contact.structure} onChange={(e) => setField("structure", e.target.value)} className={fieldClass} placeholder={t.fields.structurePh} />
            </div>
            <div>
              <label className={labelClass} htmlFor="email">{t.fields.email} <span className="text-[#B15F38]">*</span></label>
              <input id="email" type="email" required maxLength={180} value={contact.email} onChange={(e) => setField("email", e.target.value)} className={fieldClass} placeholder={t.fields.emailPh} />
            </div>
            <div>
              <label className={labelClass} htmlFor="phone">{t.fields.phone}</label>
              <input id="phone" type="tel" maxLength={40} value={contact.phone} onChange={(e) => setField("phone", e.target.value)} className={fieldClass} placeholder={t.fields.phonePh} />
            </div>
            <div>
              <label className={labelClass} htmlFor="date">{t.fields.date}</label>
              <input id="date" maxLength={60} value={contact.eventDate} onChange={(e) => setField("eventDate", e.target.value)} className={fieldClass} placeholder={t.fields.datePh} />
            </div>
            <div>
              <label className={labelClass} htmlFor="place">{t.fields.place}</label>
              <input id="place" maxLength={120} value={contact.place} onChange={(e) => setField("place", e.target.value)} className={fieldClass} placeholder={t.fields.placePh} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="message">{t.fields.message}</label>
              <textarea id="message" rows={4} maxLength={2000} value={contact.message} onChange={(e) => setField("message", e.target.value)} className={fieldClass} placeholder={t.fields.messagePh} />
            </div>
            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">{t.fields.website}</label>
              <input id="website" tabIndex={-1} autoComplete="off" value={contact.website} onChange={(e) => setField("website", e.target.value)} />
            </div>
          </div>
        </fieldset>
      </div>

      {/* Colonne droite : récap sticky */}
      <aside className="lg:sticky lg:top-[88px]">
        <div className="rounded-2xl border border-[rgba(31,39,36,0.14)] bg-[#ECE6D7] p-6">
          <h2 className={`${mono} text-[12px] uppercase tracking-[0.2em] text-[#B15F38]`}>
            {t.summaryTitle}
          </h2>
          {quote.valid ? (
            <ul className="mt-4 space-y-2.5">
              {quote.lines.map((l, i) => (
                <li key={i} className="flex items-baseline justify-between gap-3 text-[13.5px]">
                  <span className="text-[#5E655D]">{l.label}</span>
                  <span className="shrink-0 font-semibold text-[#1F2724]">{euro(l.amount)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[13.5px] text-[#8A8475]">
              {t.pickFormula}
            </p>
          )}

          <div className="mt-5 flex items-baseline justify-between border-t border-[rgba(31,39,36,0.14)] pt-4">
            <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#44504A]">{t.total}</span>
            <span className="text-[26px] font-extrabold tracking-[-0.02em]">{euro(quote.total)}</span>
          </div>
          <p className={`${mono} mt-1 text-right text-[10px] uppercase tracking-[0.1em] text-[#8A8475]`}>
            {t.vatNote}
          </p>

          <button
            type="submit"
            disabled={submitting}
            className={`${mono} mt-6 w-full rounded-full bg-[#B15F38] px-6 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FBF9F3] transition hover:bg-[#C4773F] disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {submitting ? t.sending : t.submit}
          </button>
          <p className="mt-3 text-[11.5px] leading-[1.5] text-[#8A8475]">
            <strong className="font-semibold text-[#5E655D]">{t.disclaimerStrong}</strong>{" "}
            {t.disclaimer}
          </p>
          {error ? <p className="mt-3 text-[13px] text-[#B4332B]">{error}</p> : null}
        </div>
      </aside>
    </form>
  );
}

function OptionToggle({
  checked,
  onChange,
  label,
  price,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  price: string;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 transition ${
        checked
          ? "border-[#B15F38] bg-[#E3DBC8]"
          : "border-[rgba(31,39,36,0.12)] bg-[#ECE6D7] hover:border-[rgba(31,39,36,0.2)]"
      }`}
    >
      <span className="flex items-center gap-3">
        <span
          className={`flex h-5 w-5 flex-none items-center justify-center rounded border transition ${
            checked ? "border-[#B15F38] bg-[#B15F38] text-[#FBF9F3]" : "border-[rgba(31,39,36,0.25)]"
          }`}
          aria-hidden="true"
        >
          {checked ? "✓" : ""}
        </span>
        <span className="text-[14px] leading-[1.4] text-[#44504A]">{label}</span>
      </span>
      <span className="shrink-0 text-[14px] font-bold text-[#B15F38]">{price}</span>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}
