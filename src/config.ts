export const siteConfig = {
  name: 'olashyn.dev',
  title: 'olashyn.dev',
  description:
    "Oleksandr Olashyn's blog about web dev, Power Platform and beyond",
  // The home page's headline (its h1) and the line under it
  tagline: 'Web dev, Power Platform and beyond',
  intro: 'Field notes, tools and lessons from real projects.',
  url: 'https://olashyn.dev',
  baseUrl: '',
  // Link preview image for pages without their own (posts use /og/<slug>.jpg). A 1200×630 card
  // with the logo and a tagline, rendered once from the logo SVG.
  shareImage: '/assets/img/og-default.png',

  // Author
  author: 'Oleksandr Olashyn',
  authorJobTitle: 'Power Platform Architect',
  authorPicFull: 'face.jpg',
  aboutAuthor:
    'My name is Oleksandr Olashyn. I am a former Microsoft Business Applications MVP (5x) and certified Power Platform Architect with a passion for coding and dancing.',
  // About page: the intro paragraphs under the name (aboutAuthor also feeds the structured
  // data, so it repeats the name) and the chips under the job title
  aboutIntro: [
    "I build things on Power Platform for a living and dance for fun. Along the way I spent five years as a Microsoft MVP, created tools like Power Pages Lookup to Select, and kept writing down what I learned, so the next person doesn't have to learn it the hard way. Usually that next person is me, six months later.",
    "I'm currently based in Ottawa, Canada, and love taking part in local and international tech events and conferences.",
  ],
  aboutHighlights: ['5x Microsoft MVP', 'Open-source maker', 'Dancer'],
  email: 'oleksandr@olashyn.dev',

  // Social / Contact
  website: 'olashyn.dev',
  linkedin: 'dancingwithcrm',
  github: 'oolashyn',
  twitter: '@dancingwithcrm',

  // Profiles listed as the author's sameAs in the home page's structured data (see Head.astro)
  social: {
    name: 'Oleksandr Olashyn',
    links: [
      'https://www.linkedin.com/in/dancingwithcrm',
      'https://github.com/oolashyn',
    ],
  },

  // Newsletter (Kit), sent as `author` from `email` above (/subscribed/ tells new readers so).
  // Every signup form posts to this Kit form, as Kit's HTML embed does. It is double opt-in: Kit
  // emails a confirmation link, which lands on /subscribed/. New posts are emailed as scheduled
  // Kit broadcasts built from /newsletter.json (src/pages/newsletter.json.ts).
  newsletter: {
    kitFormAction: 'https://app.kit.com/forms/10345658/subscriptions',
    // Posts dated before this were sent by Mailchimp: the workflow only emails them when named by hand
    since: '2026-12-17',
    // A post goes out at the next 09:00 in this time zone after it is deployed, unless its
    // frontmatter sets newsletter.sendAt
    sendHour: 9,
    sendTimeZone: 'America/Toronto',
    // Earlier posts listed under "Recent Articles" in the email
    recentCount: 5,
  },

  // Comments (Giscus, backed by GitHub Discussions). Each post's thread is the discussion whose
  // title is the post slug, so renaming the site or a post title never orphans it. The IDs come
  // from https://giscus.app; while either is empty no comments are shown. The theme follows the
  // site's light/dark mode (see Giscus.astro).
  giscus: {
    repo: 'OOlashyn/oolashyn.github.io',
    repoId: 'MDEwOlJlcG9zaXRvcnkxODc5MTE2MTI=',
    category: 'Announcements',
    categoryId: 'DIC_kwDOCzNNvM4DI1D5',
  },

  // Analytics (Cloudflare Web Analytics; empty token disables the beacon)
  analytics: {
    cloudflareToken: '0b72638e91eb4c07bcf270882d8ec924',
  },

  // Pagination
  postsPerPage: 10,

  // RSS feed: number of newest posts to include.
  feedItemLimit: 20,
} as const;
