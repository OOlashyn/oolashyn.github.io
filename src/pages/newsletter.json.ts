import type { APIContext } from 'astro';
import type { NewsletterData, NewsletterPost } from '@/data/newsletter';

import { siteConfig } from '@/config';
import { getSocialImageUrl } from '@/data/socialImages';
import { getPostSlug, getPostUrl, getSortedPosts } from '@/utils';

// Everything the newsletter workflow needs to email posts as Kit broadcasts, read from the live
// site after each deploy: the latest posts, newest first. The workflow emails only those dated on
// or after siteConfig.newsletter.since by itself; older ones stay listed so a post can be sent by
// hand (e.g. a test send).
const listedPostCount = 10;

// "7 Dec": day and short month in UTC, the way the site and the old Mailchimp emails show dates
function formatEmailDate(date: Date): string {
  const month = date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  return `${date.getUTCDate()} ${month}`;
}

export async function GET(context: APIContext): Promise<Response> {
  const site = context.site ?? new URL(siteConfig.url);
  const { since, sendHour, sendTimeZone, recentCount } = siteConfig.newsletter;
  const allPosts = await getSortedPosts();

  // Slicing from the start keeps each index the same as in allPosts, which "recent" relies on
  const posts = allPosts
    .slice(0, listedPostCount)
    .map((post, index): NewsletterPost => ({
      slug: getPostSlug(post.id),
      title: post.data.title,
      url: new URL(getPostUrl(post.id), site).href,
      description: post.data.description,
      // A post's own `image` wins, as in the RSS feed
      image: new URL(post.data.image ?? getSocialImageUrl('rss', post.id), site).href,
      date: post.data.date.toISOString(),
      displayDate: formatEmailDate(post.data.date),
      sendAt: post.data.newsletter?.sendAt?.toISOString() ?? null,
      previewText: post.data.newsletter?.previewText ?? null,
      skip: post.data.newsletter?.skip ?? false,
      recent: allPosts.slice(index + 1, index + 1 + recentCount).map((older) => ({
        title: older.data.title,
        url: new URL(getPostUrl(older.id), site).href,
      })),
    }));

  const data: NewsletterData = {
    build: process.env.GITHUB_SHA ?? null,
    author: siteConfig.author,
    since,
    sendHour,
    sendTimeZone,
    posts,
  };

  return new Response(JSON.stringify(data, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
