# Species Page Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (CJ chose native, inline execution). Steps use checkbox (`- [ ]`) syntax. **No commit steps:** CJ approves commits; one commit at the end, only on their go-ahead.

**Goal:** Build `/species`: browse the arboretum by taxonomic drill-down (grid or rows), filter by rank, and search by name with best match first, all with placeholder data.

**Architecture:** The server page loads every species once and hands it to one client component, `SpeciesBrowser`. That component owns the state (kind, taxonomic path, search text, view), mirrors it into the URL with the native History API (no `next/navigation` hooks, so it works in jsdom tests), and derives everything else (taxa grids, filter options, search results) from pure modules in `src/data` and `src/lib`. The masonry grid is a pure layout function plus a thin component.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind v4 tokens already in `globals.css`, Vitest + Testing Library (existing setup).

**Spec:** `docs/superpowers/specs/2026-11-29-species-page-design.md`. The Figma file's "Species" page holds a partial mockup (desktop browse verified; search and rows frames built but unviewed; no phone frames). The spec wins where they differ.

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before Next-specific code (AGENTS.md). `searchParams` is a Promise; prerendering is the default, so URL-dependent reads sit inside `<Suspense>`.
- Home-page conventions carry over: tokens from `globals.css` (`bg-page`, `bg-subtle`, `bg-card`, `text-primary`, `text-muted`, `text-accent`, `text-link`, `border-line`, `bg-action`, `text-on-dark`, `container-site`, `eyebrow`, `font-heading`, `text-h2`, `text-h3`); 44px minimum touch targets; focus outline comes from the global `:focus-visible` rule; motion classes are `motion-safe:`.
- Server-only data stays behind `import "server-only"` (`src/data/species.ts`, `src/data/home.ts`). Everything the browser imports (`taxonomy.ts`, `search.ts`, `species-query.ts`, `types.ts`) must not import server-only modules.
- Taxonomy ranks (internal keys): `top` (Division for plants, Phylum for animals), `class`, `order`, `family`, `genus`, then species. URL params: `division` (plants) or `phylum` (animals), `class`, `order`, `family`, `genus`, plus `kind`, `q`, `view`.
- Defaults: `kind=plants`, `view=grid`; defaults are omitted from built URLs; unknown values are ignored.
- Search tiers (best first): exact, starts-with, word-starts-with, substring, typo (edit distance ≤1 for queries of 4–6 chars, ≤2 for 7+, none under 4). Ignore case and accents. Ties: shorter name, then alphabetical. At most 8 group cards shown before a "Show all N groups" button.
- Masonry columns: 2 under 700px container width, 3 under 960px, else 4. Gap 16px under 700px, else 24px. Card body heights are fixed constants (taxon 148px, species 116px) so heights are computable.
- Every new state (loading, error, empty) has its own test. Never show the empty state while data is loading or errored.

## Review Focus

1. **Garbage URLs:** unknown `kind`, a deep param with no parents (`?genus=Pterocarpus`), values that match nothing, repeated params (`?q=a&q=b`), `view=bogus`. Expect sensible defaults or a "Nothing recorded here yet" state, never a crash or blank page.
2. **Search edge input:** empty or whitespace-only `q`, one-character queries (no typo matching), accented input, a query matching nothing (empty state with escape routes), `%`/`<`/regex characters.
3. **Odd data:** a kind with zero species, a species with an empty/whitespace taxonomy value, duplicate common names, very long names (clamped, no overflow), hybrid names with `×`.
4. **History:** drill down then Back; switch kind then Back; typing replaces the current entry instead of piling up; phone filter sheet closes on Back.
5. **Focus and keyboard:** after a drill, filter change or crumb click, focus lands on the level heading; the whole page works by keyboard; the kind switch responds to arrow keys.

---

### Task 1: Types and placeholder species data

**Files:**
- Modify: `src/data/types.ts`, `src/data/home.ts`
- Create: `src/data/species.ts`
- Test: `src/data/__tests__/species.test.ts` (and the existing `home.test.ts` must still pass)

**Interfaces:**
- Produces in `types.ts`:
  - `RankKey = "top" | "class" | "order" | "family" | "genus"`
  - `Taxonomy = Record<RankKey, string>`
  - `Species` gains `taxonomy: Taxonomy` and `photoAspect: number` (width ÷ height)
  - `Taxon = { rank: RankKey; name: string; commonName?: string; path: string[]; speciesCount: number; childCount: number; aspect: number }`
- Produces in `species.ts` (`import "server-only"`): `getAllSpecies(): Promise<Species[]>` and `getTaxonCommonNames(): Promise<Record<string, string>>` (taxon name → common/descriptive name, e.g. `Fabales` → `Legumes and allies`).
- `home.ts`: `getFeaturedSpecies()` now returns the same six featured species (slugs narra, banaba, molave, philippine-bulbul, philippine-pied-fantail, common-rose) taken from `getAllSpecies()`, so slugs agree everywhere.

- [ ] **Step 1: Write the failing tests** in `species.test.ts`: slugs are unique; every species has all five non-blank taxonomy values and a `photoAspect` in `[0.6, 1.4]`; both kinds are non-empty; plants have ≥ 35 and animals ≥ 20 species; `Fabales` holds ≥ 8 plant species across ≥ 6 genera including `Pterocarpus` (Narra, *Pterocarpus indicus*); the featured six come back in `getFeaturedSpecies()` with taxonomy attached; every taxon name used by any species that has an entry in `getTaxonCommonNames()` maps to a non-empty string.
- [ ] **Step 2: Run** `npx vitest run src/data` — Expected: FAIL (module/fields missing).
- [ ] **Step 3: Implement** `species.ts` as a typed const list of real Philippine species with correct taxonomy: plants under Magnoliophyta › Magnoliopsida (orders Fabales, Malvales, Myrtales, Sapindales, Lamiales, Rosales, Malpighiales, Fagales) plus ferns (Pteridophyta › Polypodiopsida › Polypodiales › Pteridaceae › *Pteris ensiformis*, *Pteris vittata*); animals under Chordata (Aves, Reptilia, Mammalia, Amphibia) and Arthropoda (Insecta: Lepidoptera, Odonata, Coleoptera). `photoAspect` cycles through 0.8, 1, 0.75, 1.333, 0.667. Update `types.ts` and `home.ts` accordingly.
- [ ] **Step 4: Run** `npx vitest run` — Expected: all PASS (home tests included).

### Task 2: Name search ranking

**Files:**
- Create: `src/data/search.ts`
- Test: `src/data/__tests__/search.test.ts`

**Interfaces:**
- Produces: `normalizeText(s: string): string` (lowercase, strip diacritics, collapse whitespace, trim); `matchTier(query: string, name: string): number | null` (0 exact … 4 typo; `null` = no match); `rankMatches<T>(query: string, items: T[], namesOf: (item: T) => string[]): T[]` (empty/whitespace query → `[]`).

- [ ] **Step 1: Failing tests:** tier ordering exact < prefix < word-prefix < substring < typo; `"Bañaba"` matches `"banaba"`; `"narr"` ranks `Narra` above `Philippine narra tree`; `"narrra"` (6 chars, one extra letter) typo-matches `Narra`; `"nar"` does **not** typo-match `Naga` (under 4 chars); `"zzz"` → `[]`; whitespace/empty → `[]`; an item's rank is its best-matching name across `namesOf`; ties break by shorter name then alphabetical; regex characters (`"a(b"`) don't throw.
- [ ] **Step 2: Run** `npx vitest run src/data/__tests__/search.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** with a small Levenshtein helper; compare typo candidates against the whole name and each word of it.
- [ ] **Step 4: Run** the same file — Expected: PASS.

### Task 3: Taxonomy tree helpers

**Files:**
- Create: `src/data/taxonomy.ts`
- Test: `src/data/__tests__/taxonomy.test.ts` (build a small inline `Species[]` fixture; do not import server-only data)

**Interfaces:**
- Consumes: `Species`, `Taxon`, `RankKey`, `Kind` from `types.ts`; `rankMatches` from `search.ts`.
- Produces:
  - `RANK_KEYS: RankKey[]` (the five keys in order)
  - `rankLabel(kind: Kind, rank: RankKey): string` ("Division"/"Phylum", "Class", "Order", "Family", "Genus")
  - `rankPlural(kind: Kind, rank: RankKey): string` ("Divisions"/"Phyla", "Classes", "Orders", "Families", "Genera")
  - `normalizePath(species: Species[], selected: Partial<Record<RankKey, string>>): { path: string[]; matched: boolean }` (fills missing parents from the data; `matched: false` and `path: []` when nothing fits)
  - `speciesInPath(species: Species[], path: string[]): Species[]`
  - `childrenAt(species: Species[], path: string[], commonNames?: Record<string, string>): Taxon[]` (next rank, alphabetical; `path` length 0–4)
  - `optionsAt(species: Species[], path: string[], index: number): string[]` (sorted distinct names for rank `index` given `path.slice(0, index)`)
  - `aspectFor(key: string): number` (deterministic, from the five aspect values)
  - `describeCount(taxon: Taxon, kind: Kind): string` ("12 species · 4 genera", "1 species · 1 family", genus → "2 species")
  - `searchScope(species: Species[], path: string[], query: string, commonNames?: Record<string, string>): { groups: Taxon[]; species: Species[] }` (groups = taxa below the current path whose name or common name matches, deduped, ranked; species ranked by common + scientific name, within the path)

- [ ] **Step 1: Failing tests:** `childrenAt([], …)` for plants at root returns divisions alphabetically with correct `speciesCount`/`childCount`; `childrenAt` after `["Magnoliophyta","Magnoliopsida"]` returns orders; `normalizePath(sp, {genus:"Pterocarpus"})` fills `["Magnoliophyta","Magnoliopsida","Fabales","Fabaceae","Pterocarpus"]`; a selection matching nothing → `{path: [], matched: false}`; `optionsAt` cascades (families only within the chosen order); `describeCount` pluralises ("1 family", "2 families", "genera"); `searchScope` finds the genus group `Pterocarpus` and the species `Narra` for `"pter"`, ranks `Pterocarpus` before a substring-only match, respects `path` (searching inside Fabales never returns a fern), matches a taxon by common name (`"legumes"` → Fabales); a species with a blank taxonomy value is skipped from groups without throwing.
- [ ] **Step 2: Run** `npx vitest run src/data/__tests__/taxonomy.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** the functions above (pure, no I/O).
- [ ] **Step 4: Run** the file, then `npx vitest run` — Expected: PASS.

### Task 4: URL state parse/build

**Files:**
- Create: `src/data/species-query.ts`
- Test: `src/data/__tests__/species-query.test.ts`

**Interfaces:**
- Consumes: `normalizePath` from `taxonomy.ts`.
- Produces: `BrowseState = { kind: Kind; path: string[]; q: string; view: "grid" | "rows" }`; `parseBrowseState(input: string | URLSearchParams | Record<string, string | string[] | undefined>, all: Species[]): BrowseState`; `buildSearch(state: BrowseState): string` (returns `""` or `"?kind=animals&phylum=…&q=…&view=rows"`; omits defaults and empty values; uses `division` for plants, `phylum` for animals).

- [ ] **Step 1: Failing tests:** `?kind=animals&q=bul` (old home links) parse correctly; missing kind → plants; unknown kind/view → defaults; repeated `q` → first value; `?genus=Pterocarpus` expands to the full path; unmatched values → `path: []`; `buildSearch(parse(x))` round-trips for several states; a `q` of `a b&c` round-trips encoded; defaults produce `""`.
- [ ] **Step 2: Run** the file — Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the file — Expected: PASS.

### Task 5: Masonry layout and component

**Files:**
- Create: `src/lib/masonry.ts`, `src/components/species/Masonry.tsx`
- Test: `src/lib/__tests__/masonry.test.ts`, `src/components/__tests__/masonry.test.tsx`

**Interfaces:**
- Produces: `columnsFor(width: number): 2 | 3 | 4`; `layoutMasonry(items: { aspect: number; bodyH: number }[], width: number, cols: number, gap: number): { positions: { x: number; y: number; w: number; h: number }[]; height: number }` (each item goes to the shortest column, leftmost on ties; card `h = w / aspect + bodyH`).
- `Masonry` (client): `({ items, label }: { items: { key: string; aspect: number; bodyH: number; node: ReactNode }[]; label: string })`. Renders one `<ul aria-label={label}>` in the given (ranked) DOM order. Before its width is measured (SSR, jsdom) items render in normal flow in a 2-column grid; once measured via `ResizeObserver` it switches to absolutely positioned `<li>`s from `layoutMasonry`.

- [ ] **Step 1: Failing tests (pure):** `columnsFor(699)=2`, `(700)=3`, `(960)=4`; with 4 equal items and 2 columns, positions are (0,0),(w+gap,0),(0,…),(w+gap,…); a tall first item sends item 3 into column 2; total height equals the tallest column; zero items → height 0. **Component:** renders all items as `listitem`s in the given order with the `aria-label`; renders nothing but an empty list for `[]` (no crash).
- [ ] **Step 2: Run** `npx vitest run src/lib src/components/__tests__/masonry.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement.** Use `useLayoutEffect` to read the width and subscribe to `ResizeObserver`; clean up on unmount.
- [ ] **Step 4: Run** the two files — Expected: PASS.

### Task 6: Shared Plants/Animals switch (and arrow keys)

**Files:**
- Create: `src/components/ui/SegmentedSwitch.tsx`
- Modify: `src/components/home/SpeciesShowcase.tsx` (use the shared switch)
- Test: `src/components/__tests__/switch.test.tsx`; existing `showcase.test.tsx` must still pass unchanged.

**Interfaces:**
- Produces: `SegmentedSwitch<K extends string>({ options, value, onChange, label }: { options: { value: K; label: string; icon: "leaf" | "paw" }[]; value: K; onChange: (v: K) => void; label: string })`: a `radiogroup` with roving tabindex. ArrowRight/ArrowDown select the next option and ArrowLeft/ArrowUp the previous (wrapping), moving focus with them; Home/End jump to the first/last.

- [ ] **Step 1: Failing tests:** renders two radios, the active one `aria-checked`; click calls `onChange`; ArrowRight on Plants calls `onChange("animals")` and focuses Animals; ArrowLeft on Plants wraps to Animals; only the checked radio has `tabIndex=0`.
- [ ] **Step 2: Run** `npx vitest run src/components/__tests__/switch.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement** the switch with the exact classes the showcase uses today, and swap it into `SpeciesShowcase` (`choose` keeps resetting the index).
- [ ] **Step 4: Run** `npx vitest run` — Expected: all PASS (showcase tests included).

### Task 7: Result cards and rows

**Files:**
- Create: `src/components/species/TaxonCard.tsx`, `SpeciesCard.tsx`, `ResultRow.tsx`; export `TAXON_BODY_H = 148`, `SPECIES_BODY_H = 116` from `TaxonCard.tsx`/`SpeciesCard.tsx`.
- Test: `src/components/__tests__/species-cards.test.tsx`

**Interfaces:**
- Consumes: `Taxon`, `Species`, `Kind`; `describeCount`, `rankLabel`; `PhotoPlaceholder`.
- Produces (all client-safe, no state): `TaxonCard({ taxon, kind, href, onSelect })`, `SpeciesCard({ species, href })`, `ResultRow({ item, kind, href, onSelect })` where `item` is `{ type: "taxon"; taxon: Taxon } | { type: "species"; species: Species }`. Taxon links are real `<a href>`; `onSelect` runs on a plain left-click (not with modifier keys) and calls `preventDefault`.

- [ ] **Step 1: Failing tests:** taxon card shows the rank eyebrow, name, common name and `describeCount`; a plain click calls `onSelect` and prevents navigation, a ctrl-click does not call it; genus and species Latin names render in `<i>`/italic, family names do not; species card shows common name, italic scientific name and family and links to `/species/{slug}`; the photo placeholder is decorative (no duplicate accessible name per card); a 120-character name renders without throwing; the row variant shows the same text plus a chevron.
- [ ] **Step 2: Run** the file — Expected: FAIL.
- [ ] **Step 3: Implement** with `line-clamp-2` on names, fixed body heights via `style`, `motion-safe:` hover lift and shadow, `aspect-ratio` from `taxon.aspect`/`species.photoAspect`.
- [ ] **Step 4: Run** the file — Expected: PASS.

### Task 8: Controls (search, teaser, breadcrumb, view toggle, filters, sheet)

**Files:**
- Create under `src/components/species/`: `SearchField.tsx`, `DescribeTeaser.tsx`, `Breadcrumb.tsx`, `ViewToggle.tsx`, `RankFilters.tsx`, `FilterSheet.tsx`
- Test: `src/components/__tests__/species-controls.test.tsx`
- Before writing `FilterSheet`, read `src/components/home/AnalyticsPanel.tsx` (phone sheet pattern: focus trap, Escape, scroll lock, `sheet-up`) and `src/components/layout/useBackToClose.ts`; reuse the hook with id `"filters"`.

**Interfaces:**
- `SearchField({ value, onChange, onClear }: …)`: `<input type="search">` labelled "Search species" with the placeholder from the spec; a "Clear search" button appears when `value` is non-empty; Escape clears.
- `DescribeTeaser()`: a link "Describe it" to `/species/describe` inside the "Know what it looks like but not its name?" card.
- `Breadcrumb({ rootLabel, trail, onNavigate, searching }: { rootLabel: string; trail: string[]; onNavigate: (depth: number) => void; searching?: string })`: `<nav aria-label="Breadcrumb">`; every crumb but the last is a link/button calling `onNavigate(depth)` (0 = root); the last has `aria-current="page"`. While `searching` is set it shows that text instead.
- `ViewToggle({ value, onChange })`: two buttons "Grid view"/"Rows view" with `aria-pressed`.
- `RankFilters({ kind, species, path, onChange }: …)`: five labelled `<select>`s (Division or Phylum, Class, Order, Family, Genus); each lists "All" plus `optionsAt(...)`; selects deeper than `path.length` are `disabled`; changing select *i* calls `onChange(path.slice(0, i).concat(value))` or `onChange(path.slice(0, i))` for "All"; "Clear filters" appears when `path.length > 0`.
- `FilterSheet({ open, onClose, activeCount, resultLabel, children })`: bottom-sheet `dialog` "Filters" with a "Show {resultLabel}" button that closes it; a "Filters" trigger button with an active-count badge is rendered by the browser (phone/tablet only).

- [ ] **Step 1: Failing tests:** search field clear button and Escape; teaser href; breadcrumb crumbs call `onNavigate` with the right depth and the last is not interactive; view toggle `aria-pressed` and callbacks; rank filters cascade (only families of the chosen order), deeper selects disabled, choosing "All" truncates, "Clear filters" calls `onChange([])`; sheet opens/closes, Escape closes it, focus returns to the trigger, Back button closes it (history `popstate` as in the analytics tests).
- [ ] **Step 2: Run** the file — Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the file — Expected: PASS.

### Task 9: `SpeciesBrowser` (state, URL, search, drill-down, states)

**Files:**
- Create: `src/components/species/SpeciesBrowser.tsx`, `ResultsSkeleton.tsx`
- Test: `src/components/__tests__/species-browser.test.tsx` (inline fixture species + common names)
- First check `node_modules/next/dist/docs/01-app/` for the native `window.history.pushState`/`replaceState` guidance and follow it.

**Interfaces:**
- Consumes: everything from Tasks 2–8.
- Produces: `SpeciesBrowser({ species, commonNames, initial }: { species: Species[]; commonNames: Record<string, string>; initial: BrowseState })` (client). Renders: eyebrow + `<h1>Species</h1>`, `SegmentedSwitch` (Plants/Animals), `SearchField`, `DescribeTeaser`, a sticky toolbar (breadcrumb, result count in an `aria-live="polite"` status, `ViewToggle`, `RankFilters` on `lg`, the "Filters" button + `FilterSheet` below `lg`), then the level heading (`<h2 tabIndex={-1}>`, e.g. "Orders in Magnoliopsida", "Species in Pterocarpus", or "Groups"/"Species" while searching) and results as `Masonry` (grid) or a rows list.
- Behaviour: state `{kind, path, q, view}`; drill, crumb, filter change, kind switch and view toggle call `history.pushState(null, "", pathname + buildSearch(state))`; typing updates state immediately and calls `history.replaceState` after 250ms; a `popstate` listener re-parses `location.search`; kind switch clears the path and keeps `q`; after drill/crumb/filter changes (not typing) focus moves to the level heading; at path length 5 the results are that genus's species (cards link to `/species/{slug}`); with a query, `searchScope` drives a "Groups" block (first 8, plus a "Show all N groups" button) above a "Species" block; the status text reads "{n} {plural rank}" or "{n} results".
- States: no results for a query → "No matches for “{q}”" with "Clear search" and a "Describe it" link; path matched nothing or empty list → "Nothing recorded here yet." with "Clear filters"; a kind with zero species → "No {plants|animals} recorded yet."

- [ ] **Step 1: Failing tests:** initial render from `initial` (plants root shows the divisions); clicking a taxon card shows the next level, pushes a history entry (`history.length` grows, `location.search` updated) and moves focus to the level heading; `popstate` restores the previous level; typing replaces rather than pushes (`history.length` unchanged) and URL updates after the debounce (use fake timers); a query shows Groups then Species with the best match first; searching with a drilled path keeps scope inside it; switching kind keeps `q`, clears the path; view toggle switches to rows and into the URL; "Show all" reveals groups beyond 8 (fixture with 9 matching genera); the three empty states; zero-species kind; garbage `initial.path` (`[]`) renders the root without error; the species-level results link to `/species/{slug}`.
- [ ] **Step 2: Run** the file — Expected: FAIL.
- [ ] **Step 3: Implement.** `ResultsSkeleton` is the loading shape (8 pulsing blocks of mixed heights, `aria-busy`, `motion-safe:animate-pulse`), reusing the skeleton look from `src/components/home/Skeletons.tsx`.
- [ ] **Step 4: Run** the file, then `npx vitest run` — Expected: PASS.

### Task 10: Page wiring, stub route, verification

**Files:**
- Modify: `src/app/species/page.tsx`
- Create: `src/app/species/describe/page.tsx` (uses `StubPage`, title "Search by description")
- Modify: `src/data/nav.ts` only if the active-link logic needs it (check `SiteHeader`/`MenuPanel`; otherwise leave)
- Test: `src/app/__tests__/species-page.test.ts` (parsing of the server `searchParams` shape into `initial`; the loader is thin)
- Screenshots to `docs/screenshots/arbornet-species-{desktop-1440,tablet-768,phone-390,phone-360}.png` plus `arbornet-species-search-desktop-1440.png` and `arbornet-species-filters-phone-390.png`.

**Interfaces:**
- `page.tsx`: `SiteHeader alwaysShowBar`, `<main id="main">` containing `<SectionBoundary name="Species"><Suspense fallback={<ResultsSkeleton/>}><BrowserLoader searchParams={searchParams}/></Suspense></SectionBoundary>`, then the home `ContactSection` footer in its own `Section` with `ContactSkeleton`. `BrowserLoader` awaits `searchParams`, `getAllSpecies()`, `getTaxonCommonNames()`, builds `initial` with `parseBrowseState`, and renders `SpeciesBrowser`. Metadata title "Species — ArborNet".

- [ ] **Step 1: Failing test** for the thin parsing helper (extract `toInitialState(searchParams, species)` into `src/app/species/initial-state.ts` if needed): array-valued and undefined params, old home links.
- [ ] **Step 2: Run** it — Expected: FAIL. **Step 3: Implement** the page, loader and describe stub. **Step 4: Run** `npx vitest run` — Expected: all PASS.
- [ ] **Step 5: Quality gates:** `npm run lint` and `npm run build` pass (output filtered with `| tail -30`).
- [ ] **Step 6: Run in the browser:** start `npm run start` via Bash in the background (stop it by PID later, never by name); check `/species`, `/species?kind=animals`, `/species?kind=plants&q=narra`, `/species?genus=Pterocarpus`, `/species/describe`, `/species/narra` return 200 with no console errors; click through a drill-down and Back; check no sideways scroll at 1440, 768, 390 and 360 (reuse `shots/capture.mjs` from the earlier scratchpad); capture the screenshots listed above and send them to CJ.
