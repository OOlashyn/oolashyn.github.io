# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Power Platform makers, developers and architects, mostly arriving from search with a specific
problem to solve (Power Pages, PCF, Dataverse, Power Automate), plus newsletter subscribers who
follow the blog by email.

## Product Purpose

olashyn.dev is Oleksandr Olashyn's blog: field notes, tools and lessons from real Power Platform
projects ("Web dev, Power Platform and beyond"). Success is a reader who finds the answer, trusts
it, and subscribes or comes back.

## Positioning

Written by a practising Power Platform architect and former 5x Microsoft Business Applications
MVP, from production work: what actually happened, including what broke, rather than restated
documentation.

## Operating Context

- Readers land on a single post from search or a shared link, often mid-task, and copy code.
- Posts reach readers through link previews (LinkedIn, X, Mastodon), RSS and a Kit
  newsletter (a teaser per post, scheduled for the next morning), so each post needs share images that stand on their own.
- Some posts form series (for example "Server Logic in Practice"), set by the `series`
  frontmatter field; the post page numbers the parts and lists them after the post.

## Capabilities and Constraints

- Astro static site on GitHub Pages; posts are Markdown/MDX in `src/content/posts/`.
- About 64 posts since 2019, most tagged PowerPages or PCF; others PowerPlatform, PowerAutomate,
  Azure, AI, Astro, WebDevelopment, TypeScript, PowerWheel. Narrower tags group posts within
  those: ServerLogic, ALM, Tooling (the author's own tools), ReleaseWave.
- Share images are generated at build time: `/og/<slug>.jpg` (1200×630) and `/rss/<slug>.jpg`
  (600×400, the size the newsletter layout expects). Their URLs must stay stable.
- Every post has a cover photo (`img:`) that shows what the post is about; generated abstract
  covers were tried and rejected as too generic.

## Brand Commitments

- Name olashyn.dev and the "o." logo mark; a single violet accent.
- The Ukraine appeal stays on every page.
- Plain, honest voice: say what things cost (new tabs, accounts) and what broke.
- Microsoft product logos are not used as decoration.

## Evidence on Hand

- Real posts, code and screenshots in `src/content/posts/` and `public/assets/img/`.
- Author photo `public/assets/img/face.jpg`; open-source projects in `src/data/projects.ts`.
- No testimonials, metrics or client logos; don't invent them.

## Product Principles

1. The answer first: readers come with a problem, so the page gets out of the way of the text
   and the code.
2. Honest over polished: show what broke and say what things cost.
3. Recognisable at a glance in a feed, without adding noise to the page.
4. Durable URLs: anything shared or emailed keeps working.
