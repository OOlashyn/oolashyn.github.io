# olashyn.dev

Source of [olashyn.dev](https://olashyn.dev) (formerly dancingwithcrm.com), Oleksandr Olashyn's blog about
Power Pages and the Power Platform.

Built with [Astro](https://astro.build) (static output), MDX, SCSS and TypeScript, with
[Pagefind](https://pagefind.app) for search. Deployed to GitHub Pages by GitHub Actions on every
push to `master`.

## Getting started

Requires [Bun](https://bun.sh) and Node.js 22.12 or newer.

```bash
bun install
bun run dev        # local dev server at http://localhost:4321
```

| Command | What it does |
|---|---|
| `bun run dev` | Start the dev server (search isn't available in dev) |
| `bun run check` | Type-check Astro and TypeScript files |
| `bun run lint` | Lint with ESLint |
| `bun run format` | Format with Oxfmt (`format:check` only reports) |
| `bun run build` | Production build to `dist/`, including the search index |
| `bun run preview` | Build, then serve `dist/` locally |
| `bun run clean-vite` | Clear Vite's cache, if a build fails with `EBUSY` on Windows |

## Writing a post

Posts are `.mdx` files in `src/content/posts/`, named `YYYY-MM-DD-slug.mdx`. The URL is the slug
without the date: `/slug/`.

```yaml
---
title: My new post
date: "2026-10-20 09:00:00 -0400"
description: Summary for search engines, social previews, RSS and the newsletter.
cardDescription: Optional shorter text for the post card on the home page.
img: ../../assets/covers/2026-10-20-cover.jpg
tags: ['PowerPages']
---
```

- `img` is the cover shown on the site. Put the file in `src/assets/covers/`; Astro optimizes it.
- The social preview (`/og/<slug>.jpg`, 1200×630) and the RSS / newsletter image
  (`/rss/<slug>.jpg`, 600×400) are generated from the cover when the site is built.
- `image` is optional: a hand-made RSS / newsletter image in `public/assets/img/` that replaces
  the generated one. Older posts keep theirs so their feed items don't change.
- To send the newsletter email at a set time, add `newsletter: { sendAt: "2026-10-21 09:00 -0400" }`;
  without it the email goes out at the next 09:00 Toronto time after the deploy.
  `newsletter: { skip: true }` never emails the post. Each post is emailed once.
- `newsletter: { previewText: "…" }` (optional, at most 150 characters) is the line inboxes show
  after the subject; without it, the description is shortened to fit.
- `series: Server Logic in Practice` (optional) makes the post part of a series: give every
  part the same name. Parts are numbered by date; the post page shows "Part n of m" over the
  title, links the previous and next parts right after the text, and lists every part after the
  Ukraine appeal. Start the title with the series name and a colon ("Server Logic in Practice:
  Custom APIs"): those places then show the part's title without it.
- Tags: one broad tag (`PowerPages`, `PCF`, `PowerPlatform`, ...) plus, where one fits, a narrower
  one (`ServerLogic`, `ALM`, `Tooling`, `ReleaseWave`, `WebDevelopment`, ...). "Read next" ranks
  posts by shared tags, so the narrower tag is what makes it pick related posts.
- The frontmatter is validated by the schema in `src/content.config.ts`; the build fails with a
  clear message if a field is missing or wrong.

Callouts, videos and YouTube embeds are MDX components in `src/components/mdx/`.

## Project layout

```
src/
  assets/covers/   Post covers (optimized by Astro)
  components/      UI components (mdx/ holds components used inside posts)
  content/posts/   Blog posts
  data/feeds.ts    RSS feed
  data/socialImages.ts  Share images generated from covers
  layouts/         Page layouts
  pages/           Routes
  styles/          SCSS (theme colors in partials/_theme.scss)
  config.ts        Site-wide settings
  utils.ts         Shared helpers
public/            Files served as-is (RSS images, videos, icons)
scripts/newsletter/  Kit newsletter: email template and the broadcast scheduler (see its README)
```

See [AGENTS.md](AGENTS.md) for code conventions and more detail.
