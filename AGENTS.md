# AGENTS.md — Coding Agent Guidelines

Instructions for AI coding agents working in this repository. Rules and non-obvious constraints
live here; for how a feature behaves, read its component.

---

## Project Overview

A personal blog built with **Astro 7** (static output), **TypeScript** (strict), **SCSS** and
**MDX**. No React/Vue/Svelte: all UI is `.astro` files. Deployed to GitHub Pages by GitHub
Actions. Package manager: **Bun**. Default branch: `master` (not `main`).

Read `PRODUCT.md` (readers, purpose, brand commitments) before changing UI or copy. Its
commitments are rules: one violet accent, the Ukraine appeal on every page, no Microsoft product
logos as decoration, and share/feed URLs that never change.

---

## Commands

```bash
bun install          # install dependencies
bun run dev          # local dev server
bun run check        # type-check (astro check)
bun run lint         # ESLint (eslint.config.mjs)
bun run format       # Oxfmt, writes files (.oxfmtrc.json); format:check only reports
bun run build        # production build + Pagefind search index
bun run preview      # build + preview locally
bun run clean-vite   # delete node_modules/.vite (fixes EBUSY on Windows)
```

Before finishing a change, run `bun run format`, `bun run check` and `bun run lint`; CI fails on
any of them. There is no test suite. Posts (`src/content/`) are neither formatted nor linted:
their code samples are content.

---

## Project Structure

```
src/
  assets/             # Images Astro optimizes (covers/, projects/)
  components/         # Reusable .astro UI components
    mdx/              # Components used inside MDX posts
  content/posts/      # Blog posts (.md / .mdx)
  data/               # Typed data and build helpers (feeds, socialImages, readingTime, projects)
  icons/              # Local SVGs for astro-icon (empty; icons come from @iconify-json sets)
  layouts/            # Page layouts (BaseLayout, PostLayout, ...)
  pages/              # File-based routes (.astro, feed.xml.ts, share-image endpoints)
  plugins/            # Custom rehype plugins (.mjs)
  styles/             # main.scss + partials/
  config.ts           # Site-wide constants (single source of truth)
  content.config.ts   # Content collection schema
  utils.ts            # Shared helpers
public/               # Static assets served as-is (stable URLs)
scripts/newsletter/   # Kit broadcast scheduler, run by .github/workflows/newsletter.yml
```

---

## Conventions

### Code style

Oxfmt owns formatting (`.ts`, `.mjs`, `.astro`, `.scss`, JSON, YAML; not Markdown). ESLint
enforces, in `.ts` files, `.astro` frontmatter and `<script>` blocks: the `@/` alias instead of
`../` imports, `import type`, no `any`, `console.warn` as the only console call (outside
`scripts/`, which print to the terminal) and, in `<script>` blocks, no Node-only globals. In
`.ts` files and frontmatter only (the typed rules can't see `<script>` blocks) it also wants
explicit return types and `?.` and `??` (`||` stays allowed for strings, where an empty string
falls back on purpose); write `<script>` blocks the same way by hand.
Don't disable a rule without a comment saying why.

What the tools don't check:

- Names: `PascalCase.astro` components, `camelCase.ts`/`.mjs` modules, `_kebab-case.scss`
  partials, `kebab-case` CSS classes.
- `./` imports only for siblings in the same directory.
- Never assume a DOM element exists; use `!` only right after an explicit guard (e.g.
  `Map.has()`); prefer `unknown` and narrowing for genuinely unknown values.
- Handle errors with guard clauses and early returns. Use `try/catch` only around calls that
  throw in normal use (`localStorage`, `new URL()`), not around ordinary async code.
- `is:inline` scripts ship as written: plain JavaScript, no TypeScript syntax.

### Astro components and client scripts

- Define a `Props` interface at the top of the frontmatter and destructure `Astro.props`.
- Client code goes in `<script>` blocks in the component, not separate `.ts` files (unless shared).
- There is no client-side router: every navigation is a full page load, so scripts run once per
  page, call init code directly and need no teardown. Transitions are native cross-document view
  transitions (`_base.scss`); `Head.astro` adds speculation rules that prerender links on hover.
- Prerendered pages run scripts before the reader sees them: defer anything that must only run
  on a real visit until `document.prerendering` is false (see `Analytics.astro`).
- Reset state for back/forward-cache restores in a `pageshow` handler with `event.persisted`.
- All site metadata (title, URL, author, social links, pagination size) comes from
  `src/config.ts`; never hardcode it.

### Front-end work: modern-web-guidance

Before building or changing UI, interaction or motion, search Chrome's modern-web-guidance skill
for an existing pattern and follow it (both commands are pre-approved in `.claude/settings.json`):

```bash
npx -y modern-web-guidance@latest search "<what you want to achieve>"
npx -y modern-web-guidance@latest retrieve "<id>"
```

Search first, not after (`NavDrawer.astro` was rebuilt once because a guide already existed).
Baseline Widely available features need no fallback; newer ones get the fallback the guide
prescribes. Test gestures with real touch input (Playwright CDP `Input.dispatchTouchEvent`), not
`Input.synthesizeScrollGesture`, which doesn't drive scroll-snap swipes in headless Chromium.

### Styles

Read `DESIGN.md` before any visual change: it is the design system (palette, type ramp, layout,
depth, components, do's and don'ts). The SCSS is the source of truth for values; when you
change a token, update `DESIGN.md` in the same change.

- Everything lives in `src/styles/`: `main.scss` `@use`s one partial per component
  (`partials/_component-name.scss`). Use `@use`, never `@import`.
- Colours: `partials/_theme.scss`, one `light-dark()` token each, never a media query. Use
  `@include when-light`/`when-dark` only for non-colour rules.
- Radii, shadows and spacing: `partials/_tokens.scss`. Breakpoints:
  `partials/_breakpoints.scss` (`@use "breakpoints" as *;`). Fonts: `fonts` in
  `astro.config.mjs` (`--font-body`, `--font-heading`, `--font-mono`).

### Theme

The site follows `prefers-color-scheme` unless the reader picks a theme with the toggle in
`Header.astro`, which sets `<html data-theme="light|dark">` and stores the override (switching
back to the OS theme clears it). Read the current theme as `data-theme` falling back to
`matchMedia('(prefers-color-scheme: dark)')`, never `data-theme` alone, and listen for the
`themechange` event.

### Content

- Posts are `src/content/posts/YYYY-MM-DD-slug.mdx`; the URL is `/slug/`, without the date.
  The Zod schema in `src/content.config.ts` validates and documents the frontmatter; README's
  "Writing a post" has a template.
- Use the helpers in `src/utils.ts`: `getSortedPosts()`, `formatPostDate()`,
  `getPostSlug()`/`getPostUrl()`, `getTagUrl()`/`getTagAnchor()`.
- Custom MDX components live in `src/components/mdx/`.
- Cover images (`img:`) live in `src/assets/covers/`, referenced relative to the post
  (`img: ../../assets/covers/2026-10-06-cover.jpg`), rendered with `CoverImage.astro`. Share
  images (`/og/<slug>.jpg`, `/rss/<slug>.jpg`) are generated from the cover by
  `src/pages/[kind]/[slug].jpg.ts`; new posts don't need an `image:`.
- In-post images (`![alt](/assets/img/...)`) are served from `public/` so their URLs stay stable
  for RSS and sent newsletters. `rehypeImageSize.mjs` adds their size and lazy loading.

### Features with rules to keep

- **Ukraine appeal** (`UkraineStrip.astro` above the header, `UkraineAppeal.astro` at
  `#help-ukraine`): must be on every page. Posts render it after the article; other pages get it
  from `Footer.astro`.
- **Header** behaviour (drawer, search overlay, subscribe modal, Escape) lives in
  `HeaderInteractions.astro`. The mobile nav `NavDrawer.astro` is a `popover="manual"` outside
  `.page-wrapper` (so the page can be made `inert`); its swipe is CSS scroll snap, not JS.
- **Search** (`Search.astro`) is our own UI on Pagefind's JS API, loaded on first intent. It only
  works after `bun run build`, not in `astro dev`.
- **Post page** (`PostLayout.astro`): blocks after the article (appeal, read next, newsletter,
  comments) go in `.post-end`, outside `.page-content`, so the sticky TOC and the reading-tools
  rail stop at the end of the post. From `$toc-sidebar-min` (80em) the page has three columns.
- **Comments** (Giscus): keep the embed. Its category is Announcements, where readers can't start
  discussions, so giscus creates one on the first comment.
- **Newsletter** (Kit, `siteConfig.newsletter`): the signup forms (`SubscribeForm.astro`,
  `Newsletter.astro`, the About page) are plain POSTs to the Kit form, exactly what Kit's HTML
  embed does, opening Kit's "check your email" page in a new tab. Keep them that way: `fetch`
  plus Kit's JSON reply relies on undocumented behaviour, and the official API needs a secret
  key. Double opt-in lands on `/subscribed/` (`noindex`, not in the sitemap).
  `/newsletter.json` (`src/pages/newsletter.json.ts`, types in `src/data/newsletter.ts`) lists the
  posts to email; `scripts/newsletter/` (template, body, send time, Kit API script; setup in its
  README) reads it from the live site, run by `.github/workflows/newsletter.yml` after each
  deploy. It is a dry run until the `NEWSLETTER_ENABLED` repository variable is `true`.

---

## Verifying UI changes

Check every visual or interaction change in a browser, not just with `check` and `lint`:

- Both themes, each from the OS setting and from the toggle.
- A phone width (below `$bp-tablet`, 48em) and, for post pages, 80em and wider (three columns).
- Keyboard only: focus is visible and Escape closes overlays.
- `prefers-reduced-motion: reduce`: motion and view transitions stop.
- Search needs `bun run preview`: `astro dev` has no Pagefind index.

---

## Gotchas

- **Don't turn `cssMinify` back on** in `astro.config.mjs`. Lightning CSS dropped
  `animation-timeline` and turned `monospace, monospace` into `monospace` (13px code in Chrome).
  Sass compresses the CSS instead. Styles in `.astro` `<style>` blocks skip Sass and ship
  unminified, so keep them small. When a modern CSS feature works in source but not on the site,
  check the built CSS in `dist/_astro/`.
- **RSS renders MDX itself** (`src/data/feeds.ts`): plain HTML passes through, components listed
  in `feedCallouts` become labelled blockquotes, anything else is dropped. Add every new callout
  component to `feedCallouts`.
- **Raw `<img>` in MDX** isn't processed by `rehypeImageSize`: set `width`/`height` by hand.
- **Never change the slug or `date` of a published post.** After a deploy, the newsletter
  workflow emails every post dated within the last 7 days, and on or after
  `siteConfig.newsletter.since`, that has no Kit broadcast marked with its slug. So a new slug
  emails the post again, and an older post re-dated into that window gets emailed.
  Share and feed URLs also depend on the slug. Use `newsletter: { skip: true }` to never email a
  post.
- **Values repeated outside Sass** must change together: `$toc-sidebar-min` (80em, `_toc.scss`)
  is also in the `matchMedia` call in `TableOfContents.astro`; `$bp-card` (37.5em) and
  `$bp-tablet` (48em) are also in the image `sizes` attributes in `PostCard.astro` and
  `HeroPost.astro`, and `$bp-tablet` is in the `matchMedia('(max-width: 768px)')` call in
  `HeaderInteractions.astro` (as px).
- **Frontmatter fields that look redundant aren't:** `description` (SEO, RSS, the newsletter
  teaser) vs `cardDescription` (post cards) vs `newsletter.previewText` (the 150-character inbox
  line); `img` (site cover) vs `image` (hand-made RSS/newsletter image at a stable URL, used by
  older posts). Don't merge them.
- **Pagefind** excerpts skip elements with `data-pagefind-ignore` (date line, code bar labels);
  add it to new chrome inside posts.
- **Oxfmt runs with `--threads=1`** (in the `format` scripts). With several threads it
  segfaults about one run in four while formatting `.astro` files (oxfmt 0.82), after reporting
  success, which fails CI at random. Use the scripts rather than calling `oxfmt` directly.
- **`@astrojs/compiler-rs` is pinned to the version Astro uses** (devDependency, needed by Oxfmt
  for `.astro` files). When it differs from Astro's, bun installs a second WebAssembly runtime
  and `astro check` crashes. Bump it together with `astro`, to the version in
  `node_modules/astro/package.json`, and run `bun run check` and `bun run format:check` after.
- **Oxfmt can add visible spaces in `.astro` text**: it may break a line between text and an
  inline tag, e.g. `(` and `<span>`. Read the diff of reformatted templates; where the break
  matters, put `{/* prettier-ignore */}` before the element, as in `subscribed.astro` (an HTML
  `<!-- prettier-ignore -->` comment works too, but ships in the page).
- **`EBUSY: resource busy or locked`** on Windows: run `bun run clean-vite` (an editor or a
  running server is holding the Vite cache).

---

## CI/CD

- `.github/workflows/deploy.yml`: `bun install --frozen-lockfile` → `format:check` → `check` →
  `lint` → `build`. Lint runs after `check`, which generates the Astro types the typed rules
  read. Then, on `master` only (a push, or a manual run with `master` selected), it deploys
  `dist/` to Pages. Pull requests into `master` and manual runs on other branches stop after the
  build, so a PR shows the same failures a deploy would.
- An unformatted file, a type or lint error, or a `bun.lock` out of sync with `package.json`
  fails the run. Commit `bun.lock` with any `package.json` change.
- After a successful deploy (never after a PR run), `newsletter.yml` schedules Kit broadcasts
  for new posts and `notify-profile.yml` asks the `OOlashyn/OOlashyn` profile repo to refresh
  its "Latest from the blog" list. Both trigger on `workflow_run` of the deploy workflow by its
  name, so renaming "Deploy Astro to GitHub Pages" breaks them.
