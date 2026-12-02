"use client";

import { useState } from "react";

const PAGE_SIZE = 10;

/** Client-side "filter by tag + load more" state shared by the posts and publications feeds. */
export function useTagFeed<T>(items: T[], getTag: (item: T) => string) {
  const [tag, setTag] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE_SIZE);

  const tags = [...new Set(items.map(getTag))];
  const filtered = tag ? items.filter((i) => getTag(i) === tag) : items;

  return {
    tag,
    tags,
    visible: filtered.slice(0, shown),
    hasMore: filtered.length > shown,
    choose(next: string | null) {
      setTag(next);
      setShown(PAGE_SIZE);
    },
    loadMore() {
      setShown((n) => n + PAGE_SIZE);
    },
  };
}

export function TagFilter({
  label,
  tags,
  value,
  onChange,
}: {
  label: string;
  tags: string[];
  value: string | null;
  onChange: (tag: string | null) => void;
}) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {[null, ...tags].map((t) => {
        const active = t === value;
        return (
          <button
            key={t ?? "all"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t)}
            className={`shrink-0 rounded-full border px-4 py-2 font-heading text-[0.9375rem] font-semibold transition-colors ${
              active ? "border-action bg-action text-on-dark" : "border-line bg-card text-primary hover:bg-subtle"
            }`}
          >
            {t ?? "All"}
          </button>
        );
      })}
    </div>
  );
}
