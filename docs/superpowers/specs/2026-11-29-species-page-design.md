# Species page — design spec

**Route:** `/species` · **Status:** approved 2026-11-29 · **Builds on:** `2026-11-28-home-page-design.md` (same tokens, fonts, header, footer, motion rules)

## 1. Purpose

Students and researchers come here to find a species. They do it one of two ways:
- **Browse down the taxonomic hierarchy** when they know roughly what group it belongs to.
- **Search by name** when they know what it's called. The best match comes first.

Everything else on the page supports one of those two paths.

## 2. Decisions

1. The Plants/Animals switch stands in for the kingdom: Plants = Plantae, Animals = Animalia. The first grid shows that kingdom's top level.
2. The hierarchy is browsed one level at a time. Each level is one grid, and clicking a card opens the level below it.
   - Plants: Division › Class › Order › Family › Genus › Species
   - Animals: Phylum › Class › Order › Family › Genus › Species
3. Search returns matching **groups** (any rank) *and* **species**, ranked by how well the name matches.
4. Every rank also has its own filter, and the filters and the drill-down are the same state. Clicking a card sets that rank's filter; changing a filter moves the grid to that level.

> **Changed 2026-12-07:** decisions 1, 2 and 4 are replaced. Browsing now lists every species of the kind ("All plants"), and the rank filters narrow that list from broad to specific: Division or Phylum first, then Class, Order, Family and Genus, each unlocking only after the one above is chosen. Group (taxon) cards appear only in search results.
5. There are two display options: **Grid** (masonry, the default) and **Rows**.
6. "Search by description" is a small teaser card that links to another page (`/species/describe`, a stub for now).

## 3. Layout

Phone, top to bottom:

```
[ burger ]                       (fixed, as on home; scrolled bar always shown)
SPECIES                          eyebrow
Species                          h1
[ Plants | Animals ]             switch
[ 🔍 Search by common or scientific name    ✕ ]
┌ Know what it looks like but not its name?  ┐
└ Describe it →                              ┘
────────── sticky toolbar ──────────
Plantae › Magnoliophyta › …      breadcrumb, scrolls sideways
[ Filters (2) ]  24 results  [▦|☰]
────────────────────────────────────
Families in Fabales              level heading (h2)
[card][card]                     masonry, 2 columns
[card][card]
…
footer (the contact footer from home)
```

**Tablet (768px and up):** same order, masonry has 3 columns, and filters stay behind the Filters button.

**Desktop (1024px and up):**
- The header block sits on the left: eyebrow, h1 and switch, with the search bar beside them, taking about 60% of the width. The describe teaser sits under the search bar on the right.
- The sticky toolbar has two rows:
  - row 1: breadcrumb, result count, view toggle;
  - row 2: five rank selects in a row (Division or Phylum, Class, Order, Family, Genus), plus "Clear filters".
- Masonry has 4 columns.

Spacing uses `container-site` and `--gutter`. Masonry gaps are 16px on phone and 24px from 768px up.

## 4. Components

### Switch (Plants / Animals)
- The same look as the home showcase toggle, pulled out as a shared `SegmentedSwitch`.
- It's a `radiogroup`. Arrow keys move between options; this also fixes the home page minor.
- Switching kind clears the drilled path and keeps the search text.

### Search bar
- Large field with a search icon. Placeholder: "Search by common or scientific name".
- A clear (✕) button appears once there's text. Esc clears the field.
- Results update as you type, with no submit step. The result count is announced politely: "24 results".
- **Scope:** the current kind and the drilled-in path. While searching, the breadcrumb reads "Searching in Fabales" and has a "Search all plants" link.

### Describe teaser
- A one-line card on the subtle surface with a sky accent. Copy: "**Know what it looks like but not its name?** Describe it →". It links to `/species/describe`.
- It appears again in the "nothing found" state.

### Breadcrumb
- The root crumb is "Plantae" or "Animalia". Each crumb jumps to its level.
- The current level isn't a link and has `aria-current="page"`.

### Rank filters
- One `<select>` per rank, labelled with the rank name: "Division", "Class", and so on. Each lists only the children of the rank above, plus "All".
- Choosing a deeper rank fills in its parents; choosing a shallower rank clears the ones below it. "Clear filters" resets to the kingdom.
- **Phone and tablet:** a "Filters" button shows a badge with the number of active ranks. It opens a bottom sheet with the selects, "Clear all", and a primary "Show 24 results" button. The sheet uses the analytics panel pattern: focus trap, Esc closes, the back button closes on phone, scroll lock, `sheet-up` motion.

### View toggle
- Two icon buttons, "Grid view" and "Rows view", each with `aria-pressed`.

### Level heading
- Names the level being shown:
  - "Divisions of Plantae"
  - "Families in Fabales"
  - "Species in *Pterocarpus*"
  - while searching, the blocks are headed "Groups" and "Species".
- After a drill, focus moves to this heading (`tabIndex -1`) and the page scrolls to the top of the results, so keyboard and screen-reader users keep their place.

### Taxon card (grid)
- Rounded at 20px, like the post card. A photo placeholder sits on top; its height follows the photo's aspect ratio, with `ph-plant` or `ph-animal` tint.
- **Body:**
  - rank eyebrow, e.g. "FAMILY";
  - Latin name, e.g. "Fabaceae";
  - common name, muted: "Legume family";
  - count: "12 species · 4 genera".
  - Names are clamped to 2 lines.
- Latin names are italic only at genus and species level, following the naming convention.
- The whole card is one link. It's a real `href`, so "open in new tab" works. A normal click drills in instantly, with no server round trip.
- Hover lifts the card with a shadow and a sky-tinted name; keyboard focus uses the standard outline. Both are reduced-motion safe.

### Species card (grid)
- Same frame as the taxon card.
- Body: common name ("Narra"), italic scientific name (*Pterocarpus indicus*), and family in muted text ("Fabaceae").
- Links to `/species/[slug]`.

### Rows view
- A list with an 72px square thumbnail and two text lines. Taxa show the Latin name and common name, then "Family · 12 species". Species show the common name, then the italic scientific name and family.
- The whole row is the link. Row height is 88px on desktop and 80px on phone.

### Masonry
- **Placement:** each card goes into the currently shortest column. Card heights are known in advance, from the photo's aspect ratio plus the fixed body height (names are clamped).
- **Reading order is kept:** card *i* always comes before card *i+1*, both visually (left to right, top to bottom) and in DOM and tab order. This matters because search results are ranked.
- It's one `<ul>` in ranked order with absolutely positioned items. The column count comes from the container width: 2, 3 or 4.

## 5. Search ranking

- **Names matched:** common name, scientific name, and taxon names at every rank. Matching ignores case and accents ("Bañaba" = "banaba") and trims extra spaces.
- **Score tiers**, best first:
  1. exact match;
  2. the name starts with the query;
  3. a word in the name starts with the query;
  4. the query appears anywhere in the name;
  5. typo-tolerant match: edit distance ≤ 1 for queries of 4–6 characters, ≤ 2 for 7 or more.
- **Ties** go to the shorter name, then alphabetical order. An item's score is its best-matching name.
- **Results:** groups (taxa) come first, capped at 8, with a "Show all N groups" link if there are more. Species follow, uncapped. Each block is sorted by score.

## 6. URL and history

- **State:** `/species?kind=plants&division=…&class=…&order=…&family=…&genus=…&q=…&view=rows`
  - Plants use `division`; animals use `phylum`.
  - Missing `kind` means plants. Missing `view` means grid. Unknown values are ignored.
- **History:**
  - Drilling, crumbs, filters, the kind switch and the view toggle push a history entry, so the back button steps back up.
  - Typing replaces the entry, about 250ms after the last keystroke.
- **Old links keep working:** the home page's `/species`, `/species?kind=animals` and `/species?kind=plants&q=narra` land correctly.

## 7. States

| State | What shows |
|---|---|
| Loading | A masonry skeleton of 8 cards with mixed heights, pulsing (skeleton motion respects reduced motion). The header and search are already usable. |
| Error | The results area alone shows "Species couldn't load right now." with a "Try again" button. The header stays. |
| Nothing found (search) | "No matches for 'xyz'", then "Check the spelling, search all plants, or describe it instead." with buttons for Clear search and Describe it. |
| Nothing found (filters) | "Nothing recorded here yet." and a "Clear filters" button. |
| Kind with no data | "No animals recorded yet." No crash. |

## 8. Data (placeholder until the backend)

- `Species` gains:
  - `taxonomy: { division | phylum, class, order, family, genus }`;
  - `photo: { aspect: number }` (width ÷ height).
- New `Taxon` type: `{ rank, name, commonName?, slug, speciesCount, childCount }`.
- The placeholder list has about 40 real Philippine plants and about 25 animals, all with correct taxonomy, for example Narra = Magnoliophyta › Magnoliopsida › Fabales › Fabaceae › *Pterocarpus*. The home page's featured species come from the same list.
- Photo aspect ratios cycle through 4:5, 1:1, 3:4, 4:3 and 2:3, so the masonry reads as masonry.
- The server sends the kind's full list once, and filtering and ranking run in the browser. About 130 species makes that instant and stays fine with the real backend.

## 9. Accessibility and motion

- Everything works by keyboard. Focus is visible, using the standard 2px green outline.
- Colour never carries meaning alone: rank is always written out on the card.
- Touch targets are at least 44px.
- With reduced motion: no hover lift, no sheet slide, no skeleton pulse.

## 10. Out of scope

- The real "Search by description" page.
- The species detail page content (`/species/[slug]` stays a stub).
- Real photos.
- The backend.
