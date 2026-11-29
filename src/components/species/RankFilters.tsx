"use client";

import { useId, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { optionsAt, RANK_KEYS, rankLabel } from "@/data/taxonomy";
import type { Kind, Species } from "@/data/types";

type Props = {
  kind: Kind;
  /** Species of this kind only. */
  species: Species[];
  path: string[];
  onChange: (path: string[]) => void;
  className?: string;
};

/**
 * One select per rank. Each lists only the children of the ranks above it, and only the next
 * unchosen rank is enabled, so the path is always a valid chain.
 */
export function RankFilters({ kind, species, path, onChange, className = "grid grid-cols-2 gap-3 lg:grid-cols-5 lg:gap-4" }: Props) {
  const id = useId();
  const firstSelect = useRef<HTMLSelectElement>(null);
  return (
    <div className={className}>
      {RANK_KEYS.map((rank, i) => {
        const options = optionsAt(species, path, i);
        const chosen = path[i] ?? "";
        const selectId = `${id}-${rank}`;
        return (
          <div key={rank} className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={selectId} className="font-heading text-[0.8125rem] font-semibold text-muted">
              {rankLabel(kind, rank)}
            </label>
            <div className="relative">
              <select
                ref={i === 0 ? firstSelect : undefined}
                id={selectId}
                value={chosen}
                disabled={i > path.length}
                onChange={(e) => onChange(e.target.value ? [...path.slice(0, i), e.target.value] : path.slice(0, i))}
                className={`min-h-11 w-full appearance-none truncate rounded-xl border bg-card py-2 pl-4 pr-10 font-heading text-[0.9375rem] font-semibold disabled:border-line disabled:bg-subtle disabled:text-muted ${
                  chosen ? "border-[1.5px] border-action text-primary" : "border-field-line text-muted"
                }`}
              >
                <option value="">All</option>
                {options.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <Icon name="chevron-right" size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-primary" />
            </div>
          </div>
        );
      })}
      {path.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onChange([]);
            firstSelect.current?.focus(); // this button disappears once nothing is chosen
          }}
          className="col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 self-end font-heading text-[0.9375rem] font-semibold text-link hover:underline lg:col-span-5 lg:justify-self-end"
        >
          <Icon name="close" size={16} />
          Clear filters
        </button>
      )}
    </div>
  );
}
