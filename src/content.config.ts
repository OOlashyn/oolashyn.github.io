import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      // A spaced hyphen ("Ep1 - Show only…") becomes a spaced en dash for display, the feed and
      // the page <title>; write titles with a plain hyphen.
      title: z
        .string()
        .min(1)
        .transform((title) => title.replaceAll(' - ', ' – ')),
      // Publish date, also the RSS <pubDate>. Don't change it once published: after a deploy the
      // newsletter emails posts dated within the last 7 days (and on or after
      // siteConfig.newsletter.since) that it hasn't emailed yet, so an older post re-dated into
      // that window gets emailed. A post already emailed isn't sent again.
      date: z.coerce.date(),

      // Summary used for the page's meta/OG description, the RSS item description and the
      // newsletter email's teaser (src/pages/newsletter.json.ts).
      description: z.string().min(1),
      // Text for the post card and hero on the home page, sized to fit the card;
      // falls back to `description`.
      cardDescription: z.string().optional(),
      // Renamed to `cardDescription` — fail loudly instead of silently ignoring the old key.
      shortDescription: z
        .never({ error: 'shortDescription was renamed to cardDescription' })
        .optional(),

      // Cover shown on the site, optimized by Astro. The link preview (/og/<slug>.jpg) and the
      // RSS / newsletter image (/rss/<slug>.jpg) are generated from it (see src/data/socialImages.ts).
      // Path relative to the post: ../../assets/covers/<file>
      img: image(),
      // Optional hand-made RSS / newsletter image, used instead of the generated one. Older posts
      // keep theirs so their feed items don't change. Stays in public/ so its URL never changes.
      image: z
        .string()
        .startsWith('/assets/img/', {
          message:
            'image must be a /assets/img/... path in public/ (it needs a stable URL for RSS)',
        })
        .optional(),

      tags: z.array(z.string()).default([]),

      // Series name, the same in every part, e.g. "Server Logic in Practice". Parts are numbered
      // by date, so a new part only needs the name. The post page shows "Part n of m" over the
      // title and lists the parts after the post (SeriesNav.astro).
      series: z.string().trim().min(1).optional(),

      // The newsletter email for this post, a scheduled Kit broadcast (src/pages/newsletter.json.ts).
      // sendAt: when to send it, e.g. "2026-12-18 09:00 -0500"; without it the email goes out at the
      // next siteConfig.newsletter.sendHour after the deploy. skip: never email this post.
      // previewText: the line inboxes show after the subject (Kit allows 150 characters); without it,
      // the description cut at a word before the limit.
      newsletter: z
        .object({
          sendAt: z.coerce.date().optional(),
          skip: z.boolean().default(false),
          previewText: z
            .string()
            .trim()
            .min(1)
            .max(150, {
              message: 'newsletter.previewText must be at most 150 characters (Kit’s limit)',
            })
            .optional(),
        })
        .optional(),
    }),
});

export const collections = { posts };
