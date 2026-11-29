"use client";

type View = "grid" | "rows";

const GridIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <rect x="1" y="1" width="8" height="8" rx="2" />
    <rect x="11" y="1" width="8" height="8" rx="2" />
    <rect x="1" y="11" width="8" height="8" rx="2" />
    <rect x="11" y="11" width="8" height="8" rx="2" />
  </svg>
);

const RowsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <rect x="1" y="2" width="18" height="3" rx="1.5" />
    <rect x="1" y="8.5" width="18" height="3" rx="1.5" />
    <rect x="1" y="15" width="18" height="3" rx="1.5" />
  </svg>
);

export function ViewToggle({ value, onChange }: { value: View; onChange: (view: View) => void }) {
  return (
    <div role="group" aria-label="Display" className="inline-flex gap-1 rounded-full bg-subtle p-1">
      {(
        [
          { view: "grid", label: "Grid view", Icon: GridIcon },
          { view: "rows", label: "Rows view", Icon: RowsIcon },
        ] as const
      ).map(({ view, label, Icon }) => {
        const on = value === view;
        return (
          <button
            key={view}
            type="button"
            aria-label={label}
            aria-pressed={on}
            onClick={() => onChange(view)}
            className={`grid size-11 place-items-center rounded-full transition-colors ${on ? "bg-action text-on-dark" : "text-primary hover:bg-card/60"}`}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}
