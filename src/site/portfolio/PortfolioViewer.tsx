"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { PortfolioPhoto } from "@/data/portfolio-themes";

type Props = {
  photos: PortfolioPhoto[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
  /** Tuile de la grille correspondant à la photo i (point de départ et d'arrivée de l'animation). */
  getSourceElement: (i: number) => HTMLElement | null;
  monoClass: string;
  labels: ViewerLabels;
};

export type ViewerLabels = { dialog: string; close: string; prev: string; next: string };

const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const SWIPE_RATIO = 0.2;
const SWIPE_VELOCITY = 0.5; // px/ms
const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 0.6; // px/ms
const AXIS_LOCK = 10;

type Drag = {
  id: number;
  x0: number;
  y0: number;
  axis: "x" | "y" | null;
  samples: { t: number; x: number; y: number }[];
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function flip(from: DOMRect, to: DOMRect) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${
    from.width / to.width
  }, ${from.height / to.height})`;
}

/**
 * Visionneuse plein écran : la photo s'agrandit depuis sa tuile, suit le doigt
 * (gauche/droite pour changer, bas pour fermer) et retourne à sa tuile en
 * fermant. Rien n'est écrit sur la photo.
 */
export default function PortfolioViewer({
  photos,
  index,
  onIndexChange,
  onClose,
  getSourceElement,
  monoClass,
  labels,
}: Props) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const currentSlotRef = useRef<HTMLDivElement>(null);
  const currentBoxRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const busyRef = useRef(false);
  const closingRef = useRef(false);
  const closedByUiRef = useRef(false);
  const indexRef = useRef(index);
  const onCloseRef = useRef(onClose);
  const fallbackRef = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    indexRef.current = index;
    onCloseRef.current = onClose;
  });

  // Nouvelle photo courante : la bande revient au centre, la tuile source est masquée.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (track) {
      track.getAnimations().forEach((a) => a.cancel());
      track.style.transform = "";
    }
    busyRef.current = false;
    const tile = getSourceElement(index);
    if (tile) tile.style.visibility = "hidden";
    return () => {
      if (tile) tile.style.visibility = "";
    };
  }, [index, getSourceElement]);

  // Ouverture : la photo part de sa tuile.
  const openedRef = useRef(false);
  useLayoutEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    const box = currentBoxRef.current;
    const tile = getSourceElement(index);
    const fade = { duration: reducedMotion() ? 150 : 320, easing: "ease", fill: "backwards" as const };
    backdropRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], fade);
    chromeRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], fade);
    if (!box) return;
    if (tile && !reducedMotion()) {
      box.animate([{ transform: flip(tile.getBoundingClientRect(), box.getBoundingClientRect()) }, { transform: "none" }], {
        duration: 440,
        easing: EASE,
      });
    } else {
      box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
    }
  }, [index, getSourceElement]);

  // Fermeture animée vers la tuile (relue au moment de fermer).
  const animateClose = useCallback(
    (then: () => void) => {
      if (closingRef.current) return;
      closingRef.current = true;
      const box = currentBoxRef.current;
      const slot = currentSlotRef.current;
      const tile = getSourceElement(indexRef.current);
      const done = () => {
        if (tile) tile.style.visibility = "";
        then();
      };
      if (!box || !slot) return done();

      const visual = box.getBoundingClientRect();
      slot.style.transform = "";
      const natural = box.getBoundingClientRect();
      let target: DOMRect | null = null;
      if (tile) {
        target = tile.getBoundingClientRect();
        if (target.bottom < 0 || target.top > window.innerHeight) {
          // Saut immédiat : le défilement doux du site fausserait la mesure ci-dessous.
          tile.scrollIntoView({ block: "center", behavior: "instant" });
          target = tile.getBoundingClientRect();
        }
      }
      const duration = reducedMotion() ? 150 : 380;
      const fill = "forwards" as const;
      backdropRef.current?.animate([{}, { opacity: 0 }], { duration, easing: "ease", fill });
      chromeRef.current?.animate([{}, { opacity: 0 }], { duration: duration * 0.6, easing: "ease", fill });
      const anim =
        target && !reducedMotion()
          ? box.animate([{ transform: flip(visual, natural) }, { transform: flip(target, natural) }], {
              duration,
              easing: EASE,
              fill,
            })
          : box.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill });
      anim.onfinish = done;
    },
    [getSourceElement],
  );

  // Historique : le bouton retour du téléphone ferme la visionneuse sans quitter la page.
  useEffect(() => {
    // Sans cela, le retour dans l'historique restaurerait l'ancienne position de
    // la page et annulerait le défilement vers la photo regardée en dernier.
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    if (!window.history.state?.pfViewer) {
      window.history.pushState({ ...window.history.state, pfViewer: true }, "");
    }
    const onPop = () => {
      if (closedByUiRef.current) onCloseRef.current();
      else animateClose(() => onCloseRef.current());
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.history.scrollRestoration = restoration;
    };
  }, [animateClose]);

  const requestClose = useCallback(() => {
    animateClose(() => {
      closedByUiRef.current = true;
      if (window.history.state?.pfViewer) {
        window.history.back();
        // Filet de sécurité si le navigateur n'émet pas popstate.
        fallbackRef.current = window.setTimeout(() => onCloseRef.current(), 600);
      } else {
        onCloseRef.current();
      }
    });
  }, [animateClose]);

  // Défilement de la page bloqué pendant l'ouverture.
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
      window.clearTimeout(fallbackRef.current);
    };
  }, []);

  // Retour de la bande au centre (geste trop court ou bord de la série).
  const snapBack = useCallback((fromX: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transform = "";
    if (fromX) {
      track.animate([{ transform: `translateX(${fromX}px)` }, { transform: "translateX(0)" }], {
        duration: 240,
        easing: EASE,
      });
    }
  }, []);

  const go = useCallback(
    (dir: 1 | -1, fromX = 0) => {
      const next = indexRef.current + dir;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (busyRef.current || next < 0 || next >= photos.length || !track || !stage) {
        snapBack(fromX);
        return;
      }
      busyRef.current = true;
      const anim = track.animate(
        [{ transform: `translateX(${fromX}px)` }, { transform: `translateX(${-dir * stage.clientWidth}px)` }],
        { duration: reducedMotion() ? 120 : 300, easing: EASE, fill: "forwards" },
      );
      anim.onfinish = () => onIndexChange(next);
    },
    [photos.length, onIndexChange, snapBack],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, requestClose]);

  // Gestes au doigt et à la souris.
  const onPointerDown = (e: React.PointerEvent) => {
    if (busyRef.current || closingRef.current || dragRef.current) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      axis: null,
      samples: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    drag.samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    if (drag.samples.length > 6) drag.samples.shift();
    if (!drag.axis) {
      if (Math.abs(dx) < AXIS_LOCK && Math.abs(dy) < AXIS_LOCK) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (drag.axis === "x") {
      const atEdge = (dx > 0 && indexRef.current === 0) || (dx < 0 && indexRef.current === photos.length - 1);
      const track = trackRef.current;
      if (track) track.style.transform = `translateX(${atEdge ? dx * 0.3 : dx}px)`;
    } else {
      const down = Math.max(0, dy);
      const slot = currentSlotRef.current;
      if (slot) slot.style.transform = `translate(${dx * 0.4}px, ${down}px) scale(${1 - Math.min(down / 1000, 0.15)})`;
      if (backdropRef.current) backdropRef.current.style.opacity = String(1 - Math.min(down / 400, 0.7));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    dragRef.current = null;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    const first = drag.samples[0];
    const dt = Math.max(1, e.timeStamp - first.t);
    const vx = (e.clientX - first.x) / dt;
    const vy = (e.clientY - first.y) / dt;
    const width = stageRef.current?.clientWidth ?? window.innerWidth;

    if (drag.axis === "x") {
      const track = trackRef.current;
      const shown = track ? new DOMMatrixReadOnly(getComputedStyle(track).transform).m41 : dx;
      if (Math.abs(dx) > width * SWIPE_RATIO || Math.abs(vx) > SWIPE_VELOCITY) go(dx < 0 ? 1 : -1, shown);
      else snapBack(shown);
      return;
    }
    if (!drag.axis) {
      // Simple appui en dehors de la photo : fermeture.
      if (!currentBoxRef.current?.contains(e.target as Node)) requestClose();
      return;
    }
    if (drag.axis === "y") {
      if (dy > CLOSE_DISTANCE || vy > CLOSE_VELOCITY) {
        requestClose();
        return;
      }
      const slot = currentSlotRef.current;
      if (slot) {
        const from = slot.style.transform;
        slot.style.transform = "";
        slot.animate([{ transform: from }, { transform: "none" }], { duration: 220, easing: EASE });
      }
      const backdrop = backdropRef.current;
      if (backdrop) {
        const from = backdrop.style.opacity || "1";
        backdrop.style.opacity = "";
        backdrop.animate([{ opacity: from }, { opacity: 1 }], { duration: 220, easing: "ease" });
      }
    }
  };

  const slots = [-1, 0, 1]
    .map((offset) => ({ offset, i: index + offset }))
    .filter(({ i }) => i >= 0 && i < photos.length);

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex h-[100dvh] touch-none select-none flex-col overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-label={labels.dialog}
    >
      <div ref={backdropRef} className="absolute inset-0 bg-[#0B0D0C]" />

      <div
        ref={chromeRef}
        className="relative z-10 flex items-center justify-between px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] text-white sm:px-6"
      >
        <span className={`${monoClass} text-[11px] tracking-[0.18em] text-white/60`}>
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={requestClose}
          aria-label={labels.close}
          className="flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div
        ref={stageRef}
        className="relative min-h-0 flex-1 overflow-hidden pb-[env(safe-area-inset-bottom)] [--px:0px] [--py:8px] [container-type:size] sm:[--px:76px] sm:[--py:20px]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={trackRef} className="absolute inset-0">
          {slots.map(({ offset, i }) => {
            const photo = photos[i];
            const ratio = photo.width / photo.height;
            const low = getSourceElement(i)?.querySelector("img")?.currentSrc;
            return (
              <div
                key={photo.src}
                ref={offset === 0 ? currentSlotRef : undefined}
                className="absolute inset-0"
                style={offset ? { transform: `translateX(${offset * 100}%)` } : undefined}
                aria-hidden={offset !== 0}
              >
                <div
                  ref={offset === 0 ? currentBoxRef : undefined}
                  className="absolute inset-0 m-auto origin-top-left overflow-hidden"
                  style={{
                    width: `min(calc(100cqw - 2 * var(--px)), calc((100cqh - 2 * var(--py)) * ${ratio}))`,
                    height: `min(calc(100cqh - 2 * var(--py)), calc((100cqw - 2 * var(--px)) / ${ratio}))`,
                    backgroundColor: photo.color,
                  }}
                >
                  {low && (
                    // eslint-disable-next-line @next/next/no-img-element -- version déjà chargée par la tuile, affichée pendant le chargement
                    <img src={low} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
                  )}
                  <Image
                    src={photo.src}
                    alt={offset === 0 ? photo.alt : ""}
                    fill
                    sizes="100vw"
                    quality={85}
                    draggable={false}
                    className="object-cover"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={labels.prev}
          disabled={index === 0}
          className="absolute left-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-0 [@media(hover:hover)]:flex"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={labels.next}
          disabled={index === photos.length - 1}
          className="absolute right-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-0 [@media(hover:hover)]:flex"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>,
    document.body,
  );
}
