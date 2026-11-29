"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { columnsFor, layoutMasonry } from "@/lib/masonry";

type Item = { key: string; aspect: number; bodyH: number; node: ReactNode };

/**
 * A Pinterest-style grid that keeps reading order: one `<ul>` in ranked order, with cards
 * placed absolutely once the width is known. Card heights start as estimates (photo ratio +
 * body) and are replaced by measured heights, so text that wraps never clips or overlaps.
 * Until the width is known (server render, first paint) the same list is an ordinary CSS
 * grid, so nothing is hidden or reordered.
 */
export function Masonry({ items, label }: { items: Item[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const cards = useRef(new Map<string, HTMLLIElement>());
  const [width, setWidth] = useState(0);
  const [measured, setMeasured] = useState<Record<string, number>>({});
  const placed = width > 0;
  const keys = items.map((i) => i.key).join("\u0000");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => setWidth(Math.round(entries[0]?.contentRect.width ?? 0)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!placed) return;
    const observer = new ResizeObserver((entries) =>
      setMeasured((prev) => {
        let next = prev;
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.key;
          const height = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height);
          if (key && height > 0 && prev[key] !== height) next = { ...next, [key]: height };
        }
        return next;
      }),
    );
    cards.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [placed, keys]);

  const gap = width < 700 ? 16 : 24;
  const layout = useMemo(
    () =>
      layoutMasonry(
        items.map(({ key, aspect, bodyH }) => ({ aspect, bodyH, height: measured[key] })),
        width,
        columnsFor(width),
        gap,
      ),
    [items, measured, width, gap],
  );
  const live = placed && layout.positions.length === items.length;

  return (
    <ul
      ref={ref}
      aria-label={label}
      className={live ? undefined : "grid grid-cols-2 items-start gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4"}
      style={live ? { position: "relative", height: layout.height } : undefined}
    >
      {items.map((item, i) => {
        const p = live ? layout.positions[i] : null;
        return (
          <li
            key={item.key}
            data-key={item.key}
            ref={(el) => {
              if (el) cards.current.set(item.key, el);
              else cards.current.delete(item.key);
            }}
            style={p ? { position: "absolute", left: p.x, top: p.y, width: p.w } : undefined}
          >
            {item.node}
          </li>
        );
      })}
    </ul>
  );
}
