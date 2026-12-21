---
name: olashyn.dev
description: Field notes, tools and lessons from real Power Platform projects
colors:
  ink-violet: 'oklch(0.496 0.188 285)'
  ink-violet-night: 'oklch(0.78 0.12 290)'
  ink-violet-deep: 'oklch(0.42 0.176 284)'
  ink-violet-dusk: 'oklch(0.275 0.062 310)'
  ink-violet-pale: 'oklch(0.86 0.08 290)'
  logo-dot-violet: 'oklch(0.606 0.219 292.7)'
  paper: '#ffffff'
  paper-night: 'hsl(200 3% 12%)'
  card-paper: 'hsl(220 20% 97%)'
  card-paper-night: 'hsl(200 3% 16%)'
  graphite: '#3e3e40'
  graphite-night: 'hsl(0 0% 85%)'
  pencil-grey: '#6b6b70'
  pencil-grey-night: 'hsl(0 0% 66%)'
  hairline: 'hsl(220 13% 86%)'
  hairline-night: 'hsl(0 0% 30%)'
  code-bar-charcoal: '#3b3b3b'
  ukraine-blue: '#0057b7'
  ukraine-yellow: '#ffd700'
typography:
  display:
    fontFamily: 'Geist, sans-serif'
    fontSize: 'clamp(1.875rem, 1.25rem + 2.5vw, 2.75rem)'
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: '-0.025em'
  headline:
    fontFamily: 'Geist, sans-serif'
    fontSize: 'clamp(1.5rem, 1.3rem + 0.8vw, 1.875rem)'
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: '-0.01em'
  title:
    fontFamily: 'Geist, sans-serif'
    fontSize: '1.3125rem'
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: '-0.01em'
  body:
    fontFamily: 'Inter, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 400
    lineHeight: 1.7
  body-interface:
    fontFamily: 'Inter, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: 'Geist, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 700
    lineHeight: 1.4
  code:
    fontFamily: 'Geist Mono, ui-monospace, Menlo, Consolas, monospace'
    fontSize: '0.9375rem'
    fontWeight: 400
rounded:
  sm: '0.25rem'
  md: '0.5rem'
  lg: '1rem'
  xl: '1.5rem'
  full: '999px'
spacing:
  '1': '0.25rem'
  '2': '0.5rem'
  '3': '0.75rem'
  '4': '1rem'
  '5': '1.5rem'
  '6': '2rem'
  '7': '3rem'
  '8': '4rem'
components:
  button-primary:
    backgroundColor: '{colors.ink-violet-deep}'
    textColor: '{colors.paper}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
    padding: '0.4rem 1.1rem'
  button-primary-hover:
    backgroundColor: '{colors.ink-violet-dusk}'
  input-text:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.graphite}'
    rounded: '{rounded.sm}'
    padding: '10px'
  card-project:
    backgroundColor: '{colors.card-paper}'
    rounded: '{rounded.lg}'
  callout:
    backgroundColor: '{colors.card-paper}'
    rounded: '{rounded.md}'
    padding: '1rem 1.5rem'
  post-row-thumbnail:
    rounded: '{rounded.md}'
---

# Design System: olashyn.dev

The tokens above are a snapshot for tools. The source of truth is the SCSS:
`src/styles/partials/_theme.scss` (colours), `_tokens.scss` (radii, shadows, spacing),
`_breakpoints.scss`, and the fonts in `astro.config.mjs`. Change values there first, then here.
Colour keys ending in `-night` are the dark-theme half of the same `light-dark()` token.

## Overview

**Creative North Star: "The Field Notebook"**

The site is a working notebook from real projects: plain paper, one violet ink, and the evidence
(code, screenshots, diagrams) doing the talking. Readers usually arrive mid-task from search, so
the page gets out of the way: a calm neutral surface, a generous reading column, and nothing that
competes with the text and the code. The mood is calm, plain and precise.

Violet is the only ink. It marks what the reader can act on (links, focus, buttons, the active
state) and the brand mark, and nothing else. Everything else is graphite on paper, with pencil
grey for metadata. Both themes are first-class: dark mode is a different paper, not an inverted
light mode, and depth changes form there (borders instead of shadows).

Post pages have no card: the article sits directly on the page under its cover photo, whose
bottom fades into the background. Chrome (header, table of contents, reading rail) stays quiet
and recedes as the reader scrolls.

**Key Characteristics:**

- One hue: brand violet, from a pale tint to a dusk shade, plus neutrals.
- Geist for headings and interface, Inter for reading, Geist Mono for code.
- A 40rem reading measure at 18px, line height 1.7.
- Flat content; only chrome and overlays lift.
- Small radii, hairline borders, colour-only hover states.
- Sizes in rem and breakpoints in em, so everything follows the reader's text size.

## Colors

A monochrome notebook with a single violet ink, tuned separately for light and dark paper.

### Primary

- **Ink Violet** (`ink-violet`, oklch 0.496): links, focus rings and active states in the light
  theme (6.6:1 on white). In dark it becomes **Night Ink** (`ink-violet-night`, 8:1 on the dark
  page). Exposed as `--accent`; hover is one step deeper (`ink-violet-deep` light,
  `ink-violet-pale` dark).
- **Deep Ink** (`ink-violet-deep`, oklch 0.42): filled buttons under white text in both themes
  (9.1:1), and native controls (`accent-color`). Hover goes to **Dusk Violet**
  (`ink-violet-dusk`) in light and back up to Ink Violet in dark.
- **Dusk Violet** (`ink-violet-dusk`, oklch 0.275): light-theme headings and blockquotes, and
  the text-selection highlight. Headings are a very dark violet, not black.
- **Logo Dot Violet** (`logo-dot-violet`): the dot in the "o." mark only.

### Neutral

- **Paper** / **Night Paper**: the page.
- **Card Paper** / **Night Card Paper**: raised or set-apart surfaces (project cards, TOC,
  inline-code chips are a step darker, the "Update" callout).
- **Graphite** / **Night Graphite**: body text.
- **Pencil Grey**: dates, counts, reading time, helper notes, placeholders and icon-only
  controls (5.3:1 on white, 7:1 on the dark page; icons at 3:1 or more).
- **Hairline**: list dividers, input borders, card borders, and every dark-theme surface edge.
- **Code Bar Charcoal**: the label bar above code blocks. Code blocks themselves are dark in
  both themes (Shiki `github-dark`).

### Outside the palette

- **Ukraine Blue and Yellow**: only in the Ukraine strip and appeal, identical in both themes.
- **Diff green and red**: only for added and removed lines inside code.

### Named Rules

**The One Ink Rule.** Violet means "you can act on this" (or "this is the brand mark"). Dates,
labels and decoration stay neutral, and so do tag links in post lists, which turn violet only on
hover, like secondary links. Tag chips (About, projects, the reading-tools rail) are the one
tinted exception: a faint violet fill (8%) and border (35%) at rest, with neutral text that turns
violet on hover where the chip is a link.

**The No New Hue Rule.** Callouts and states are tints of violet or neutrals, never a new
colour: "Important" is violet at 7% over the page with a 35% border, "Update" is card paper.

**The One Token Rule.** Every themed colour is a single `light-dark()` custom property. Never
branch colour with a media query or a theme selector.

## Typography

**Display Font:** Geist (variable, 300–700)
**Body Font:** Inter (variable, 300–700, with italic)
**Label/Mono Font:** Geist for labels; Geist Mono for code (with ui-monospace, Menlo, Consolas)

**Character:** Two close sans faces, so weight, size and slightly tight tracking carry the
difference: Geist headings at 600 over Inter at 400. Small interface labels go to 700.

### Hierarchy

- **Display** (600, fluid 1.875–2.75rem, line height 1.15, −0.025em): the post title, centred
  under the cover.
- **Headline** (600, fluid 1.5–1.875rem, 1.25, −0.01em): section headings in posts.
- **Title** (600, 1.3125rem, 1.3): sub-sections; post-list titles use 1.1875rem / 1.25.
- **Body** (400, 1.125rem, 1.7, max 40rem): post text. Interface text is 1rem / 1.5.
- **Label** (700, 0.875rem, 1.4): rail labels ("Tags", "Share"), buttons (0.9375rem), small
  headings in chrome.
- **Meta** (400, 0.875–0.9375rem, Pencil Grey): dates, reading time, the home page byline (the name only, linked to About) and
  the series line over a post title (600).
- **Code** (Geist Mono, 0.9375rem): one step under body, with room for long lines.

Headings use `text-wrap: balance`; paragraphs and list items use `text-wrap: pretty`.

### Drift

The stylesheets use about 15 distinct font sizes (0.8rem to 1.6rem) beyond this ramp, mostly
one-off steps such as 0.8125, 0.9, 0.95, 1.0625, 1.1, 1.15 and 1.25rem. They aren't part of the
system. When touching those components, move them onto the ramp above rather than adding new
steps.

### Named Rules

**The Reader's Size Rule.** Font sizes are rem and media queries are em. Never set a font size
on `html` or `:root`: the reader's text size moves the whole layout.

## Layout

- **Page width:** content wrapper 960px, max 90% of the viewport.
- **Reading column:** 40rem measure. On post pages, only code, screenshots, video and tables
  break out of it.
- **Breakpoints** (em, at 16px): phone 30em (480px), card 37.5em (600px), tablet 48em (768px).
  Post pages switch to three columns from 80em (1280px): reading rail on the left (176–220px),
  article, table of contents on the right.
- **Below the tablet breakpoint** the nav becomes a drawer, the TOC a collapsed box at the top
  of the post, and the reading rail a row after the article.
- **Post list:** rows separated by hairlines, a 16:10 thumbnail beside the text; the row layout
  follows its own width (container query at 34rem), not the viewport.
- **Spacing** follows the eight-step scale (0.25rem to 4rem); use the tokens rather than literal
  values.

## Elevation & Depth

Content is flat. Only chrome lifts: the header, the table of contents bar, and two overlays
(the nav drawer and image zoom). Dialogs (the subscribe modal, search) sit on a dimmed backdrop
with a hairline border and no shadow. In the light theme, shadows are soft, layered and tinted with the
brand hue; in the dark theme their colour is transparent and surfaces get a hairline border
instead.

### Shadow Vocabulary

- **Small** (`--shadow-sm`): the header and the TOC bar.
- **Medium** (`--shadow-md`) and **Large** (`--shadow-lg`): defined for lifted panels but
  currently unused.
- **Overlay** (`--shadow-overlay`, `0 0 40px` black at 30%): the drawer and image zoom, in
  both themes.

### Named Rules

**The Border-or-Shadow Rule.** A surface has a shadow (light) or a border (dark), never both.

**The Flat Content Rule.** Articles, post rows and callouts never lift. Depth is for chrome that
floats over content.

## Shapes

Gently rounded. Pills are kept for a few named cases (see Full below):

- **Small** (0.25rem): buttons, inputs, the skip link.
- **Medium** (0.5rem): blocks inside content (code, callouts, TOC, thumbnails, search results).
- **Large** (1rem): cards and dialogs.
- **Extra large** (1.5rem): large decorative shapes (the about-page portrait and the violet
  frame offset behind it).
- **Full** (999px): the image-zoom close button, tag chips (About, projects, the reading-tools
  rail), the reading progress line, and one button: the About page's "Get in touch" call to
  action. Don't add new pills beyond these.

Borders are 1px hairlines. Joined controls (email field plus submit button) share one radius
across the pair.

## Components

Refined and restrained: one filled button style, hairline edges, and hover that changes colour
rather than moving things.

### Buttons

- **Shape:** small radius (0.25rem); the About page's call to action is the one pill exception.
- **Primary:** Deep Ink fill, white Geist label at 700; 0.4rem × 1.1rem in the header, larger
  in forms.
- **Hover / Focus:** fill deepens over 0.2s ease; focus shows the site-wide 2px accent ring,
  offset 2px.
- **Icon buttons** (search, theme, share, menu): no fill, Pencil Grey icons, accent on hover.

### Cards / Containers

- **Project cards:** Card Paper, 1rem radius, hairline border that turns violet (60%) on hover;
  the whole card is clickable through its title link, and focus outlines the card.
- **Post rows:** not cards. Hairline dividers, a 0.5rem-radius thumbnail that scales slightly
  on hover (only without reduced motion).
- **Callouts:** 0.5rem radius, full hairline border, a labelled icon; "Important" in violet
  tint, "Update" in card paper.

### Inputs / Fields

- **Style:** Paper background, hairline border, small radius, 10px padding; placeholders in
  Pencil Grey.
- **Focus:** the border turns accent; the field joins its submit button into one control (split
  into two rows on phones).

### Navigation

- **Header:** Geist, 1rem links at 400, the "o." wordmark on the left, a Deep Ink "Subscribe"
  button; a small shadow in light, a bottom hairline in dark. It stays still during view
  transitions.
- **Mobile:** a drawer from the side with an overlay shadow; swiped closed with native scroll
  snap.

### Series

A series post shows its part in meta text over the title, linked to the list: "Part n of m", or
"Series name · Part n of m" when the title doesn't already start with the name. Right after the
text, under a hairline, come the previous and next parts (a meta "Part n" label with an arrow
over the part's title; one column on phones). After the Ukraine appeal comes a numbered list of
every part, text only, under the series name as its heading, in the same hairline-ruled box as
"Read next". The part being read is graphite with "(reading now)", not a link. No label sits
above the heading.

### Code blocks

Dark in both themes, with a charcoal label bar (language in small mono, copy button) joined to
the block by shared medium radii. In dark mode a hairline closes the frame.

### Ukraine strip and appeal

A one-row strip in Ukraine Blue with a yellow bottom border above the header on every page, and
an appeal block after each post (or in the footer elsewhere). It is outside the One Ink Rule on
purpose and keeps its colours in both themes.

## Do's and Don'ts

### Do:

- **Do** use `--accent` for anything interactive and `--accent-fill` for filled buttons.
- **Do** add or change colours only as `light-dark()` tokens in `_theme.scss`.
- **Do** use the radius, shadow and spacing tokens instead of literal values.
- **Do** keep motion short (0.2s ease for colour changes) and switch it off under
  `prefers-reduced-motion`, including view transitions.
- **Do** keep the reading column at 40rem and let only code and media break out of it.

### Don't:

- **Don't** introduce a second accent hue, or colour dates, labels or tag text at rest.
- **Don't** give a surface both a shadow and a border.
- **Don't** put post content in a card.
- **Don't** use Microsoft product logos as decoration.
- **Don't** use generated or abstract cover art; covers are photos of what the post is about.
- **Don't** add new font-size steps outside the ramp.
