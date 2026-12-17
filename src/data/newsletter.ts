// The shape of /newsletter.json (src/pages/newsletter.json.ts): the posts the newsletter
// workflow emails as scheduled Kit broadcasts. Kept free of Astro imports so the workflow's
// script can import these types too.

export interface NewsletterLink {
  title: string;
  url: string;
}

export interface NewsletterPost {
  slug: string;
  title: string;
  /** Absolute post URL */
  url: string;
  /** The teaser paragraph (the post's `description`) */
  description: string;
  /** Absolute URL of the 600×400 email image */
  image: string;
  /** Publish date, ISO 8601 */
  date: string;
  /** Date as the email shows it, e.g. "7 Dec" (UTC, like the site) */
  displayDate: string;
  /** Send time from the post's frontmatter, ISO 8601; null means the default send time */
  sendAt: string | null;
  /** Inbox preview text from the post's frontmatter; null means the shortened description */
  previewText: string | null;
  /** Never email this post */
  skip: boolean;
  /** The posts published just before this one, for "Recent Articles" */
  recent: NewsletterLink[];
}

export interface NewsletterData {
  /** Commit the site was built from (GITHUB_SHA in CI), so the workflow can wait for its deploy */
  build: string | null;
  author: string;
  /** Posts dated before this day are only emailed when named by hand (YYYY-MM-DD) */
  since: string;
  /** Default send time: the next sendHour:00 in sendTimeZone after the deploy */
  sendHour: number;
  sendTimeZone: string;
  /** Newest first */
  posts: NewsletterPost[];
}
