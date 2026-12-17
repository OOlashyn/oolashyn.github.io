# AGENTS.md — Coding Agent Guidelines

This file provides instructions for agentic coding tools (AI assistants, automated agents, etc.)
working in this repository.

---

## Project Overview

A personal blog/portfolio built with **Astro 7** (static output), **TypeScript** (strict mode),
**SCSS**, and **MDX** for content. No React/Vue/Svelte — all UI components are pure `.astro` files.
Deployed to GitHub Pages via GitHub Actions. Package manager: **Bun**.

---

## Build, Dev, and Check Commands

```bash
# Install dependencies
bun install

# Start local dev server
bun run dev

# Type-check the project (Astro + TypeScript)
bun run check

# Full production build (Astro build + Pagefind search index)
bun run build

# Build + preview locally
bun run preview
```

### Notes
- **No test suite exists.** There are no unit, integration, or e2e tests. No test runner is configured.
- **No linter or formatter is configured.** There is no ESLint, Prettier, or Biome setup.
  Maintain code style manually by following the conventions in this file.
- `bun run check` runs `bunx --bun astro check`, which validates TypeScript types across all
  `.astro`, `.ts`, and `.tsx` files. Always run this after making TypeScript changes.
- `bun run build` must be run before `bun run preview` — the search index (`pagefind`) is built
  as a post-build step and is not available in `astro dev`.
- `bun run clean-vite` deletes Vite's dependency cache (`node_modules/.vite`) on any OS. Use it
  when a build or check fails with `EBUSY: resource busy or locked` on Windows (another process,
  such as an editor's language server or a running dev/preview server, is holding the cache).
- The default branch is `master` (not `main`).

---

## Project Structure

```
src/
  components/         # Reusable .astro UI components
    mdx/              # Components used inside MDX blog posts
  content/
    posts/            # Blog post .md / .mdx files
  data/               # Static typed data (e.g. projects.ts)
  layouts/            # Page layout wrappers (BaseLayout, PostLayout, etc.)
  pages/              # File-based routes (.astro + feed.xml.ts)
  plugins/            # Custom rehype/remark plugins (.mjs)
  styles/             # SCSS entry point + partials
  config.ts           # Global site config (single source of truth)
  content.config.ts   # Astro content collection schema
  utils.ts            # Shared utility functions
public/               # Static assets served as-is
```

---

## Code Style Guidelines

### General Formatting

- **Indentation:** 2 spaces (no tabs).
- **Semicolons:** Always required in TypeScript/JavaScript.
- **Quotes:** Single quotes in `.ts` / `.mjs` files; double quotes in HTML attributes.
- **Trailing commas:** Include in multi-line arrays and objects.
- **Line endings:** LF (Unix-style).
- **Arrow functions:** Preferred for callbacks, array methods, and single-expression functions.
- **Template literals:** Use for string interpolation and URL construction.

### Imports

- Use the `@/` path alias (resolves to `src/`) for all cross-directory imports.
- Use relative `./` imports only for siblings in the same directory (e.g., a layout importing
  another layout in the same `layouts/` folder).
- Use `import type { ... }` for type-only imports.

```typescript
// Correct — alias import
import { siteConfig } from '@/config';
import PostCard from '@/components/PostCard.astro';
import '@/styles/main.scss';

// Correct — type-only import
import type { GetStaticPaths } from 'astro';

// Correct — relative sibling import
import BaseLayout from './BaseLayout.astro';

// Avoid — relative cross-directory imports
import { siteConfig } from '../../config';   // Wrong
```

### TypeScript

- The project uses Astro's **strict** TypeScript preset (`astro/tsconfigs/strict`).
- Always annotate function parameter and return types explicitly.
- Use `import type` for all type-only imports to avoid runtime artifacts.
- Use **optional chaining (`?.`)** for all potentially-null DOM / object access.
- Use **nullish coalescing (`??`)** for fallback values.
- Use non-null assertion (`!`) only after an explicit guard (e.g., after a `Map.has()` check).
- Avoid `any`; use `unknown` and narrow with type guards when the type is genuinely unknown.
- For DOM generics, use `document.querySelector<HTMLElement>(...)` etc.

```typescript
// Good
const code = pre?.querySelector('code');
if (!code) return;
await navigator.clipboard.writeText(code.textContent ?? '');

// Good — non-null assertion only after has() guard
if (!tagMap.has(tag)) tagMap.set(tag, []);
tagMap.get(tag)!.push(post);
```

### Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Astro component files | `PascalCase.astro` | `PostCard.astro`, `BaseLayout.astro` |
| Page files | `kebab-case.astro` or route syntax | `about.astro`, `[...slug].astro` |
| TypeScript files | `camelCase.ts` | `utils.ts`, `config.ts`, `projects.ts` |
| Plugin files | `camelCase.mjs` | `rehypeCodeBar.mjs` |
| SCSS partials | `_kebab-case.scss` | `_post-card.scss` |
| Interfaces / Types | `PascalCase` | `Project`, `Props` |
| Functions | `camelCase` | `getPostSlug()`, `getPostUrl()` |
| Constants / config | `camelCase` | `siteConfig`, `sortedPosts` |
| CSS classes | `kebab-case` | `post-card`, `code-bar`, `flex-container` |

### Error Handling

- Use **early return / guard clause** as the primary error-handling pattern.
- Use **optional chaining** for safe DOM traversal; never assume an element exists.
- Use `console.warn` (not `console.error`) for non-fatal dev-time warnings (e.g., missing build
  artifacts).
- No `try/catch` is used anywhere in the codebase for async operations; do not introduce them
  without a clear reason.
- Every navigation is a full page load, so scripts run once per page and listeners need no
  teardown. Handle `pageshow` with `event.persisted` when a page restored from the back/forward
  cache must reset state (e.g. close an open overlay).

```typescript
// Good — guard clause
const el = document.getElementById('search-dialog');
if (!el) return;

// Good — optional chaining + nullish coalescing
const isOpen = pageWrapper?.classList.toggle('active') ?? false;
```

### Astro Components

- All UI is in `.astro` files. Do not introduce React, Vue, or Svelte components unless there
  is a compelling reason.
- Define `Props` interface at the top of the frontmatter script and destructure from `Astro.props`.
- Client-side scripts go in `<script>` blocks inside `.astro` files, not in separate `.ts` files
  (unless it's a shared utility).
- There is no client-side router (no `ClientRouter`, no `astro:page-load` / `astro:before-swap`).
  Page transitions are native cross-document view transitions (`@view-transition` in
  `_base.scss`, off for reduced motion), and speculation rules in `Head.astro` prerender
  same-origin links on hover. Component `<script>` modules run after the DOM is parsed, so call
  init code directly. Prerendered pages run scripts before the reader sees them: defer anything
  that must only happen on a real visit (like analytics) until `document.prerendering` is false
  (see `Analytics.astro`).
- The Ukraine appeal has two parts in the flag's colours (`--ukraine-*` tokens, the same in both
  themes): `UkraineStrip.astro`, a one-row strip above the header on every page (`BaseLayout`),
  and `UkraineAppeal.astro` (`#help-ukraine`), which the strip's "How to help" links to. Posts
  render the appeal right after the article; every other page gets it from `Footer.astro`
  (posts pass `appeal={false}`). Keep it on every page.
- Header behaviour (mobile drawer, search overlay, subscribe modal, Escape handling) lives in
  `HeaderInteractions.astro`. The mobile nav is `NavDrawer.astro`: a `popover="manual"` rendered
  outside `.page-wrapper` (so the page can be made `inert` while it is open) whose swipe is native
  CSS scroll snap, not pointer-event code. The desktop links stay in `Header.astro`.
- The newsletter is Kit (`siteConfig.newsletter`). The signup forms (`SubscribeForm.astro` in the
  dialog and on `/subscribe/`, `Newsletter.astro` after posts, the About page) are plain POSTs to
  the Kit form, exactly what Kit's HTML embed does, and open Kit's "check your email" page in a
  new tab. Keep it that way: sending them with `fetch` and reading Kit's JSON reply relies on
  undocumented behaviour of Kit's own form script, and the official API needs a secret key.
  The form is double opt-in: Kit's confirmation link lands on `/subscribed/` (`noindex`, not in
  the sitemap). `/newsletter.json` (`src/pages/newsletter.json.ts`, types in
  `src/data/newsletter.ts`) lists the posts to email, each with its teaser, image, send time and
  "Recent Articles"; it is what the newsletter workflow reads to schedule Kit broadcasts.
  The scheduling side is `scripts/newsletter/` (email template, email body, send time, the Kit
  API script; its README has the setup) run by `.github/workflows/newsletter.yml` after each
  deploy. It is a dry run until the `NEWSLETTER_ENABLED` repository variable is `true`.

### SCSS / Styles

- Search (`Search.astro`) is our own markup on Pagefind's search API (`/pagefind/pagefind.js`),
  not Pagefind's prebuilt UI. The API loads on first intent (hovering or focusing the search
  button, opening search, `/` or Ctrl/Cmd+K, a `?q=` link). The query is kept in `?q=` while
  search is open, so Back from a result reopens it; closing (Escape or ×) clears it. Results
  show the date from `data-pagefind-meta` on the post (`PostLayout.astro`), and link with
  `?highlight=` so `pagefind-highlight.js` marks the words on the post. The date line and code
  bar labels carry `data-pagefind-ignore`, so excerpts start with the text.
- All styles live in `src/styles/`. The entry point is `main.scss`, which `@use`s partials.
- Use the SCSS `@use` module system (not `@import`).
- Each component has a corresponding partial in `src/styles/partials/` named `_component-name.scss`.
- Light/dark theme lives in `partials/_theme.scss`. Every themed color is one `light-dark()`
  custom property on `:root` (raw colors such as `--violet-600`, then semantic tokens such as
  `--accent`, `--accent-fill`, `--main-text-color`); `light-dark()` follows `color-scheme`, so
  add or change a color there, never with a media query. The brand accent is one violet hue:
  `--accent` / `--accent-hover` for links, focus rings and active states, `--accent-fill` /
  `--accent-fill-hover` for button backgrounds under white text. `@include when-light { ... }` /
  `@include when-dark { ... }` remain for non-color rules (dark-mode borders, toggle icons).
- Radii, shadows and spacing are tokens in `partials/_tokens.scss` (`--radius-sm|md|lg|xl|full`,
  `--shadow-sm|md|lg|overlay`, `--space-1` … `--space-8`). Use them instead of literal values.
  Shadows are for the light theme (their color is transparent in dark, where surfaces get a
  border instead), so a surface never has both.
  By default the site follows the OS (`prefers-color-scheme`). `<html data-theme="light|dark">`
  exists only when the reader has overridden it with the toggle in `Header.astro`; the inline
  script in `Head.astro` applies a stored override before first paint and adds the `js` class.
  The toggle follows the `dark-mode-toggle` guide: switching back to the OS theme clears the
  override instead of storing it. Read the rendered theme as `data-theme` falling back to
  `matchMedia('(prefers-color-scheme: dark)')`, never `data-theme` alone, and listen for the
  `themechange` event (also fired on OS changes while no override is set). `color-scheme` on
  `:root` follows the theme so native UI (scrollbars, inputs) matches.
- Post pages (`PostLayout.astro`) have no card: the text sits on the page under the cover, whose
  bottom fades into the background. From `$toc-sidebar-min` (80em, in `_toc.scss`; also in the
  `matchMedia` call in `TableOfContents.astro`) they become three columns, whose side columns
  grow from 176px to 220px with the screen: the "Reading tools" rail on the left, the TOC on
  the right (posts without a TOC put the rail in the right column). The rail
  (`_post-meta.scss`, script in `PostTools.astro`) holds share links, "Copy link" (the code
  blocks' copy handler in `CopyCode.astro`), tags, then, once the title scrolls away, time left
  (from `readingTime` and the words above a reading line that slides down the screen as the
  article scrolls, with a progress line on a view timeline) and "Back to top" (lands on the
  title).
  Narrower, the TOC is a collapsed bar that sticks to the top while the reader is in the post
  and names the current section; on phones (below `$bp-tablet`) it is a plain collapsed box at
  the top of the post that scrolls away with it. The rail becomes a row after the post: tags, share (plus
  the system share sheet where `navigator.share` exists) and copy link. The blocks after the
  article (appeal, read next, newsletter, comments, in that order) sit in `.post-end`, outside
  `.page-content`, so the sticky bar and the rail stop at the end of the post. They share the
  reading column's width; only code, screenshots, video and tables break out of it. Comments
  are one quiet line ("Show comments" loads the Giscus iframe in place, "Open on GitHub" works
  without JavaScript), so the newsletter ends the page. Keep the embed: the giscus category is
  Announcements, where readers can't start a discussion, so giscus creates it on first comment.
- Fonts are self-hosted through Astro's font API (`fonts` in `astro.config.mjs`, `<Font>` in
  `Head.astro`): Inter for body text (`--font-body`), Geist for headings and interface text
  (`--font-heading`; headings at 600 with slightly tight tracking, small labels at 700) and
  Geist Mono for code (`--font-mono`, not preloaded).
- CSS classes use `kebab-case`.
- Font sizes use `rem` and media queries use the `em` breakpoints in `partials/_breakpoints.scss`
  (`@use "breakpoints" as *;`), so text and layout follow the reader's text size. Don't set a
  font size on `html` or `:root`.
- CSS is compressed by Sass (`style: 'compressed'` in `astro.config.mjs`), and Vite's CSS
  minifier (Lightning CSS) is off on purpose: it rewrote declarations, folding animation
  longhands into a shorthand that dropped `animation-timeline` and `monospace, monospace` into
  `monospace` (13px code in Chrome). Don't turn `cssMinify` back on. Styles in `.astro`
  `<style>` blocks skip Sass and ship unminified, so keep them small. Check the built CSS in
  `dist/_astro/` when a modern CSS feature works in source but not on the site.

### Modern Web Guidance (front-end work)

- Before building or changing UI, interaction, motion or other client-side HTML/CSS/JS, search
  Chrome's modern-web-guidance skill for an existing pattern and follow it, adapted to this repo:
  `npx -y modern-web-guidance@latest search "<what you want to achieve>"`, then
  `npx -y modern-web-guidance@latest retrieve "<id>"`. Both are pre-approved in
  `.claude/settings.json`, which also enables the plugin.
- Search first, not after: `NavDrawer.astro` was rebuilt once because a hand-rolled version
  already existed when the `navigation-drawer` guide turned up.
- Browser support follows the skill's default: Baseline Widely available features need no
  fallback; anything newer gets the fallback the guide prescribes.
- Test gestures with real touch input (e.g. Playwright CDP `Input.dispatchTouchEvent`), not
  `Input.synthesizeScrollGesture`, which doesn't drive scroll-snap swipes in headless Chromium.

### Content (Blog Posts)

- Blog posts are `.md` or `.mdx` files in `src/content/posts/`.
- Use the helpers in `src/utils.ts` instead of re-implementing them: `getSortedPosts()` (all
  posts, newest first), `formatPostDate()`, `getPostSlug()` / `getPostUrl()`, and
  `getTagUrl()` / `getTagAnchor()` for links to a tag's section on the tags page.
- The post list is `index.astro` (hero + first page) and `page[page].astro` (`/page2/` onwards,
  via Astro's `paginate()`). Later pages have an "Older posts" h1 with the page number and date
  range; `Pagination.astro` shows "Page N of M" between Newer and Older, and the last page links
  to the tags page instead.
- Required frontmatter fields are validated by the Zod schema in `src/content.config.ts`, which
  also documents what each field is for. Some only look redundant: `description` (SEO, RSS and
  the newsletter teaser) and `cardDescription` (post cards); `img` (site cover) and the
  optional `image` (a hand-made RSS/newsletter image at a stable URL, kept by older posts) are
  separate on purpose, as is the optional `newsletter.previewText` (the 150-character inbox line).
  Don't merge them.
- Custom MDX components (code blocks, callouts, videos, etc.) are in `src/components/mdx/`.
  The RSS feed (`src/data/feeds.ts`) renders MDX itself: plain HTML tags pass through, callouts
  listed in `feedCallouts` become labelled blockquotes, and any other component is dropped. Add a
  new callout component to `feedCallouts` so its text reaches feed readers.
- Images inside posts (`![alt](/assets/img/...)`) are served from `public/` as-is, so their URLs
  stay stable for the RSS feed and sent newsletters. `src/plugins/rehypeImageSize.mjs` adds
  their `width`/`height` (read with sharp at build time) and `loading="lazy"`, and wraps images
  wider than 1000px in a link to the file, which `ImageZoom.astro` opens in a dialog. Raw `<img>` JSX
  in MDX isn't processed: give it `width`/`height` by hand.
- Cover images (`img:`) live in `src/assets/covers/` and are referenced relative to the post
  (`img: ../../assets/covers/2026-10-06-cover.jpg`) so Astro optimizes them; render them with
  `CoverImage.astro`. Share images are generated from the cover at build time by
  `src/pages/[kind]/[slug].jpg.ts` (sizes in `src/data/socialImages.ts`): `/og/<slug>.jpg`
  (1200×630) for link previews and `/rss/<slug>.jpg` (600×400, the size the newsletter layout
  expects) for RSS and the newsletter. A post's own `image:` (in `public/assets/img/`) replaces the
  RSS one; new posts don't need it.

### Site Configuration

- All site-wide constants (title, URL, author, social links, pagination size, etc.) live in
  `src/config.ts`. Do not hardcode site metadata anywhere else.

---

## CI/CD

- GitHub Actions workflow: `.github/workflows/deploy.yml`
- Trigger: push to `master` branch (or manual `workflow_dispatch`).
- Steps: `bun install --frozen-lockfile` → `bun run check` → `bun run build` → upload `dist/` →
  deploy to GitHub Pages. Bun packages and optimized images (`node_modules/.astro`) are cached.
- A type error or a `bun.lock` that is out of sync with `package.json` fails the deploy — run
  `bun run check` and commit `bun.lock` together with `package.json` changes.
- There are no lint or test steps in CI.
- After a successful deploy, `newsletter.yml` schedules Kit broadcasts for new posts and
  `notify-profile.yml` refreshes the GitHub profile README.
