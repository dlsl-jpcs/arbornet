import type { ReactNode } from "react";

type Item = { key: string; node: ReactNode };

/**
 * The results grid: one `<ul>` in ranked order on a plain CSS grid. Every card shares the same
 * photo ratio and each row stretches to its tallest card, so all tiles come out the same size.
 */
export function Masonry({ items, label }: { items: Item[]; label: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
      {items.map((item) => (
        <li key={item.key} className="flex">
          {item.node}
        </li>
      ))}
    </ul>
  );
}
