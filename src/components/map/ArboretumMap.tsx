"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Quadrant, QuadrantId } from "@/data/types";
import { MAIN_PATH, QUADRANT_ORDER, QUADRANT_PATHS, RIVER_PATH, TRAIL_PATH, VIEWBOX } from "./geometry";
import { QuadrantSheet } from "./QuadrantSheet";
import { QuadrantSpeciesList } from "./QuadrantSpeciesList";

/** Hover previews and floating cards only make sense with a real hover-capable pointer and room. */
const HOVER_QUERY = "(hover: hover) and (min-width: 768px)";

function subscribeHover(onChange: () => void) {
  const mq = window.matchMedia(HOVER_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Where each quadrant's card sits inside its own cell: the outer corner, away from the map centre. */
const CARD_CORNER: Record<QuadrantId, string> = {
  nw: "left-3 top-3",
  ne: "right-3 top-3",
  sw: "bottom-3 left-3",
  se: "bottom-3 right-3",
};

/**
 * A 2D map split into four quadrants. On desktop, hovering a quadrant previews its species in a
 * floating card and clicking pins it. On touch screens, tapping opens a bottom sheet instead.
 * The quadrants are real buttons laid over the drawing, so the map works by keyboard too.
 */
export function ArboretumMap({ quadrants }: { quadrants: Quadrant[] }) {
  const canHover = useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => false,
  );
  const [hovered, setHovered] = useState<QuadrantId | null>(null);
  const [pinned, setPinned] = useState<QuadrantId | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<QuadrantId, HTMLButtonElement>());
  const restoringFocus = useRef(false);

  /** Returns focus to a quadrant after closing its card, without that focus re-opening a preview. */
  function focusQuadrant(id: QuadrantId) {
    restoringFocus.current = true;
    buttons.current.get(id)?.focus();
    restoringFocus.current = false;
  }

  const byId = new Map(quadrants.map((q) => [q.id, q]));
  const active = canHover ? (pinned ?? hovered) : null;
  const sheetQuadrant = !canHover && pinned ? (byId.get(pinned) ?? null) : null;

  // Escape or a click outside the map releases a pinned quadrant (hover mode only).
  useEffect(() => {
    if (!canHover || !pinned) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPinned(null);
      setHovered(null);
      focusQuadrant(pinned);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setPinned(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [canHover, pinned]);

  // Without pinning, Escape still dismisses a hover/focus preview.
  useEffect(() => {
    if (!canHover || pinned || !hovered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHovered(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [canHover, pinned, hovered]);

  return (
    <>
      <div
        ref={root}
        className="relative mx-auto w-full max-w-[1100px] overflow-hidden rounded-[24px] border border-line bg-card"
        style={{ aspectRatio: `${VIEWBOX.width} / ${VIEWBOX.height}` }}
      >
        <svg
          viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          {QUADRANT_ORDER.map((id) => {
            const on = active === id;
            return (
              <path
                key={id}
                d={QUADRANT_PATHS[id]}
                fill={on ? "var(--color-accent-moss)" : "var(--color-bg-subtle)"}
                fillOpacity={on ? 0.4 : active ? 0.45 : 1}
                stroke={on ? "var(--color-accent-moss)" : "none"}
                strokeWidth={4}
                className="motion-safe:transition-[fill-opacity] motion-safe:duration-200"
              />
            );
          })}
          <path d={RIVER_PATH} stroke="var(--color-accent-blue)" strokeOpacity="0.35" strokeWidth="14" strokeLinecap="round" />
          <path d={MAIN_PATH} stroke="var(--color-bg-page)" strokeWidth="10" strokeLinecap="round" />
          <path d={TRAIL_PATH} stroke="var(--color-accent-blue)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="9 7" />
        </svg>

        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          {QUADRANT_ORDER.map((id) => {
            const q = byId.get(id);
            if (!q) return <div key={id} />;
            const on = active === id;
            const cardId = `quadrant-card-${id}`;
            const headingId = `${cardId}-heading`;
            return (
              <div
                key={id}
                className="relative"
                onMouseEnter={() => canHover && setHovered(id)}
                onMouseLeave={() => canHover && setHovered((h) => (h === id ? null : h))}
              >
                <button
                  ref={(el) => {
                    if (el) buttons.current.set(id, el);
                    else buttons.current.delete(id);
                  }}
                  type="button"
                  aria-label={`${q.name}, ${q.species.length} species`}
                  aria-expanded={on || sheetQuadrant?.id === id}
                  aria-controls={on ? cardId : undefined}
                  onClick={() => setPinned((p) => (p === id ? null : id))}
                  onFocus={() => canHover && !restoringFocus.current && setHovered(id)}
                  onBlur={() => canHover && setHovered((h) => (h === id ? null : h))}
                  className="absolute inset-0 flex items-center justify-center focus-visible:outline-offset-[-4px]"
                >
                  <span
                    className={`flex flex-col items-center rounded-2xl px-3 py-1.5 text-center font-heading shadow-[0_4px_14px_rgba(90,74,59,0.12)] motion-safe:transition-colors ${
                      on ? "bg-action text-on-dark" : "bg-card/90 text-primary"
                    }`}
                  >
                    <span className="text-xs font-semibold sm:text-sm lg:text-base">{q.name}</span>
                    <span className={`flex items-center gap-1 text-[0.6875rem] sm:text-xs ${on ? "text-on-dark" : "text-muted"}`}>
                      <Icon name="leaf" size={12} />
                      {q.species.length} species
                    </span>
                  </span>
                </button>
                {on && (
                  <div
                    id={cardId}
                    role="region"
                    aria-labelledby={headingId}
                    className={`absolute ${CARD_CORNER[id]} z-10 flex max-h-[calc(100%-1.5rem)] w-[min(20rem,calc(100%-1.5rem))] flex-col rounded-2xl border border-line bg-page shadow-[0_12px_32px_rgba(90,74,59,0.18)] motion-safe:animate-[pop-in_160ms_ease-out]`}
                  >
                    {pinned === id && (
                      <button
                        type="button"
                        onClick={() => {
                          setPinned(null);
                          setHovered(null);
                          focusQuadrant(id);
                        }}
                        aria-label="Close species list"
                        className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-full text-primary hover:bg-subtle"
                      >
                        <Icon name="close" size={18} />
                      </button>
                    )}
                    <div className="overflow-y-auto px-4 pb-3 pt-4 pr-12">
                      <QuadrantSpeciesList quadrant={q} headingId={headingId} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <QuadrantSheet quadrant={sheetQuadrant} onClose={() => setPinned(null)} />
    </>
  );
}
