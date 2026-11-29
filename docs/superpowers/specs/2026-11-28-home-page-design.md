# ArborNet: Home Page Design

**Date:** 2026-11-28
**Status:** Approved by CJ, 2026-11-28
**Next step:** Figma mockup, only when CJ says so. No code yet.

---

## 1. Intent

ArborNet is a public catalogue of the plant and animal species living in the **Arboretum**, a forest area under De La Salle Lipa. The site will have five pages: Home, Species (view and search), Map (interactive), Posts (announcements), and Publications (research and theses).

**Who it's for:** mostly **students and researchers**.

**What the home page must do:** within the first few seconds, let them **find or search for a species**. Everything else is secondary:

- browsing by category (plants or animals)
- the map
- announcements
- publications

## 2. Goals, non-goals, anti-goals

**Goals**
- The way into species search is the first interactive thing on the page: a primary button in the hero.
- One clear route to each other page: species by category, map, posts, and publications.
- An earthy visual identity with a restrained touch of blue.
- Works as well on a phone as on a desktop. Every section has a designed phone layout (section 6), not a shrunk desktop one.

**Non-goals**
- Any search input on the home page. Every way into search (the hero button, the species-section buttons, the bar icon) opens the Species page.
- A working map on the home page. It only shows a preview that links to the Map page.
- Any implementation or tech-stack decisions. Those come after every page is planned.
- Figma work before CJ says so.

**Anti-goals** (failures even if the page technically works)
- Visuals that push the hero button out of the first view.
- The saturated, neon look of the reference images. They're references for layout, not colour.
- Anything that reads as a generic template.

## 3. Constraints

### Palette

These are CJ's swatches. The hex codes were eyeballed from an image, so **the exact codes need confirming**.

| Swatch | Approx. hex | Role |
|---|---|---|
| Dark brown | `#5A4A3B` | Body text, headings, footer background |
| Moss green | `#6E8A59` | Primary fills, the plants side, focal accents |
| Muted blue | `#73A0B4` | Sparing accent: the animals side, map pins, hovers |
| Pale sage-grey | `#D1D8D2` | Section backgrounds, borders, map base |
| Cream | `#EFEAE2` | Page background, text on dark |

**Text-contrast catch (my call).** Text needs a contrast ratio of at least **4.5:1** against its background to be easy to read; this is the standard accessibility guideline, WCAG AA. Only the dark brown passes as a text colour:

- Brown on cream: about 7.1:1, which passes.
- Cream text on moss green: about 3.2:1, which fails for normal-size button labels.
- Blue on cream: about 2.4:1, which fails at any size.

So each accent gets one darker **ink shade**, a deeper version of the same colour used only for text, links and button fills:

- Green ink `#4A6339`: about 5.6:1 against cream.
- Blue ink `#3E6B7E`: about 4.9:1 against cream.

The original swatches stay as background fills, tints and decoration.

### Typography

- **Raleway** for headings and display text.
- **Merriweather** for body text.

This is the usual split for the pairing (sans-serif headings, serif body). It's my assumption, so CJ should confirm it.

### Using the blue

The blue is a touch, not a second brand colour. It appears in:

- the animals half of the species section
- map pins and the trail line
- link hovers and small accents

It never appears as a large flat area outside the animals half.

## 4. Approaches considered: the way into species search

The primary action is searching, but CJ's species-section reference put the search bar in section 2, below the hero.

| | Approach | Trade-off |
|---|---|---|
| A | Keep the bar in the species section. The hero's "Search species" button scrolls down to it. | Keeps the split-screen reference intact, but users have to scroll before they can type. |
| B | Put the search bar in the hero. The species section drops its floating bar. | Search is the first thing anyone sees, but the hero carries a stripped-down copy of the Species page's search. |
| C | A search bar in both places. | Covers both cases, but two identical bars on one page feels repetitive. |
| **D** | **A primary button in the hero that goes straight to the Species page. No search input on the home page, and the species section drops its floating bar too.** | **A clean hero, and one tap to the full search with its filters and results. Visitors reach the Species page before they type, one step more than B.** |

**Picked: D (CJ),** replacing an earlier pick of B. The way into search is still the first thing in the hero, but it hands off to the Species page, where search, filters and results live, instead of duplicating a smaller version of it.

## 5. Page structure

```
┌──────────────────────────────────────────────┐
│ 1. HERO (merged with CTA)                    │
│    Wordmark · tagline · button · Publications│
│    Stat row · Plants/Animals image showcase  │
├──────────────────────────────────────────────┤
│ 2. SPECIES: Plants | Animals split           │
│    Each half has search-by-category and      │
│    an analytics expand                       │
├──────────────────────────────────────────────┤
│ 3. MAP: tagline left, map preview right      │
├──────────────────────────────────────────────┤
│ 4. POSTS: carousel + See more                │
├──────────────────────────────────────────────┤
│ 5. CONTACT + FOOTER (merged, dark)           │
└──────────────────────────────────────────────┘
```

### Global navigation

- **Burger menu (CJ).** No top nav bar. My call: the burger sits in the top-right corner and stays fixed while you scroll.
- **Menu panel (my call).** It lists every page: Home, Species, Map, Posts, Publications, Contact. The burger hides navigation on desktop, so the panel has to be complete.
- **Wordmark on scroll (CJ).** The ArborNet wordmark isn't in the corner at first. It appears in the top-left only after the user scrolls past the hero. My call: it fades in, and clicking it goes back to the top.

---

### Section 1: Hero (merged with CTA)

**Reference:** the "Monstera" plant-shop hero, with text on the left and a large image on the right.

```
┌──────────────────────────────────────────────────┐
│                                              [≡] │
│  A r̃ b o r N e t            ┌────────────────┐   │
│  Tagline                     │ [Plants|Animals]│  │
│  [ Explore species → ]       │                │  │
│                              │  species image │  │
│                              │                │  │
│  Publications →              │ Common name    │  │
│                              │ Scientific name│  │
│  120 species · 80 plants ·   │     ● ○ ○      │  │
│  40 animals                  └────────────────┘  │
└──────────────────────────────────────────────────┘
```

**Wordmark (CJ):**
- The text "ArborNet" at display size.
- "Arbor" in one colour, "Net" in another. My call: "Arbor" in dark brown, "Net" in green ink.
- An "r" drawn as a sprout.
- **Which "r"?** "Arbor" has two. Mock both in Figma and pick one.
- **Build note (my call):** the wordmark is a custom drawn asset (an SVG), not text set in Raleway, because the sprout "r" isn't a character in the font. It carries the accessible name "ArborNet" so screen readers read it correctly.
- **Optional motion (my call):** the sprout grows once when the page loads. It's motion drawn from the subject, not a generic fade. It's skipped when the user has turned on reduced motion.

**Tagline and description (my call, placeholder copy):** "Explore the living collection of the De La Salle Lipa Arboretum."

**Primary button (CJ):**
- The main action in the hero, in the spot the reference's "Discover" button held.
- Working label, my call: "Explore species →", which covers both viewing and searching. CJ's own wording was "View / Search species", so settle the label in Figma.
- It goes to the **Species page**, where the search and filters live (approach D).
- Green-ink fill with cream text (see the contrast note in section 3).

**Publications link (CJ approved):** a quiet text link under the button, "Browse publications →", going to the Publications page. It's there for researchers.

**Stat row (my call):** three small counts: total species, plants, and animals. They're placeholder numbers in Figma and will come from the database later. In the build, the counts show a skeleton while loading, a placeholder block shaped like the content. They never flash "0".

**Image showcase (CJ):**
- A large image on the right shows one species at a time.
- A **Plants / Animals toggle** switches the category, with **3 species** in each.
- **Caption (my call):** the common name plus the scientific name in italics. Clicking the caption opens that species' page.
- **Indicator (my call):** dots show which of the three is showing.
- **Rotation (my call):** auto-advances about every 6 seconds and pauses on hover, touch or keyboard focus. It doesn't auto-advance when reduced motion is on. Switching the toggle restarts at the first species in that category.
- Images are placeholders for now.

**Dropped from the reference:**
- the top nav bar (replaced by the burger)
- the social icons (they go in the footer)
- the Feeding/Light/Care icon row (replaced by the stat row)

**Phone and tablet:** see section 6.

---

### Section 2: Species (Plants | Animals split)

**Reference:** the split-screen beetle page, with each half in a different colour treatment.

```
┌───────────────────────┬───────────────────────┐
│ (plant photo, green   │ (animal photo, blue   │
│  tint)                │  tint)                │
│ PLANTS                │ ANIMALS               │
│ Short blurb           │ Short blurb           │
│ [Search plants]       │ [Search animals]      │
│ [View analytics →]    │ [← View analytics]    │
└───────────────────────┴───────────────────────┘
```

- **Split (CJ):** full width. The left half is **plants**, the right half is **animals**.
- **Tints (my call):** plants tinted with moss green, animals with muted blue. It keeps the feel of the reference without the neon.
- **Photos:** placeholders for now (CJ).
- **No search bar here.** Search lives on the Species page, which the hero button opens (approach D).
- **Each half has:**
  - a label, a large title, and a one-line blurb
  - **"Search plants" / "Search animals" (CJ):** opens the Species page already filtered to that category
  - **"View analytics" (CJ):** expands that half across the full width while the other half slides out
- **Analytics panel:**
  - Placeholder charts for now. Likely candidates: species count, breakdown by family or class, and conservation status. The actual contents are for the Species page planning.
  - A close button collapses the panel back to the split.
  - It needs loading and empty states before real data exists.
- **Phone and tablet:** see section 6.

---

### Section 3: Map

**Reference:** the Uber hero, with a headline on the left and a pale map fading in on the right.

```
┌──────────────────────────────────────────────┐
│ Tagline (large)            ░░░░░░░░░░░░░░░░░ │
│ One-line description       ░ map image      ░│
│ [ Open the map → ]         ░ fading in from ░│
│ ┌──────────────────────┐   ░ the left  ◉    ░│
│ │ 12 trails · 85 spots │   ░░░░░░░░░░░░░░░░░ │
│ └──────────────────────┘                     │
└──────────────────────────────────────────────┘
```

- **Left (CJ):** a tagline in Raleway and a one-line description in Merriweather.
- **"Open the map" button (my call):** green ink, goes to the Map page.
- **Right (CJ):** a placeholder map image.
- **Treatment (my call):**
  - The map fades into the cream background on its left edge.
  - The map base is sage-grey.
  - The trail line and a few pins are blue, with one moss-green focal pin.
- **Info card (my call):** a small card in the bottom-left, adapted from the Uber reference, showing placeholder counts or a mini legend.
- **Later (for the Map page):** if the real map uses tiles or data under a licence that requires attribution, the credit must appear wherever the map shows, including this preview.
- **Phone and tablet:** see section 6.

---

### Section 4: Posts

CJ left this one to me (my call throughout).

```
┌──────────────────────────────────────────────┐
│ Latest from the Arboretum          [‹] [›]   │
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌──────     │
│ │ image  │ │        │ │        │ │           │
│ │tag·date│ │        │ │        │ │           │
│ │ Title  │ │        │ │        │ │           │
│ │ excerpt│ │        │ │        │ │           │
│ └────────┘ └────────┘ └────────┘ └──────     │
│              ● ○ ○ ○         [ See more → ]  │
└──────────────────────────────────────────────┘
```

**Header:** a section title in Raleway, a short subline in Merriweather, and previous/next arrows on the right.

**Card contents:**
- a cover image
- a category tag as a moss-green pill, plus the date (e.g. "Announcement · Dec 3")
- the post title
- a two-line excerpt, cut off with an ellipsis

The whole card links to the post.

**Behaviour:**
- **Desktop:** 3 cards visible, with a 4th partly peeking in from the right.
- **Phone and tablet:** see section 6.
- It's draggable or swipeable and snaps one card at a time.
- **No autoplay.**
- It shows the **6 most recent posts**. "See more" goes to the Posts page.

**Look:** the section has a sage-grey background. Cards are cream, with a thin border and soft corners. The accent turns blue on hover.

**States:**
- **Loading:** skeleton cards.
- **No posts yet:** a short message replaces the carousel. The "See more" link stays.
- **Post with no cover image:** a branded placeholder tile in sage-grey with the leaf motif.
- **Long titles:** clamped to two lines.

---

### Section 5: Contact + Footer (merged)

**Reference:** the dark "Contact us" page, with the form on the left and contact info over a faint world map on the right.

```
┌──────────────────────────────────────────────┐
│ Contact us                 CONTACT INFO      │
│ Questions about the        Address · email · │
│ Arboretum?                 office hours      │
│ ─ Name                     ░ faint Arboretum │
│ ─ Email                    ░ outline         │
│ ─ Message                  Follow us ◯ ◯ ◯   │
│ [ SEND ]                                     │
│──────────────────────────────────────────────│
│ ArborNet   Species · Map · Posts · Research  │
│ © De La Salle Lipa                           │
└──────────────────────────────────────────────┘
```

**Look:**
- The background is dark brown and the text is cream.
- The reference's neon yellow becomes green ink for the Send button. The label colour on that button must reach 4.5:1 contrast.
- Blue is used for links.

**Form:**
- Underline-style fields: Name, Email, Message.
- My call: no phone field, since it's extra friction for a campus site.
- It needs a visible "sending…" state, a success confirmation and an error message.

**Info column:**
- address, email, office hours, and social icons
- behind it, a faint low-contrast outline of the Arboretum map (my call), echoing the reference's world map

**Footer strip:**
- the wordmark, links to every page, and the De La Salle Lipa copyright line
- it doesn't repeat the contact details

**Phone and tablet:** see section 6.

---

## 6. Responsive layout: phone, tablet, desktop

CJ asked for a mobile view, or at least a responsive layout. This section covers both: one responsive site, with the phone layout designed in its own right rather than a desktop page shrunk down. The "Phone and tablet" notes in section 5 all point here.

**Approach (my call):** one site that rearranges itself by screen width. A separate mobile site would mean keeping two versions of every page in sync, and nothing here needs that.

### Breakpoints and Figma frames (my call)

| Screen width | Layout | In Figma |
|---|---|---|
| **Phone:** under 768px | One column. Everything stacks. | Full page at 390 wide, checked at 360 |
| **Tablet:** 768–1023px | Mostly stacked. The species split stays side by side. | No full frame. Follows the rules below, checked at 768 |
| **Desktop:** 1024px and up | As sketched in section 5 | Full page at 1440 wide |

- 360 is the narrowest width still common on Android phones, so nothing may break there.
- On wide monitors, content stops growing at about 1200px and stays centred. Photo backgrounds, like the species halves, still run edge to edge.
- Side margins: 20px on phone, 32px on tablet, 64px on desktop.

### The whole page on a phone

```
┌──────────────────────────┐
│                       [≡]│
│  ArborNet                │
│  Tagline                 │
│ [   Explore species →  ] │
│  Browse publications →   │  ← all of this fits the first screen
│                          │
│  120      80      40     │
│  species  plants  animals│
│                          │
│  [ Plants | Animals ]    │
│ ┌──────────────────────┐ │
│ │                      │ │
│ │    species image     │ │
│ │   (swipe for next)   │ │
│ │                      │ │
│ └──────────────────────┘ │
│  Common name             │
│  Scientific name         │
│           ● ○ ○          │
├──────────────────────────┤
│  PLANTS  (green tint)    │
│  One-line blurb          │
│ [    Search plants     ] │
│ [    View analytics    ] │
├──────────────────────────┤
│  ANIMALS  (blue tint)    │
│  One-line blurb          │
│ [    Search animals    ] │
│ [    View analytics    ] │
├──────────────────────────┤
│  Map tagline             │
│  One-line description    │
│ [    Open the map →    ] │
│ ░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░░ map preview ░░░░░░ │
│ ░░░░░░░░░░ ◉ ░░░░░░░░░░░ │
│  [ 12 trails · 85 spots ]│
├──────────────────────────┤
│  Latest posts            │
│ ┌──────────────────┐ ┌── │
│ │ image            │ │   │
│ │ Tag · date       │ │   │
│ │ Title            │ │   │
│ │ Two-line excerpt │ │   │
│ └──────────────────┘ └── │
│           ● ○ ○          │
│ [      See more →      ] │
├──────────────────────────┤
│  Contact us   (dark)     │
│  ─ Name                  │
│  ─ Email                 │
│  ─ Message               │
│ [         SEND         ] │
│                          │
│  Address · email         │
│  Hours · ○ ○ ○           │
│  Page links │ Page links │
│  © De La Salle Lipa      │
└──────────────────────────┘
```

### Rules that apply everywhere

- **The hero button fits the first screen.** On a small phone (about 360 × 640 visible), the wordmark, tagline and Explore species button show without scrolling. The rest of the hero can fall below.
- **Tap targets are at least 44 × 44px**, with space between neighbours. This includes the burger, the Plants/Animals toggle and the carousel dots; the tap area can be bigger than the dot that's drawn.
- **Nothing depends on hover.** Hover effects are extras for mouse users. Every action works with a tap, and anything that pauses on hover also pauses on touch.
- **Text:** body text is at least 16px on phones. Headings scale smoothly between the phone and desktop sizes instead of jumping at each breakpoint.
- **Inputs are 16px or larger.** iPhones zoom the whole page when you tap into a field with smaller text.
- **The right keyboard:** the contact form's email field shows the keyboard with @.
- **Phone-sized images:** phones get smaller versions of every photo, not desktop images scaled down. This matters on mobile data.
- **Back closes overlays:** the Android back button or gesture closes the menu panel and the analytics sheet instead of leaving the page.
- **Notch-safe:** fixed bars stay clear of the notch and the home bar on newer phones.

### Navigation

- **Burger:** top-right and fixed, at every screen size.
- **Scrolled bar (my call):** after the hero, a slim bar (about 56px tall) fades in across the top, with the wordmark on the left and the burger on the right. It has a cream background so page content doesn't show through behind the wordmark. Desktop gets the same bar, just wider.
- **Search icon in the bar (my proposal):** the way into species is at the top of the hero, and on a phone that's a long scroll back up. A search icon next to the burger goes straight to the Species page, the same as the hero button. It shows on desktop too, so both sizes match.
- **Menu panel on phone:** full screen, one large row per page, with the close button exactly where the burger was.
- **Small wordmark:** the sprout "r" needs a simplified version for small sizes. Detail that reads at display size turns into a smudge at the bar's size (about 24px tall). Design both versions in Figma.

### Section by section

**1. Hero**
- **Phone:** wordmark, tagline, a full-width Explore species button, Publications link, stat row, then the showcase.
- **Stat row:** three compact columns, with the number above its label. It fits at 360.
- **Showcase:** full width. The Plants/Animals toggle sits above the image, a swipe moves between the 3 species, and the dots sit below. The image is portrait (4:5), which suits a phone. The caption goes under the image rather than on it, so it stays readable.
- **Tablet:** the same order as phone, with a bigger showcase. The two-column layout starts at 1024.

**2. Species split**
- **Phone:** the halves stack, plants first. Each block is about three-quarters of the screen tall, so the top of the animals block shows below and it's clear there's more.
- **Buttons:** full width and stacked, with Search first and View analytics second.
- **Analytics on phone:** a full-screen sheet slides up, instead of the sideways expand. Charts sit in one column and scroll inside the sheet. A close button sits top-right, and back closes it too.
- **Tablet:** stays side by side, since each half is about 384px wide, enough for the text and buttons. Analytics expands sideways, as on desktop.

**3. Map**
- **Phone:** text first (tagline, description, a full-width "Open the map" button), then the map preview at full width.
- **Fade:** moves from the map's left edge to its top edge, so the map blends up into the text.
- **Info card:** sits under the map.
- **Tap:** anywhere on the preview opens the Map page.
- **Tablet:** stacked like the phone. Side by side from 1024.

**4. Posts**
- **Phone:** one card at about 85% of the width, with the next one peeking. Swipe to move; it snaps one card at a time.
- **Arrows:** hidden on phone, since swiping replaces them. The dots stay.
- **See more:** becomes a full-width button under the carousel.
- **Tablet:** 2 cards plus a peek, with arrows.

**5. Contact + footer**
- **Phone:** form first, then the contact info, then the footer strip.
- **Fields and Send button:** full width.
- **Tap actions (my call):** tapping the email address opens the mail app, and tapping the street address opens the phone's maps app.
- **Faint map outline:** hidden on phone, where it's clutter.
- **Footer:** links in two columns, copyright last.
- **Tablet:** form and info side by side, as on desktop.

## 7. Quality bar (my calls; these apply to the Figma file too)

- **Every data-driven block needs three states** (stats, showcase, analytics, posts):
  - loading, shown as a skeleton
  - an error
  - empty, when there's nothing yet

  Loading must never look like empty.
- **Missing pieces get designed now:**
  - a species with no photo
  - a post with no cover image
  - a very long scientific name or post title

  Test the layouts at phone width with deliberately long placeholder text.
- **Accessibility from the start:**
  - the burger panel works with the keyboard, traps focus, closes with Escape, and returns focus to the burger
  - visible focus rings
  - the toggle and the carousel are operable by keyboard
  - all text meets 4.5:1 contrast (see the ink shades above)
- **Motion:**
  - one signature motion: the sprout growing
  - everything else stays quiet
  - reduced motion turns rotation and growth off
- **Images:**
  - the first showcase image loads immediately
  - the rest load only when needed (lazy-loaded)
  - all images are resized for the web, never full camera originals

## 8. Left open

**Decide in Figma:**
- exact hex codes for the palette
- which "r" becomes the sprout
- headline and blurb copy

**For later pages or the backend:**
- **Species page:** when someone arrives from the hero button, the search field should be the first thing on the page. My suggestion: focused on desktop, but on phones visible without opening the keyboard, since some visitors only want to browse.
- What the analytics panels actually chart, and what data that needs.
- Who picks the 3 featured plants and 3 featured animals for the showcase (probably an admin choice).
- Where contact-form submissions go: who receives them, and how.
- The map source and its licence.
- Which social accounts to link.
- The tech stack. "Fullstack" is decided, but nothing specific is chosen yet.

## 9. Calls I made that CJ should check

1. Raleway for headings and Merriweather for body.
2. Darker green and blue ink shades for text and buttons, because the original swatches fail contrast.
3. "Arbor" in brown, "Net" in green.
4. The burger in the top-right. The wordmark fades into the top-left after the hero.
5. A stat row in the hero in place of the reference's icon row.
6. The showcase auto-rotates about every 6 seconds and pauses on hover.
7. The species halves tinted green for plants and blue for animals.
8. A small info card in the map section.
9. Posts: 6 cards, no autoplay, a sage-grey section.
10. Contact form without a phone field. The footer strip doesn't repeat the contact info.
11. One responsive site, not a separate mobile site.
12. Figma frames: full pages at 1440 and 390. Tablet follows the written rules and gets spot checks at 768. Everything gets checked at 360.
13. After the hero, the wordmark sits in a slim bar with a cream background, so it stays readable over content.
14. A search icon in that bar that goes to the Species page.
15. A simplified small-size version of the sprout wordmark.
16. Phone specifics: analytics as a slide-up sheet, species blocks at about three-quarters height so the next one peeks, and posts arrows hidden in favour of swiping.
17. Contact info on phone: tap the email to write, tap the address for directions.
18. The hero button's working label is "Explore species", not "View / Search species".

## 10. Changed while mocking in Figma (2026-11-28)

These came out of building the mockup ([ArborNet in Figma](https://www.figma.com/design/Yjeg52Sb1BwTRmLpHerN34)). CJ should check them.

1. **Sprout wordmark:** a leaf grows from the top of the "r", and the letter itself stays intact. Replacing the r's stem with a sprout read as "Aibor" / "Arboi". The pages use option B (the last r); option A is on the Foundations page.
2. **Text over species photos:** the tint is the ink colour (green ink or blue ink) in Multiply at 100%. Multiply only darkens, so text contrast can never fall below the ink's own 5.6:1 and 4.9:1, whatever the photo.
3. **Send button:** cream fill with brown text. Green ink almost disappeared against the dark brown background (1.3:1).
4. **"Net" on dark:** sage (`text/on-dark-accent`), because green ink isn't readable on brown.
5. **New solid tokens instead of see-through colours:** `bg/placeholder-plant` (#BBC4AB), `bg/placeholder-animal` (#BDCCD0) and `border/field-on-dark` (#C2BAB0, 3.1:1 on brown). A colour at reduced opacity changes with whatever is behind it, and Figma instances didn't pick it up.
6. **Extra states mocked:** the header that appears after scrolling (desktop and phone) and the phone menu panel.
