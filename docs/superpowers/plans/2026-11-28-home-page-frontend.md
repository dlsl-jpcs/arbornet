# ArborNet Home Page (Frontend) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved ArborNet home page as a responsive frontend with placeholder data. There is no backend yet.

**Architecture:**
- **Stack:** Next.js App Router with TypeScript and Tailwind v4.
- **Data:** every section reads from `src/data/`, through async functions that return typed placeholder data. A backend later replaces only those function bodies.
- **Interactivity:** client components are used only where the page needs interaction: the header and menu, the showcase, the species analytics, the posts carousel and the contact form. Everything else renders on the server.

**Tech Stack:** Next.js (latest stable), React, TypeScript, Tailwind CSS v4, `next/font/google` (Raleway, Merriweather), Vitest with React Testing Library and jsdom.

**Spec:** `docs/superpowers/specs/2026-11-28-home-page-design.md`
**Figma:** https://www.figma.com/design/Yjeg52Sb1BwTRmLpHerN34 (Home and Foundations pages)

## Global Constraints

### Colour

The tokens are CSS custom properties in `globals.css` and use the same names as the Figma variables:

| Token | Value |
|---|---|
| `--color-bg-page` | #EFEAE2 |
| `--color-bg-subtle` | #D1D8D2 |
| `--color-bg-card` | #F7F4EF |
| `--color-bg-inverse` | #5A4A3B |
| `--color-bg-plants` | #4A6339 |
| `--color-bg-animals` | #3E6B7E |
| `--color-text-primary` | #5A4A3B |
| `--color-text-muted` | #6B5C4C |
| `--color-text-on-dark` | #EFEAE2 |
| `--color-text-accent` | #4A6339 |
| `--color-text-link` | #3E6B7E |
| `--color-text-on-dark-accent` | #D1D8D2 |
| `--color-action-primary` | #4A6339 |
| `--color-accent-moss` | #6E8A59 |
| `--color-accent-blue` | #73A0B4 |
| `--color-border-default` | #D1D8D2 |
| `--color-border-field-on-dark` | #C2BAB0 |
| `--color-bg-placeholder-plant` | #BBC4AB |
| `--color-bg-placeholder-animal` | #BDCCD0 |

- Text only uses the brown, the ink shades (green ink, blue ink) or cream on dark backgrounds. Moss and the light blue are never text colours.

### Type

| Use | Font | Desktop | Phone |
|---|---|---|---|
| Display (species titles, uppercase) | Raleway 800 | 88 | 48 |
| H2 | Raleway 700 | 44 | 30 |
| H3 | Raleway 600 | 24 | 20 |
| Lead | Merriweather 400 | 20 | 17 |

These are the same on every screen size:

| Use | Font and size |
|---|---|
| Body | Merriweather 16, line height 1.65 |
| Small | Merriweather 14 |
| Scientific names | Merriweather italic 15 |
| Eyebrow labels | Raleway 700, 13px, uppercase, letter-spacing 0.12em |
| Buttons | Raleway 600, 16px |
| Card titles | Raleway 600, 20px |
| Stat numbers | Raleway 700, 34px |

- Headings scale fluidly with `clamp()` between the phone and desktop sizes.

### Layout

- **Breakpoints:**
  - Phone: under 768px.
  - Tablet: 768–1023px.
  - Desktop: 1024px and up.
- **Content width:** up to 1200px, centred. Photo backgrounds still run edge to edge.
- **Side margins:** 20px on phone, 32px on tablet, 64px on desktop. The 1440px Figma frame uses 120px.
- Nothing may break or scroll sideways at 360px wide.

### Interaction and accessibility

- Tap targets are at least 44×44px.
- Nothing works only on hover.
- Body text is at least 16px. Form inputs are at least 16px.
- Every animation and auto-rotation stops when `prefers-reduced-motion: reduce` is set.
- Every interactive element shows a visible `:focus-visible` ring. Every overlay closes with Escape and returns focus to the button that opened it.

### Images and links

- **Images:** all photos are placeholders: the `PhotoPlaceholder` component, tinted green for plants and blue for animals.
- **Text over the species photos:** the tint is the ink colour (green ink or blue ink) at 100% with `mix-blend-mode: multiply`.
- **Links:** the home page links to `/species`, `/species?q=…`, `/species?kind=plants|animals`, `/map`, `/posts`, `/publications` and `/posts/[slug]`. Each of these routes gets a stub page inside the site shell, so no link hits a 404.
- **Commits:** none without CJ's go-ahead. The plan has no commit steps; one commit is offered at the end.

## Review Focus

These are the failure cases most likely to affect someone using the site. The test that covers each one lives in the task named.

1. **Reduced motion:** with `prefers-reduced-motion` on, the hero showcase must never auto-advance. Task 4.
2. **Keyboard and the back button:** the menu panel and the phone analytics sheet must trap focus, close on Escape and give focus back to their trigger. Tasks 3 and 5.
3. **No posts yet:** the carousel shows "No posts yet" and keeps "See more posts", with no blank strip. Task 6.
4. **Contact form with missing or invalid input:** it shows inline errors and never shows the success message. Task 7.
5. **Long content at 360px:** a long post title is clamped to two lines, and a long scientific name wraps without overflowing. Tasks 4 and 6, checked in Task 8.

---

### Task 1: Scaffold, tokens, fonts, test harness

**Files:**
- Create (scaffold): `package.json`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`
- Create: `vitest.config.ts`, `src/test/setup.ts`
- Test: `src/app/__tests__/tokens.test.ts`

**Interfaces:**
- **Produces:**
  - Tailwind theme colours named after the tokens, e.g. `bg-page`, `text-primary`, `bg-plants`.
  - Font families `font-heading` (Raleway) and `font-body` (Merriweather).
  - Utility classes `.container-site` (content width plus side margins) and `.eyebrow`.

- [ ] **Step 1: Scaffold.** Run `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`. Then read the bundled Next.js docs in `node_modules/next/dist/docs/`, and the relevant fonts and metadata pages, before writing the layout.
- [ ] **Step 2: Install the test tools.** Run `npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`, then add the script `"test": "vitest run"`.
- [ ] **Step 3: Write the failing test.** `tokens.test.ts` reads `globals.css` as text. It asserts that each of the 19 tokens from Global Constraints is present with its exact hex value, e.g. `expect(css).toContain('--color-text-link: #3E6B7E')`.
- [ ] **Step 4:** Run `npm test`. Expected result: the test fails.
- [ ] **Step 5: Write `globals.css`.** Add the `:root` tokens, map them in `@theme` (for example `--color-page: var(--color-bg-page)`), add the base `body` styles (`bg-page`, `text-primary`, `font-body`), a global `:focus-visible` ring in green ink with a 3px offset, `.container-site` and `.eyebrow`.
- [ ] **Step 6: Set up the fonts in `layout.tsx`.** Load Raleway (weights 600, 700, 800) and Merriweather (weights 400, 700, plus italic 400) with `next/font/google`, exposed as CSS variables. Set the metadata to title "ArborNet — De La Salle Lipa Arboretum" and add a "Skip to content" link.
- [ ] **Step 7: Verify.** `npm test` passes, and `npm run build` succeeds.

### Task 2: Primitives — Icon, Button, PhotoPlaceholder, Wordmark

**Files:**
- Create: `src/components/ui/Icon.tsx`, `src/components/ui/Button.tsx`, `src/components/ui/PhotoPlaceholder.tsx`, `src/components/brand/Wordmark.tsx`
- Test: `src/components/__tests__/primitives.test.tsx`

**Interfaces:**
- **Produces:**
  - `Icon({ name, size = 24, className })`
    - `name: 'menu' | 'search' | 'arrow-right' | 'chevron-left' | 'chevron-right' | 'leaf' | 'paw' | 'map-pin' | 'mail' | 'clock' | 'facebook' | 'instagram' | 'close'`.
    - Use the same SVG paths as the Figma icons, with `stroke="currentColor"`, `aria-hidden`.
  - `Button({ href?, variant = 'primary', arrow = true, fullWidth?, children, ...buttonProps })`
    - `variant: 'primary' | 'secondary' | 'on-dark' | 'on-dark-outline'`.
    - Renders a `next/link` when `href` is set, otherwise a `<button>`. Pill shape, padding 16px/28px, minimum height 48px.
  - `PhotoPlaceholder({ kind: 'plant' | 'animal', label?: string, hideContent?: boolean, className })`
    - Tint fill plus a centred leaf or paw icon at 45% opacity, with a label.
    - `role="img"` with `aria-label` set to "Plant photo placeholder" or "Animal photo placeholder".
  - `Wordmark({ size: 'display' | 'small', surface: 'light' | 'dark', className })`
    - An inline SVG with `role="img"` and `aria-label="ArborNet"`.
    - "Arbor" is brown and "Net" is green ink (on dark: cream and sage).
    - A moss leaf grows from the stem of the last "r" (option B from Figma).

- [ ] **Step 1: Write the failing tests.**
  - `Button` with `href="/species"` renders a link with that href. Without `href` it renders `type="button"`.
  - With `arrow={false}`, `Button` renders no svg.
  - `Wordmark` has the accessible name "ArborNet".
  - `PhotoPlaceholder kind="animal"` has the accessible name "Animal photo placeholder".
- [ ] **Step 2:** Run `npm test`. Expected result: the tests fail.
- [ ] **Step 3: Implement the four components.**
  - For the Wordmark, export the light Display option B component (`6:56`) from Figma as SVG and convert its text to paths. If the export isn't available, use text in `font-heading` 700 with the leaf `<path>` positioned over the final r.
  - The small size uses the fuller leaf.
- [ ] **Step 4:** Run `npm test`. Expected result: the tests pass.

### Task 3: Placeholder data layer and site shell (header, menu, footer, stub routes)

**Files:**
- Create: `src/data/types.ts`, `src/data/home.ts`, `src/components/layout/SiteHeader.tsx` (client), `src/components/layout/MenuPanel.tsx` (client), `src/components/layout/SiteFooter.tsx`, `src/app/{species,map,posts,publications}/page.tsx`, `src/app/posts/[slug]/page.tsx`, `src/app/not-found.tsx`
- Test: `src/components/__tests__/shell.test.tsx`, `src/data/__tests__/home.test.ts`

**Interfaces:**
- **Produces, in `types.ts`:**
  - `Kind = 'plants' | 'animals'`
  - `Species { slug, commonName, scientificName, kind }`
  - `Post { slug, tag, date (ISO), title, excerpt, coverKind: 'plant' | 'animal' }`
  - `HomeStats { total, plants, animals }`
  - `ContactInfo { address, email, hours, socials: { label, href, icon }[] }`
- **Produces, in `home.ts`:** async functions that return the Figma copy.
  - `getHomeStats(): Promise<HomeStats>` returns 128, 86 and 42.
  - `getFeaturedSpecies(): Promise<Record<Kind, Species[]>>` returns 3 per kind; Narra, *Pterocarpus indicus* comes first among plants.
  - `getLatestPosts(limit = 6): Promise<Post[]>` returns the 4 Figma posts.
  - `getContactInfo(): Promise<ContactInfo>`
  - `sendContactMessage(input: { name, email, message }): Promise<{ ok: true }>`: resolves after 800ms. A backend replaces it later.
- **Produces, components:**
  - `SiteHeader`: a fixed burger at the top right. Once the page scrolls past `#hero`, a slim cream bar fades in with the small wordmark on the left (linking to `/`) and a search icon linking to `/species`.
  - `MenuPanel({ open, onClose, returnFocusRef })`: full screen on phone and a side panel on desktop. Links: Home, Species, Map, Posts, Publications, Contact (`/#contact`).
  - `SiteFooter`: used by the stub pages only; the home page has the combined contact and footer section.

- [ ] **Step 1: Write the failing tests.**
  - `getLatestPosts(2)` returns 2 posts.
  - Clicking "Open menu" opens a dialog named "Site menu" that contains a link to `/publications`.
  - Pressing Escape closes it and focus goes back to the "Open menu" button.
  - Tab from the last link wraps around to the close button.
- [ ] **Step 2:** Run `npm test`. Expected result: the tests fail.
- [ ] **Step 3: Implement the data layer and shell.**
  - The scroll state uses an `IntersectionObserver` on `#hero`, with no scroll listener.
  - Each stub page shows its title and "Coming soon" inside the shell.
  - `/species` echoes the `q` and `kind` search parameters back, e.g. "Showing plants".
- [ ] **Step 4:** Run `npm test`. Expected result: the tests pass.

### Task 4: Hero with species showcase

**Files:**
- Create: `src/components/home/Hero.tsx`, `src/components/home/SpeciesShowcase.tsx` (client)
- Modify: `src/app/page.tsx`
- Test: `src/components/__tests__/showcase.test.tsx`

**Interfaces:**
- **Consumes:** `getHomeStats` and `getFeaturedSpecies` from Task 3; `Button`, `Wordmark`, `PhotoPlaceholder` and `Icon` from Task 2.
- **Produces:**
  - `Hero({ stats, featured })` renders `<section id="hero">`.
  - `SpeciesShowcase({ featured: Record<Kind, Species[]>, intervalMs = 6000 })`.

- [ ] **Step 1: Write the failing tests** (fake timers):
  - The first plant, "Narra", is visible on load.
  - After 6000ms the second plant shows.
  - With `matchMedia('(prefers-reduced-motion: reduce)')` mocked to true, the first plant still shows after 18000ms.
  - Choosing "Animals" in the toggle (a `radiogroup`) shows the first animal.
  - Hovering or focusing inside the showcase pauses the rotation.
  - The caption links to `/species/{slug}`.
  - The dots show three items, the current one with `aria-current`, and each dot is a 44px button.
- [ ] **Step 2:** Run `npm test`. Expected result: the tests fail.
- [ ] **Step 3: Implement.** Follow the spec's hero and phone sections:
  - **Desktop:** two columns. The caption card sits over the bottom-left of the image.
  - **Phone:** a single column in this order: wordmark, lead text, full-width "Explore species" button (to `/species`), "Browse publications →" link, three stat columns, then the 4:5 image with the caption underneath. Swiping (pointer events) moves between species.
  - **Stats:** a top border, three columns.
- [ ] **Step 4:** Run `npm test`. Expected result: the tests pass.

### Task 5: Species split with analytics

**Files:**
- Create: `src/components/home/SpeciesSplit.tsx`, `src/components/home/AnalyticsPanel.tsx` (client)
- Test: `src/components/__tests__/species-split.test.tsx`

**Interfaces:**
- **Consumes:** `Button`, `PhotoPlaceholder` and `Icon`.
- **Produces:** `SpeciesSplit()`. Its links go to `/species?kind=plants` and `/species?kind=animals`. `AnalyticsPanel({ kind, onClose })` shows placeholder charts: a species count and a bar list "by family", with `aria-label`s.

- [ ] **Step 1: Write the failing tests.**
  - "View analytics" on the plants half opens a region or dialog named "Plants analytics" and moves focus to its close button.
  - Escape closes it and gives focus back to "View analytics".
  - The "Search animals" link points to `/species?kind=animals`.
- [ ] **Step 2:** Run `npm test`. Expected result: the tests fail.
- [ ] **Step 3: Implement.**
  - **Desktop and tablet (768px and up):** the halves sit side by side. The open half grows to full width (CSS grid column transition, instant under reduced motion) while the other half collapses.
  - **Phone:** the halves stack, each about 75vh tall. Analytics opens as a full-screen sheet that slides up. It pushes a history entry, so Android back closes it.
  - **Text on the photos:** the photo is `PhotoPlaceholder` with `hideContent`. Over it goes the ink tint with `mix-blend-multiply`, then a faint leaf or paw watermark, then the content at the bottom left.
- [ ] **Step 4:** Run `npm test`. Expected result: the tests pass.

### Task 6: Map preview and posts carousel

**Files:**
- Create: `src/components/home/MapPreview.tsx`, `src/components/home/MapArt.tsx`, `src/components/home/PostsCarousel.tsx` (client), `src/components/home/PostCard.tsx`
- Test: `src/components/__tests__/posts.test.tsx`

**Interfaces:**
- **Consumes:** `getLatestPosts` (Task 3), `Button`, `Icon`, `PhotoPlaceholder`.
- **Produces:**
  - `MapPreview()`. The whole preview links to `/map`.
  - `PostsCarousel({ posts: Post[] })`.
  - `PostCard({ post })`.

- [ ] **Step 1: Write the failing tests.**
  - Given 4 posts, it renders 4 links to `/posts/{slug}`, and the date "2026-12-03" shows as "Dec 3, 2026".
  - Given `[]`, it shows "No posts yet" and no list, and still shows the "See more posts" link to `/posts`.
  - The title element has the class `line-clamp-2`.
  - "Next" scrolls the track by one card width (mock `scrollBy`).
- [ ] **Step 2:** Run `npm test`. Expected result: the tests fail.
- [ ] **Step 3: Implement.**
  - **`MapArt`:** port the Figma map SVG with the colours as CSS variables. Fade it into the page with a CSS mask: on the left edge on desktop, on the top edge on phone. The info card goes under the map on phone.
  - **Carousel:**
    - Built as `overflow-x-auto snap-x snap-mandatory` with the scrollbar hidden.
    - Cards are 368px wide on desktop (3 visible plus a peek), 2 plus a peek on tablet, and 300px on phone.
    - The arrows are hidden on phone.
    - The dots follow the scroll position (via `IntersectionObserver`).
- [ ] **Step 4:** Run `npm test`. Expected result: the tests pass.

### Task 7: Contact + footer section

**Files:**
- Create: `src/components/home/ContactSection.tsx`, `src/components/home/ContactForm.tsx` (client)
- Test: `src/components/__tests__/contact.test.tsx`

**Interfaces:**
- **Consumes:** `getContactInfo` and `sendContactMessage` (Task 3), `Wordmark`, `Button`, `Icon`.
- **Produces:** `ContactSection()` renders `<section id="contact">`, including the footer strip.

- [ ] **Step 1: Write the failing tests.**
  - Submitting an empty form shows "Enter your name", "Enter your email" and "Write a message", and never shows "Message sent".
  - Entering "cj@" as the email shows "Enter a valid email".
  - A valid submit shows the button as "Sending…" and disabled, then "Message sent — we'll reply by email."
- [ ] **Step 2:** Run `npm test`. Expected result: the tests fail.
- [ ] **Step 3: Implement.**
  - **Background:** dark brown.
  - **Fields:** underline style using `--color-border-field-on-dark`, with labels linked to their inputs and `autocomplete` set to name or email. Errors are shown with `aria-describedby`.
  - **Send button:** the `on-dark` (cream) variant.
  - **Info column:** the email is a `mailto:` link and the address links to Google Maps directions. A faint outline sits behind the info column on desktop only.
  - **Footer strip:** the small dark wordmark, the page links (two columns on phone) and "© 2026 De La Salle Lipa · ArborNet".
- [ ] **Step 4:** Run `npm test`. Expected result: the tests pass.

### Task 8: Compose and verify in the browser

**Files:**
- Modify: `src/app/page.tsx`. The order is Hero, SpeciesSplit, MapPreview, PostsCarousel, ContactSection, with data fetched on the server.

- [ ] **Step 1:** `npm test` passes, `npm run lint` is clean, and `npm run build` succeeds.
- [ ] **Step 2: Check it in the browser.** Run `npm run dev` and open the page in the browser pane at 1440, 768, 390 and 360 wide. Confirm:
  - nothing scrolls sideways
  - the hero button is visible without scrolling at 360×640
  - the colours and fonts match the Figma frames
- [ ] **Step 3: Check keyboard and motion.** Tab through the whole page and check every focus ring. With reduced motion emulated, check that nothing animates.
- [ ] **Step 4: Report** the results to CJ and offer one commit.
