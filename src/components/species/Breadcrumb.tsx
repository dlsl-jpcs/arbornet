"use client";

import { Icon } from "@/components/ui/Icon";

type Props = {
  rootLabel: string;
  /** Names from the top rank down to the level being viewed. */
  trail: string[];
  /** Depth 0 is the root (the whole kingdom); depth n is `trail[n - 1]`. */
  onNavigate: (depth: number) => void;
  /** While searching, describes the scope instead of the trail ("Searching in Fabales"). */
  searching?: string;
  onSearchAll?: () => void;
  searchAllLabel?: string;
};

const crumbClass = "inline-flex min-h-11 items-center font-heading text-[0.9375rem] font-semibold";

export function Breadcrumb({ rootLabel, trail, onNavigate, searching, onSearchAll, searchAllLabel }: Props) {
  if (searching) {
    return (
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-4">
          <li className={`${crumbClass} text-primary`}>{searching}</li>
          {onSearchAll && (
            <li>
              <button type="button" onClick={onSearchAll} className={`${crumbClass} text-link hover:underline`}>
                {searchAllLabel ?? "Search everything"}
              </button>
            </li>
          )}
        </ol>
      </nav>
    );
  }

  const crumbs = [rootLabel, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="no-scrollbar flex items-center gap-1 overflow-x-auto whitespace-nowrap">
        {crumbs.map((name, depth) => {
          const current = depth === crumbs.length - 1;
          return (
            <li key={`${depth}-${name}`} className="flex items-center gap-1">
              {current ? (
                <span aria-current="page" className={`${crumbClass} text-primary`}>
                  {name}
                </span>
              ) : (
                <button type="button" onClick={() => onNavigate(depth)} className={`${crumbClass} text-link hover:underline`}>
                  {name}
                </button>
              )}
              {!current && <Icon name="chevron-right" size={16} className="shrink-0 text-muted" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
