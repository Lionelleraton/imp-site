/* InMotion Performance : interactions communes à toutes les pages.
   Les textes viennent de <script id="site-config"> (langue de la page). */
(function () {
  "use strict";
  var d = document, body = d.body, root = d.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = matchMedia("(max-width: 860px)");
  var fine = matchMedia("(hover: hover) and (pointer: fine)");
  function json(id) {
    var el = d.getElementById(id);
    try { return el ? JSON.parse(el.textContent) : null; } catch (e) { return null; }
  }
  var C = json("site-config") || {};

  /* Entrée de page */
  function ready() { body.classList.remove("is-loading"); body.classList.add("is-ready"); }
  if (d.readyState === "complete") requestAnimationFrame(ready);
  else addEventListener("load", function () { requestAnimationFrame(ready); });
  setTimeout(ready, 1600);

  /* Cookies : mesure d'audience chargée seulement après accord */
  var banner = d.getElementById("cookie-banner");
  function readConsent() { try { return localStorage.getItem(C.consentKey); } catch (e) { return null; } }
  function loadAnalytics() {
    if (!C.ga || window.__impGa) return;
    window.__impGa = true;
    window["ga-disable-" + C.ga] = false;
    var s = d.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + C.ga;
    d.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", C.ga);
  }
  function setConsent(value) {
    try { localStorage.setItem(C.consentKey, value); } catch (e) { /* navigation privée */ }
    if (banner) banner.hidden = true;
    if (value === "accepted") loadAnalytics();
    else if (C.ga) window["ga-disable-" + C.ga] = true;
  }
  if (banner) {
    var consent = readConsent();
    if (consent === "accepted") loadAnalytics();
    else if (consent !== "refused") banner.hidden = false;
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("[data-consent]");
      if (b) setConsent(b.getAttribute("data-consent"));
    });
    d.querySelectorAll("[data-cookie-prefs]").forEach(function (b) {
      b.addEventListener("click", function () { banner.hidden = false; banner.querySelector("button").focus(); });
    });
  }

  /* En-tête : bordure au défilement, masqué en descendant */
  var top = d.querySelector(".top"), lastY = scrollY, ticking = false;
  function onScroll() {
    var y = scrollY;
    top.classList.toggle("is-scrolled", y > 8);
    if (!body.classList.contains("menu-open")) top.classList.toggle("is-hidden", y > 320 && y > lastY + 4);
    if (y < lastY - 4 || y < 320) top.classList.remove("is-hidden");
    lastY = y; ticking = false;
    parallax();
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* Menu du téléphone */
  var burger = d.querySelector(".burger"), menu = d.getElementById("menu");
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? C.menuClose : C.menuOpen);
    menu.setAttribute("aria-hidden", !open);
    root.classList.toggle("lb-lock", open);
    if (open) top.classList.remove("is-hidden");
  }
  if (burger && menu) {
    burger.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && body.classList.contains("menu-open")) setMenu(false); });
    mobile.addEventListener("change", function (e) { if (!e.matches) setMenu(false); });
  }

  /* Anciennes adresses du portfolio (#trail, #ski…) vers le bon thème */
  var legacy = json("legacy-hash");
  if (legacy && location.hash) {
    var to = legacy[location.hash.slice(1).toLowerCase()];
    if (to) location.replace(to);
  }

  /* Apparitions au défilement */
  var revealEls = d.querySelectorAll("[data-reveal], .steps li");
  if ("IntersectionObserver" in window && !reduce) {
    revealEls.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add("is-in"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else revealEls.forEach(function (el) { el.classList.add("is-in"); });

  /* Accueil : trois photos, fondu automatique sur téléphone, parallaxe sur ordinateur */
  var panels = [].slice.call(d.querySelectorAll(".panel"));
  var heroImgs = panels.map(function (p) { return p.querySelector("img"); });
  var rates = [0.09, 0.035, 0.14];
  function parallax() {
    if (!heroImgs.length || reduce || mobile.matches) return;
    var y = scrollY; if (y > innerHeight * 1.2) return;
    heroImgs.forEach(function (img, i) { img.style.setProperty("--py", (y * rates[i]).toFixed(1) + "px"); });
  }
  if (heroImgs.length) {
    setTimeout(function () { heroImgs.forEach(function (img) { img.classList.add("no-ease"); }); }, 2400);
    var order = panels.slice().sort(function (a, b) { return a.style.getPropertyValue("--k") - b.style.getPropertyValue("--k"); });
    var hi = 0, timer = null;
    var show = function (i) { order.forEach(function (p, j) { p.classList.toggle("is-active", j === i); }); };
    var cycle = function () {
      clearInterval(timer);
      if (mobile.matches) { show(hi); if (!reduce) timer = setInterval(function () { hi = (hi + 1) % order.length; show(hi); }, 3800); }
      else panels.forEach(function (p) { p.classList.remove("is-active"); });
    };
    cycle(); mobile.addEventListener("change", cycle);
  }

  /* Accueil : liste des thèmes + collage (ordinateur et tablette).
     Chaque thème affiché passe au-dessus des autres et rejoue son entrée,
     même quand on revient sur un thème déjà vu. Sur téléphone, le collage est
     caché : chaque thème montre ses propres photos, rien à précharger ici. */
  d.querySelectorAll(".pf-grid").forEach(function (grid) {
    var rows = [].slice.call(grid.querySelectorAll(".pf-row"));
    var sets = [].slice.call(grid.querySelectorAll(".pf-set"));
    var viewer = grid.querySelector(".pf-viewer");
    var cur = 0, z = 2, shown = false;
    function play(i) {
      var s = sets[i];
      s.classList.remove("is-on");
      void s.offsetWidth; /* repart de l'état caché pour rejouer la transition */
      s.style.zIndex = ++z;
      s.classList.add("is-on");
    }
    var vio = null;
    function activate(i) {
      if (i < 0 || i === cur) return;
      rows[cur].classList.remove("is-active"); rows[i].classList.add("is-active");
      cur = i;
      if (!shown) { shown = true; if (vio) vio.disconnect(); }
      play(i);
    }
    rows.forEach(function (r, i) {
      r.addEventListener("mouseenter", function () { if (fine.matches) activate(i); });
      r.addEventListener("focus", function () { activate(i); });
    });
    var imgs = [].slice.call(viewer.querySelectorAll("img"));
    function warm() {
      if (mobile.matches) return;
      imgs.forEach(function (img) { img.loading = "eager"; if (img.decode) img.decode().catch(function () {}); });
    }
    if ("IntersectionObserver" in window && !reduce) {
      sets[0].classList.remove("is-on");
      /* Photos chargées et décodées avant le premier survol */
      var wio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { warm(); wio.disconnect(); } }, { rootMargin: "900px 0px" });
      wio.observe(grid);
      /* Le collage entre en scène quand il devient visible */
      vio = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting || shown) return;
        shown = true; play(cur); vio.disconnect();
      }, { threshold: 0.2 });
      vio.observe(viewer);
      /* Tablette (écran large sans souris) : le thème au centre de l'écran s'affiche */
      var rio = new IntersectionObserver(function (entries) {
        if (fine.matches || mobile.matches) return;
        entries.forEach(function (en) { if (en.isIntersecting) activate(rows.indexOf(en.target)); });
      }, { rootMargin: "-64% 0px -30% 0px" });
      rows.forEach(function (r) { rio.observe(r); });
    } else { shown = true; warm(); }
  });

  /* Portfolio : les paquets s'ouvrent au centre de l'écran sur téléphone */
  var stks = d.querySelectorAll(".stk");
  if (stks.length && "IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle("is-open", en.isIntersecting && !fine.matches); });
    }, { rootMargin: "-36% 0px -36% 0px" });
    stks.forEach(function (s) { sio.observe(s); });
  }

  /* Carte de Chamonix : chargée seulement à l'approche, sans cookies (OpenStreetMap) */
  var mapEl = d.querySelector("[data-map]");
  if (mapEl) {
    var mapStarted = false;
    var buildMap = function () {
      if (!window.L) return;
      var L = window.L, lat = +mapEl.dataset.lat, lng = +mapEl.dataset.lng;
      var coarse = matchMedia("(pointer: coarse)").matches;
      var map = L.map(mapEl.querySelector(".map-canvas"), {
        center: [lat + 0.08, lng - 0.15], zoom: mobile.matches ? 8 : 9, minZoom: 5, maxZoom: 16,
        scrollWheelZoom: false, dragging: !coarse, keyboard: false, zoomControl: false
      });
      L.control.zoom({ position: "topright", zoomInTitle: C.zoomIn, zoomOutTitle: C.zoomOut }).addTo(map);
      map.attributionControl.setPrefix(false);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 16, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(map);
      L.marker([lat, lng], {
        icon: L.divIcon({ className: "map-pin", html: "<span></span>", iconSize: [18, 18], iconAnchor: [9, 9] }),
        keyboard: false, title: C.place
      }).addTo(map).bindTooltip(C.place, { permanent: true, direction: "top", offset: [0, -12], className: "map-tip" });
      mapEl.classList.add("is-live");
      if (coarse) {
        /* Au doigt : la page défile normalement, un appui active le déplacement de la carte */
        map.on("click", function () { map.dragging.enable(); mapEl.classList.add("is-active"); });
        new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) { map.dragging.disable(); mapEl.classList.remove("is-active"); }
        }).observe(mapEl);
      }
    };
    var startMap = function () {
      if (mapStarted) return; mapStarted = true;
      var css = d.createElement("link");
      css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      css.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="; css.crossOrigin = "";
      var js = d.createElement("script");
      js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      js.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="; js.crossOrigin = "";
      js.onload = buildMap;
      d.head.appendChild(css); d.head.appendChild(js);
    };
    if ("IntersectionObserver" in window) {
      var mio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { startMap(); mio.disconnect(); } }, { rootMargin: "600px 0px" });
      mio.observe(mapEl);
    } else startMap();
  }

  /* Carrousel « À la une » : flèches, compteur, glisser à la souris */
  d.querySelectorAll("[data-carousel]").forEach(function (car) {
    var vp = car.querySelector(".car-vp"), frames = [].slice.call(vp.children);
    var prev = car.querySelector("[data-prev]"), next = car.querySelector("[data-next]");
    var count = car.querySelector("[data-count]"), bar = car.querySelector("[data-bar]");
    var n = frames.length, pad = function (x) { return (x < 10 ? "0" : "") + x; };
    function step() { return frames.length > 1 ? frames[1].offsetLeft - frames[0].offsetLeft : vp.clientWidth; }
    function update() {
      var max = vp.scrollWidth - vp.clientWidth;
      var i = Math.min(n - 1, Math.round(vp.scrollLeft / step()));
      var visible = Math.max(1, Math.floor((vp.clientWidth + 14) / step()));
      var last = max <= 2 || vp.scrollLeft >= max - 2;
      count.textContent = pad(last ? n : Math.min(n, i + 1)) + " / " + pad(n);
      bar.style.transform = "scaleX(" + (max > 0 ? Math.max(visible / n, vp.scrollLeft / max) : 1).toFixed(3) + ")";
      prev.disabled = vp.scrollLeft <= 2;
      next.disabled = last;
    }
    var target = null, settle = null;
    function go(dir) {
      var last = Math.ceil((vp.scrollWidth - vp.clientWidth) / step() - 0.05);
      var from = target !== null ? target : Math.round(vp.scrollLeft / step());
      target = Math.max(0, Math.min(last, from + dir));
      vp.scrollTo({ left: target * step(), behavior: reduce ? "auto" : "smooth" });
      clearTimeout(settle); settle = setTimeout(function () { target = null; }, 1500);
    }
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    vp.addEventListener("scroll", function () {
      if (target !== null && Math.abs(vp.scrollLeft - Math.min(target * step(), vp.scrollWidth - vp.clientWidth)) < 3) target = null;
      requestAnimationFrame(update);
    }, { passive: true });
    vp.addEventListener("touchstart", function () { target = null; }, { passive: true });
    vp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    addEventListener("resize", update);
    update();
    /* Glisser à la souris (le doigt utilise le défilement natif) */
    var down = false, moved = false, x0 = 0, s0 = 0;
    vp.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; x0 = e.clientX; s0 = vp.scrollLeft; target = null;
    });
    addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 6) { moved = true; vp.classList.add("is-drag"); }
      if (moved) vp.scrollLeft = s0 - dx;
    });
    addEventListener("pointerup", function () {
      if (!down) return; down = false;
      if (moved) {
        vp.classList.remove("is-drag");
        vp.scrollTo({ left: Math.round(vp.scrollLeft / step()) * step(), behavior: reduce ? "auto" : "smooth" });
        setTimeout(function () { moved = false; }, 0);
      }
    });
    vp.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  /* Visionneuse plein écran : flèches, clavier, glisser pour changer, glisser vers le bas pour fermer */
  var groups = d.querySelectorAll("[data-lb-group]");
  if (groups.length) {
    var lb = d.createElement("div");
    lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", C.lightbox || "");
    lb.innerHTML = '<div class="lb-top"><span class="lb-count" aria-live="polite"></span>' +
      '<button class="lb-close" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="lb-stage"><button class="lb-nav lb-prev" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg></button>' +
      '<img class="lb-img" alt=""><button class="lb-nav lb-next" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></div>';
    body.appendChild(lb);
    var lbImg = lb.querySelector(".lb-img"), lbCount = lb.querySelector(".lb-count");
    var lbPrev = lb.querySelector(".lb-prev"), lbNext = lb.querySelector(".lb-next"), lbClose = lb.querySelector(".lb-close");
    lbClose.setAttribute("aria-label", C.close || "");
    lbPrev.setAttribute("aria-label", C.prevPhoto || "");
    lbNext.setAttribute("aria-label", C.nextPhoto || "");
    var items = [], at = 0, opener = null, pushed = false;
    var render = function () {
      var img = items[at].querySelector("img");
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lbCount.textContent = (at + 1) + " / " + items.length;
      lbPrev.disabled = at === 0; lbNext.disabled = at === items.length - 1;
      [at - 1, at + 1].forEach(function (k) { if (items[k]) { var p = new Image(); p.src = items[k].querySelector("img").src; } });
    };
    var open = function (list, i, btn) {
      items = list; at = i; opener = btn; render();
      lb.classList.add("is-open"); root.classList.add("lb-lock");
      history.pushState({ lb: 1 }, ""); pushed = true;
      lbClose.focus({ preventScroll: true });
    };
    var close = function (fromPop) {
      if (!lb.classList.contains("is-open")) return;
      lb.classList.remove("is-open"); root.classList.remove("lb-lock");
      lbImg.style.transform = "";
      if (pushed && !fromPop) history.back();
      pushed = false;
      if (opener) opener.focus({ preventScroll: true });
    };
    var move = function (dir) {
      var j = at + dir; if (j < 0 || j >= items.length) return;
      at = j; render();
    };
    groups.forEach(function (g) {
      var list = [].slice.call(g.querySelectorAll(".frame, .gal-item"));
      list.forEach(function (btn, i) { btn.addEventListener("click", function () { open(list, i, btn); }); });
    });
    lbPrev.addEventListener("click", function () { move(-1); });
    lbNext.addEventListener("click", function () { move(1); });
    lbClose.addEventListener("click", function () { close(false); });
    lb.querySelector(".lb-stage").addEventListener("click", function (e) { if (e.target === e.currentTarget) close(false); });
    addEventListener("popstate", function () { if (lb.classList.contains("is-open")) close(true); });
    addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close(false);
      else if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowLeft") move(-1);
      else if (e.key === "Tab") {
        var f = [lbClose, lbPrev, lbNext].filter(function (b) { return !b.disabled && b.offsetParent; });
        var k = f.indexOf(d.activeElement);
        e.preventDefault(); f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });
    /* Gestes au doigt */
    var tx = 0, ty = 0, axis = null, tracking = false;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1 || e.target.closest("button")) return;
      tracking = true; axis = null; tx = e.touches[0].clientX; ty = e.touches[0].clientY;
      lbImg.classList.add("is-drag");
    }, { passive: true });
    lb.addEventListener("touchmove", function (e) {
      if (!tracking) return;
      var dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
      if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axis === "x") lbImg.style.transform = "translate3d(" + dx + "px,0,0)";
      if (axis === "y" && dy > 0) {
        lbImg.style.transform = "translate3d(0," + dy + "px,0) scale(" + Math.max(0.85, 1 - dy / 1600) + ")";
        lb.style.backgroundColor = "rgba(11,12,11," + Math.max(0.4, 1 - dy / 500) + ")";
      }
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
      lbImg.classList.remove("is-drag"); lb.style.backgroundColor = "";
      if (axis === "x" && Math.abs(dx) > 60) { lbImg.style.transform = ""; move(dx < 0 ? 1 : -1); }
      else if (axis === "y" && dy > 110) close(false);
      else lbImg.style.transform = "";
    });
  }

  /* Simulateur d'estimation : calcul partagé (quote-calc.js), envoi à /api/devis */
  var form = d.getElementById("devis-form"), Q = json("quote-config");
  if (form && Q && window.QuoteCalc) {
    var T = Q.text, calc = window.QuoteCalc;
    var lines = form.querySelector("[data-lines]"), totals = d.querySelectorAll("[data-total]");
    var hoursOut = form.querySelector("output[name=hours]"), kmField = form.querySelector(".field-km"), kmOther = form.querySelector("[name=kmOther]");
    var msg = form.querySelector(".dv-msg"), submitBtn = form.querySelector("[type=submit]"), submitLabel = form.querySelector("[data-submit]");
    var hours = 0;
    var euro = function (v) { return calc.euro(v, Q.locale); };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var km = function () {
      var r = form.querySelector("[name=km]:checked");
      if (!r) return 0;
      if (r.value === "other") return Math.max(0, Math.min(2000, parseInt(kmOther.value, 10) || 0));
      return parseInt(r.value, 10);
    };
    var selection = function () {
      var f = form.querySelector("[name=formule]:checked");
      return {
        formuleId: f ? f.value : "",
        express: form.express.checked, licence: form.licence.checked, associatif: form.associatif.checked,
        extraHours: hours, kmAllerRetour: km()
      };
    };
    var compute = function () {
      kmField.hidden = !form.querySelector("[name=km][value=other]").checked;
      hoursOut.textContent = hours;
      var q = calc.estimate(selection(), Q);
      if (!q.valid) {
        lines.innerHTML = '<li class="dv-empty">' + esc(T.pickFormula) + "</li>";
        totals.forEach(function (t) { t.textContent = euro(0); });
        return q;
      }
      lines.innerHTML = q.lines.map(function (l, i) {
        var sub = l.detail || (l.key === "travel" ? T.travelIncluded : "");
        var amount = i === 0 ? euro(l.amount) : (l.amount > 0 ? "+" : "") + euro(l.amount);
        return "<li" + (l.amount < 0 ? ' class="is-minus"' : "") + "><span>" + esc(l.label) +
          (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span><b>" + esc(amount) + "</b></li>";
      }).join("");
      totals.forEach(function (el) { el.textContent = euro(q.total); });
      return q;
    };
    form.addEventListener("change", compute);
    form.addEventListener("input", function (e) { if (e.target === kmOther) compute(); });
    form.querySelectorAll("[data-h]").forEach(function (b) {
      b.addEventListener("click", function () { hours = Math.max(0, Math.min(12, hours + +b.dataset.h)); compute(); });
    });
    var pre = new URLSearchParams(location.search).get("f");
    if (pre) { var pr = form.querySelector('[name=formule][value="' + pre.replace(/[^a-z-]/g, "") + '"]'); if (pr) pr.checked = true; }
    compute();

    var say = function (text) { msg.hidden = false; msg.textContent = text; };
    var busy = function (on) { submitBtn.disabled = on; submitLabel.textContent = on ? T.sending : T.submit; };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var sel = selection();
      if (!sel.formuleId) { say(T.chooseFirst); var first = form.querySelector("[name=formule]"); if (first) first.focus(); return; }
      var missing = [].filter.call(form.querySelectorAll("[required]"), function (i) { return !i.value.trim(); });
      if (missing.length) { say(T.missing); missing[0].focus(); return; }
      msg.hidden = true; busy(true);
      var v = function (name) { return (form.elements[name].value || "").trim(); };
      fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v("name"), email: v("email"), phone: v("phone"), structure: v("structure"),
          eventDate: v("eventDate"), place: v("place"), message: v("message"), website: form.elements.website.value,
          selection: sel, lang: Q.lang
        })
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; });
      }).then(function (r) {
        busy(false);
        if (!r.ok || !r.data.ok) { say(r.data.error || T.sendFailed); return; }
        var done = d.getElementById("devis-done");
        done.querySelector("[data-number]").textContent = r.data.number || "";
        done.querySelector("[data-done-total]").textContent = euro(typeof r.data.total === "number" ? r.data.total : compute().total);
        form.hidden = true;
        var bar = d.querySelector(".dv-bar"); if (bar) bar.hidden = true;
        done.hidden = false; done.focus();
        done.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }).catch(function () { busy(false); say(T.network); });
    });

    /* Barre du total sur téléphone, masquée quand le récapitulatif est visible */
    var barEl = d.querySelector(".dv-bar"), sum = d.getElementById("estimation");
    if (barEl && sum && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { barEl.classList.toggle("is-hidden", en[0].isIntersecting); }, { threshold: 0.2 }).observe(sum);
    }
  }
})();
