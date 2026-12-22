/* Calcul de l'estimation du simulateur : même règle que src/lib/devis-pricing.ts
   (le serveur recalcule toujours le devis envoyé). Testé par tests/quote-calc.test.ts. */
(function (root) {
  "use strict";
  function round2(n) { return Math.round(n * 100) / 100; }
  function clampInt(v, max) { return Math.max(0, Math.min(max, Math.floor(+v || 0))); }

  /* sel : { formuleId, express, licence, associatif, extraHours, kmAllerRetour }
     cfg : réglages de la page (prix, libellés), voir quoteConfig() */
  function estimate(sel, cfg) {
    var f = sel.formuleId && cfg.formules[sel.formuleId];
    if (!f) return { lines: [], total: 0, valid: false };
    var t = cfg.lines, base = f.price, lines = [];
    lines.push({ key: "formule", label: f.name, amount: base, detail: f.deliver });
    var discount = sel.associatif ? round2(base * cfg.associatif) : 0;
    if (discount > 0) lines.push({ key: "associatif", label: t.associatif, amount: -discount });
    var hours = clampInt(sel.extraHours, 12);
    if (hours > 0) lines.push({ key: "hours", label: t.hours.replace("{n}", String(hours)), amount: hours * cfg.hour });
    if (sel.express) lines.push({ key: "express", label: t.express, amount: cfg.express });
    if (sel.licence) lines.push({ key: "licence", label: t.licence, amount: round2(base * cfg.licence) });
    var km = clampInt(sel.kmAllerRetour, 2000), billable = Math.max(0, km - cfg.kmIncluded);
    if (billable > 0) lines.push({ key: "travel", label: t.travel.replace("{km}", String(km)), amount: round2(billable * cfg.km) });
    var total = round2(lines.reduce(function (s, l) { return s + l.amount; }, 0));
    return { lines: lines, total: total, valid: true };
  }

  /* Montant en euros, comme formatEuro() côté serveur. */
  function euro(n, locale) {
    return new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n);
  }

  root.QuoteCalc = { estimate: estimate, euro: euro };
})(typeof window !== "undefined" ? window : this);
