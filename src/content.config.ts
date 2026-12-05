import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) => z.object({
    // A spaced hyphen ("Ep1 - Show only…") becomes a spaced en dash for display, the feed and
    // the page <title>; write titles with a plain hyphen.
    title: z.string().min(1).transform((title) => title.replaceAll(' - ', ' – ')),
    // Publish date. Also the RSS <pubDate> that Mailchimp uses to detect new posts —
    // changing it on an existing post can re-send that post to subscribers.
    date: z.coerce.date(),

    // Summary used for the page's meta/OG description and the RSS item description
    // (which Mailchimp shows in the newsletter).
    description: z.string().min(1),
    // Text for the post card and hero on the home page, sized to fit the card;
    // falls back to `description`.
    cardDescription: z.string().optional(),
    // Renamed to `cardDescription` — fail loudly instead of silently ignoring the old key.
    shortDescription: z.never({ error: 'shortDescription was renamed to cardDescription' }).optional(),

    // Cover photo shown on the site, optimized by Astro. The link preview (/og/<slug>.jpg) and the
    // RSS / Mailchimp image (/rss/<slug>.jpg) are generated from it (see src/data/socialImages.ts).
    // Path relative to the post: ../../assets/covers/<file>. Optional: without it the post gets
    // a generated cover drawn from its slug and tags (src/data/covers.ts), which new posts use.
    img: image().optional(),
    // Optional hand-made RSS / Mailchimp image, used instead of the generated one. Older posts
    // keep theirs so their feed items don't change. Stays in public/ so its URL never changes.
    image: z.string().startsWith('/assets/img/', {
      message: 'image must be a /assets/img/... path in public/ (it needs a stable URL for RSS)',
    }).optional(),

    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { posts };
