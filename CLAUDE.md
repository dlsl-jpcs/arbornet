# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

ArborNet is a public catalogue of the plants and animals recorded in the De La Salle Lipa Arboretum,
aimed at students and researchers. Pages: Home, Species (browse + search by name, search by
description, detail), Map, Posts, Publications, and a frontend-only Admin panel. There is **no
backend yet**: every data source is placeholder data behind a typed async seam (see below).

Stack: Next.js 16 (App Router, Turbopack, `cacheComponents` and `partialPrefetching` on), React 19,
Tailwind CSS 4, TypeScript strict, Vitest + Testing Library (jsdom). Package manager: npm.

## Commands

```bash
npm run dev                          # dev server on :3000
npm run build                        # production build
npm run start                        # serve the build (.claude/launch.json uses this, so build first)
npm run lint                         # eslint (flat config, next core-web-vitals + typescript)
npx tsc --noEmit                     # type check (no npm script for it)
npm test                             # vitest run, all tests
npx vitest run src/data/__tests__/search.test.ts   # one file
npx vitest run -t "part of a test name"            # tests matching a name
```

Tests live in `__tests__/` folders next to the code they cover. `src/test/setup.ts` stubs
`IntersectionObserver`, `ResizeObserver`, `matchMedia` and `scrollTo` for jsdom, and
`vitest.config.ts` aliases `server-only` to an empty module so server data modules are testable.

## Architecture

### Data layer: `src/data/` is the backend seam

- Modules that start with `import "server-only"` (`species.ts`, `home.ts`, `map.ts`,
  `species-detail.ts`, `describe-data.ts`, `admin-seed.ts`, …) hold placeholder data behind async,
  typed functions. Replacing them with a real backend should mean changing only those function
  bodies. Keep that contract: async, typed with `src/data/types.ts`, no UI code.
- Modules marked "pure and client-safe" (`search.ts`, `taxonomy.ts`, `species-query.ts`,
  `describe-query.ts`, `species-sections.ts`, `format.ts`) hold logic shared by server pages and
  client components. They must never import a server-only module.
- All shared types are in `src/data/types.ts`.

### URL is the state for browse/search pages

The Species browser and "search by description" keep their state in the query string.
`species-query.ts` (`parseBrowseState` / `buildSearch`) and `describe-query.ts` (`parseDescribeState`)
convert between URL and state and silently drop anything unknown or matching nothing. Server pages
parse `searchParams` and pass an `initial` state to the client component, which then updates the
URL itself. Taxonomy is a path of names from the top rank down; the top rank's query key is
`division` for plants and `phylum` for animals.

### Page composition

Pages are server components that wrap each independently loaded section in
`SectionBoundary` (error boundary) + `Suspense` with a matching skeleton, so one slow or failing
source cannot break the rest (see `src/app/page.tsx`). Follow this pattern for new sections.
`SiteHeader` takes `alwaysShowBar` on non-home pages.

### Admin panel (frontend-only demo)

- `src/app/admin/(panel)/layout.tsx` loads `getAdminSeed()` on the server and hands it to
  `AdminDataProvider`, which initialises a client store.
- `src/lib/admin/store.ts` keeps all admin data in localStorage (key `arbornet-admin-v1`, synced
  across tabs); `src/lib/admin/files.ts` keeps uploaded images/PDFs in IndexedDB. `api.ts` is the
  only write path: every mutation returns a `Result` (`{ ok, value } | { ok, error }`) and screens
  read via `useAdminData()`. These three files are the seam the real backend replaces; nothing else
  in the admin may touch storage.
- Admin edits do not affect the public site; the public pages always read `src/data/`.
- `src/proxy.ts` (Next 16's replacement for middleware) returns 404 for `/admin/*` in production
  unless `ADMIN_PREVIEW=1` is set, because there is no real login.

### Styling

Design tokens are CSS variables in `src/app/globals.css` (names match the Figma "Color"
variables) and are exposed to Tailwind through `@theme inline` as short names: `bg-page`,
`text-primary`, `bg-plants`, `bg-animals`, `text-link`, `bg-action`, `border-line`, etc. Use those
utilities, not raw hex. Fonts: Raleway (`font-heading`) and Merriweather (`font-body`), loaded in
`src/app/layout.tsx`. Custom utilities: `container-site` (max width + responsive `--gutter`),
`eyebrow`, `no-scrollbar`. Plants use green, animals use blue throughout.
`src/app/__tests__/tokens.test.ts` pins every token's hex value, so a palette change must update
it too.

## Project docs

`docs/superpowers/specs/` holds the approved design specs (home, species page) with goals,
non-goals, palette rules and responsive layouts; `docs/superpowers/plans/` holds the matching
implementation plans. Read the relevant spec before changing a page's layout or behaviour.
`docs/screenshots/` are reference captures at 360/390/768/1440 widths.
