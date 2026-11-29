"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import type { Kind, KindAnalytics } from "@/data/types";

type Props = { kind: Kind; data: KindAnalytics; onClose: () => void };

/**
 * Placeholder charts. Phone: full-screen sheet sliding up (Android back closes
 * it via a pushed history entry). Tablet/desktop: covers the whole split,
 * growing out from the half that opened it.
 */
export function AnalyticsPanel({ kind, data, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const label = kind === "plants" ? "Plants" : "Animals";
  const max = Math.max(1, ...data.groups.map((g) => g.count));

  // History (Android back) is handled by the parent via useBackToClose.
  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Tab" && ref.current) {
        const items = ref.current.querySelectorAll<HTMLElement>("button, a[href]");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnTo?.focus();
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${label} analytics`}
      className={`on-dark fixed inset-0 z-50 overflow-y-auto text-on-dark motion-safe:animate-[sheet-up_320ms_ease-out] md:absolute md:z-10 ${
        kind === "plants"
          ? "bg-plants md:motion-safe:animate-[grow-from-left_360ms_ease-out]"
          : "bg-animals md:motion-safe:animate-[grow-from-right_360ms_ease-out]"
      }`}
    >
      <div className="container-site flex min-h-full flex-col gap-10 py-8 md:py-14">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow">{label} analytics</p>
            <p className="mt-3 font-heading text-[clamp(3rem,2rem+4vw,5rem)] font-extrabold leading-none">{data.total}</p>
            <p className="mt-2">{label.toLowerCase()} recorded in the Arboretum</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close analytics"
            className="grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-on-dark md:size-12"
          >
            <Icon name="close" size={22} />
          </button>
        </div>

        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <section aria-label={data.groupLabel}>
            <h3 className="eyebrow mb-4">{data.groupLabel}</h3>
            {data.groups.length === 0 && <p className="text-sm">No data yet</p>}
            <ul className="flex flex-col gap-3">
              {data.groups.map((g) => (
                <li key={g.name} className="grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-3 text-sm">
                  <span className="truncate">{g.name}</span>
                  <span className="h-2.5 rounded-full bg-on-dark/15">
                    <span className="block h-full rounded-full bg-on-dark" style={{ width: `${(g.count / max) * 100}%` }} />
                  </span>
                  <span className="text-right font-heading font-semibold">{g.count}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-label="Conservation status">
            <h3 className="eyebrow mb-4">Conservation status</h3>
            <ul className="flex flex-wrap gap-2.5">
              {data.status.map((s) => (
                <li key={s.label} className="rounded-full border border-on-dark/50 px-4 py-2 text-sm">
                  {s.label} · <span className="font-heading font-semibold">{s.count}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm">Placeholder figures — real counts come from the species database.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
