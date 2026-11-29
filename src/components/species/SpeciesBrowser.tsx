"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { OVERLAY_KEY } from "@/components/layout/useBackToClose";
import { Button } from "@/components/ui/Button";
import { SegmentedSwitch } from "@/components/ui/SegmentedSwitch";
import { buildSearch, parseBrowseState, type BrowseState } from "@/data/species-query";
import { childrenAt, RANK_KEYS, rankLabel, rankPlural, searchScope, speciesInPath } from "@/data/taxonomy";
import type { Kind, Species, Taxon } from "@/data/types";
import { Breadcrumb } from "./Breadcrumb";
import { DescribeTeaser } from "./DescribeTeaser";
import { FilterSheet } from "./FilterSheet";
import { Masonry } from "./Masonry";
import { RankFilters } from "./RankFilters";
import { ResultRow, type RowItem } from "./ResultRow";
import { SearchField } from "./SearchField";
import { SpeciesCard, SPECIES_BODY_H } from "./SpeciesCard";
import { TaxonCard, TAXON_BODY_H } from "./TaxonCard";
import { ViewToggle } from "./ViewToggle";

type Props = {
  /** Every species, both kinds — switching Plants/Animals never needs another request. */
  species: Species[];
  commonNames: Record<string, string>;
  initial: BrowseState;
};

type Item = { key: string; aspect: number; bodyH: number; href: string; row: RowItem; node: ReactNode };

const BASE = "/species";
const KIND_OPTIONS = [
  { value: "plants", label: "Plants", icon: "leaf" },
  { value: "animals", label: "Animals", icon: "paw" },
] as const;
const KINGDOM: Record<Kind, string> = { plants: "Plantae", animals: "Animalia" };
const GROUP_CAP = 8;
const TYPING_DELAY_MS = 250;
const headingClass = "font-heading text-h3 font-semibold text-primary";

export function SpeciesBrowser({ species, commonNames, initial }: Props) {
  // The router's view of the URL. It can differ from the server's `initial` (e.g. Back from a species
  // page restores an older page payload), so it wins when present.
  const urlSearch = useSearchParams()?.toString() ?? null;
  const initialSearch = buildSearch(initial).slice(1);
  const [state, setState] = useState<BrowseState>(() =>
    urlSearch !== null && urlSearch !== initialSearch ? parseBrowseState(urlSearch, species) : initial,
  );
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusRequest = useRef(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Follow URL changes we didn't make (menu links, Back from elsewhere). The router reports our own
  // writes back a moment later, possibly after more typing, so those are recognised and ignored.
  const [seenSearch, setSeenSearch] = useState(urlSearch);
  const [lastWritten, setLastWritten] = useState(urlSearch ?? initialSearch);
  if (urlSearch !== seenSearch) {
    setSeenSearch(urlSearch);
    if (urlSearch !== null && urlSearch !== lastWritten) {
      setLastWritten(urlSearch);
      setState(parseBrowseState(urlSearch, species));
    }
  }

  const { kind, path, view } = state;
  const query = state.q.trim() ? state.q : "";
  const searching = query !== "";
  const kindSpecies = useMemo(() => species.filter((s) => s.kind === kind), [species, kind]);

  // Move focus to the level heading after the user drills, jumps up or opens a group.
  useEffect(() => {
    if (focusRequest.current) {
      focusRequest.current = false;
      headingRef.current?.focus();
    }
  });

  // Browser Back/Forward: the URL is the source of truth.
  useEffect(() => {
    const onPop = () => {
      clearTimeout(typingTimer.current);
      setState(parseBrowseState(window.location.search, species));
      setLastWritten(window.location.search.slice(1));
      setShowAllGroups(false);
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      clearTimeout(typingTimer.current);
    };
  }, [species]);

  const commit = useCallback((next: BrowseState, opts?: { focus?: boolean }) => {
    clearTimeout(typingTimer.current);
    setState(next);
    setShowAllGroups(false);
    if (opts?.focus) focusRequest.current = true;
    const search = buildSearch(next);
    setLastWritten(search.slice(1));
    const url = BASE + search;
    if (url === window.location.pathname + window.location.search) return;
    // While the phone filter sheet is open it owns the current history entry: update that entry
    // (keeping its marker) so one Back press still closes the sheet.
    const overlay = window.history.state?.[OVERLAY_KEY] === "filters";
    if (overlay) window.history.replaceState(window.history.state, "", url);
    else window.history.pushState(null, "", url);
  }, []);

  function onType(q: string) {
    const next = { ...state, q };
    setState(next);
    setShowAllGroups(false);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      const search = buildSearch(next);
      setLastWritten(search.slice(1));
      window.history.replaceState(window.history.state, "", BASE + search);
    }, TYPING_DELAY_MS);
  }

  const selectTaxon = (t: Taxon) => commit({ ...state, path: t.path, q: "" }, { focus: true });
  const hrefFor = (next: BrowseState) => BASE + buildSearch(next);

  const taxonItem = (t: Taxon): Item => {
    const href = hrefFor({ ...state, path: t.path, q: "" });
    return {
      key: t.path.join("/"),
      aspect: t.aspect,
      bodyH: TAXON_BODY_H,
      href,
      row: { type: "taxon", taxon: t },
      node: <TaxonCard taxon={t} kind={kind} href={href} onSelect={selectTaxon} />,
    };
  };
  const speciesItem = (s: Species): Item => {
    const href = `/species/${s.slug}`;
    return {
      key: s.slug,
      aspect: s.photoAspect,
      bodyH: SPECIES_BODY_H,
      href,
      row: { type: "species", species: s },
      node: <SpeciesCard species={s} href={href} />,
    };
  };

  const scope = useMemo(
    () => (searching ? searchScope(kindSpecies, path, query, commonNames) : null),
    [searching, kindSpecies, path, query, commonNames],
  );
  const taxa = useMemo(() => (searching ? [] : childrenAt(kindSpecies, path, commonNames)), [searching, kindSpecies, path, commonNames]);
  const leaf = useMemo(
    () =>
      !searching && path.length === RANK_KEYS.length
        ? speciesInPath(kindSpecies, path).sort((a, b) => a.commonName.localeCompare(b.commonName))
        : [],
    [searching, kindSpecies, path],
  );

  const nextRank = RANK_KEYS[path.length];
  const total = scope ? scope.groups.length + scope.species.length : taxa.length + leaf.length;
  const countLabel = searching
    ? `${total} ${total === 1 ? "result" : "results"}`
    : nextRank
      ? `${taxa.length} ${(taxa.length === 1 ? rankLabel(kind, nextRank) : rankPlural(kind, nextRank)).toLowerCase()}`
      : `${leaf.length} species`;

  const heading = (text: string, first: boolean) => (
    <h2 ref={first ? headingRef : undefined} tabIndex={-1} className={headingClass}>
      {text}
    </h2>
  );

  const block = (items: Item[], label: string) =>
    view === "rows" ? (
      <ul aria-label={label} className="overflow-hidden rounded-[20px] border border-line bg-card">
        {items.map((it) => (
          <li key={it.key}>
            <ResultRow item={it.row} kind={kind} href={it.href} onSelect={selectTaxon} />
          </li>
        ))}
      </ul>
    ) : (
      <Masonry label={label} items={items.map(({ key, aspect, bodyH, node }) => ({ key, aspect, bodyH, node }))} />
    );

  function results() {
    if (scope) {
      if (total === 0) {
        return (
          <section aria-label="No results" className="flex flex-col items-start gap-4 py-6 lg:py-10">
            {heading(`No matches for “${query}”`, true)}
            <p className="max-w-xl text-muted">
              Check the spelling, search all {kind}, or describe what you saw instead.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" arrow={false} onClick={() => commit({ ...state, q: "" }, { focus: true })}>
                Clear search
              </Button>
              <Button href="/species/describe">Describe it</Button>
            </div>
          </section>
        );
      }
      const shown = showAllGroups ? scope.groups : scope.groups.slice(0, GROUP_CAP);
      return (
        <div className="flex flex-col gap-12">
          {scope.groups.length > 0 && (
            <div className="flex flex-col gap-6">
              {heading("Groups", true)}
              {block(shown.map(taxonItem), "Groups")}
              {!showAllGroups && scope.groups.length > GROUP_CAP && (
                <Button variant="secondary" arrow={false} className="self-start" onClick={() => setShowAllGroups(true)}>
                  Show all {scope.groups.length} groups
                </Button>
              )}
            </div>
          )}
          {scope.species.length > 0 && (
            <div className="flex flex-col gap-6">
              {heading("Species", scope.groups.length === 0)}
              {block(scope.species.map(speciesItem), "Species")}
            </div>
          )}
        </div>
      );
    }

    if (taxa.length === 0 && leaf.length === 0) {
      const none = path.length === 0;
      return (
        <section aria-label="No results" className="flex flex-col items-start gap-4 py-6 lg:py-10">
          {heading(none ? `No ${kind} recorded yet.` : "Nothing recorded here yet.", true)}
          {!none && (
            <Button variant="secondary" arrow={false} onClick={() => commit({ ...state, path: [] }, { focus: true })}>
              Clear filters
            </Button>
          )}
        </section>
      );
    }

    const title =
      path.length === 0
        ? `${rankPlural(kind, "top")} of ${KINGDOM[kind]}`
        : nextRank
          ? `${rankPlural(kind, nextRank)} in ${path[path.length - 1]}`
          : `Species in ${path[path.length - 1]}`;
    return (
      <div className="flex flex-col gap-6">
        {heading(title, true)}
        {block(nextRank ? taxa.map(taxonItem) : leaf.map(speciesItem), title)}
      </div>
    );
  }

  const changePath = (next: string[]) => commit({ ...state, path: next });

  return (
    <div className="bg-page">
      <section className="container-site grid gap-6 pb-8 pt-[88px] md:pt-[104px] lg:grid-cols-[auto_1fr] lg:items-end lg:gap-14 lg:pt-[120px]">
        <div className="flex flex-col gap-4">
          <p className="eyebrow text-accent">Species</p>
          <h1 className="font-heading text-h2 font-bold leading-tight text-primary">Species</h1>
          <SegmentedSwitch
            label="Show plants or animals"
            options={KIND_OPTIONS}
            value={kind}
            onChange={(next) => commit({ kind: next, path: [], q: state.q, view })}
          />
        </div>
        <div className="flex flex-col gap-3.5">
          <SearchField value={state.q} onChange={onType} onClear={() => commit({ ...state, q: "" })} />
          <DescribeTeaser />
        </div>
      </section>

      <div className="sticky top-14 z-30 border-b border-line bg-page md:top-[72px]">
        <div className="container-site flex flex-col gap-2 py-2 lg:gap-3 lg:py-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="min-w-0 basis-full lg:flex-1 lg:basis-auto">
              <Breadcrumb
                rootLabel={KINGDOM[kind]}
                trail={path}
                onNavigate={(depth) => commit({ ...state, path: path.slice(0, depth) }, { focus: true })}
                searching={searching ? (path.length ? `Searching in ${path[path.length - 1]}` : `Searching all ${kind}`) : undefined}
                onSearchAll={searching && path.length ? () => commit({ ...state, path: [] }) : undefined}
                searchAllLabel={`Search all ${kind}`}
              />
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setSheetOpen(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-field-line px-4 font-heading text-[0.9375rem] font-semibold text-primary lg:hidden"
            >
              Filters
              {path.length > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-action text-xs text-on-dark">{path.length}</span>
              )}
            </button>
            <p role="status" className="ml-auto font-heading text-[0.9375rem] font-semibold text-muted lg:ml-0">
              {countLabel}
            </p>
            <ViewToggle value={view} onChange={(next) => commit({ ...state, view: next })} />
          </div>
          <div className="hidden pb-1 lg:block">
            <RankFilters kind={kind} species={kindSpecies} path={path} onChange={changePath} />
          </div>
        </div>
      </div>

      <div className="container-site pb-24 pt-8 lg:pt-10">{results()}</div>

      <FilterSheet open={sheetOpen} onClose={() => setSheetOpen(false)} resultLabel={countLabel}>
        <RankFilters kind={kind} species={kindSpecies} path={path} onChange={changePath} className="flex flex-col gap-4" />
      </FilterSheet>
    </div>
  );
}
