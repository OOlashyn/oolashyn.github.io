import { getCollection, type CollectionEntry } from 'astro:content';

import { codeBlockWords, wordsPerMinute } from '@/data/readingTime';

/**
 * Get the URL slug from a content collection post ID.
 * Strips the file extension (.mdx, .md) from the ID.
 */
export function getPostSlug(postId: string): string {
  return postId.replace(/\.mdx?$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
}

/**
 * Get the full URL path for a blog post.
 */
export function getPostUrl(postId: string): string {
  return `/${getPostSlug(postId)}/`;
}

/**
 * Get the anchor id for a tag's section on the tags page.
 * Whitespace isn't allowed in ids, so it becomes a hyphen; other characters are kept so
 * existing links like /tags/#PowerPages keep working.
 */
export function getTagAnchor(tag: string): string {
  return tag.trim().replace(/\s+/g, '-');
}

/**
 * Get the URL of a tag's section on the tags page.
 */
export function getTagUrl(tag: string): string {
  return `/tags/#${encodeURIComponent(getTagAnchor(tag))}`;
}

/**
 * Get all posts, newest first.
 */
export async function getSortedPosts(): Promise<CollectionEntry<'posts'>[]> {
  const posts = await getCollection('posts');
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/**
 * Get the parts of a series, oldest first: the order they're numbered and read in.
 */
export async function getSeriesPosts(series: string): Promise<CollectionEntry<'posts'>[]> {
  const posts = await getCollection('posts', (post) => post.data.series === series);
  return posts.sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
}

/**
 * A part's title without the series name in front ("Server Logic in Practice: Custom APIs"
 * becomes "Custom APIs"), for places that already name the series. Other titles are unchanged.
 */
export function getSeriesPartTitle(title: string, series: string): string {
  const prefix = `${series}:`;
  return title.startsWith(prefix) ? title.slice(prefix.length).trim() : title;
}

/**
 * Estimate a post's reading time in whole minutes (at least 1) from its Markdown/MDX source.
 * Prose (link text included) counts by words; fenced code blocks count by lines, capped per
 * block (src/data/readingTime.ts). MDX imports and JSX tags aren't read, so they don't count.
 * Collapsed `<details>` blocks (such as full code listings) are optional reading and don't count
 * either.
 */
export function getReadingTime(source: string): number {
  let codeWords = 0;
  const prose = source
    .replace(/<details[\s>][\s\S]*?<\/details>/g, ' ')
    .replace(
      /^ *(`{3,}|~{3,})[^\n]*\n([\s\S]*?)^ *\1 *$/gm,
      (_match: string, _fence: string, code: string): string => {
        codeWords += codeBlockWords(code);
        return ' ';
      },
    )
    .replace(/^(import|export)\s.*$/gm, '')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ');
  const proseWords = prose.split(/\s+/).filter((word) => /\w/.test(word)).length;
  return Math.max(1, Math.round((proseWords + codeWords) / wordsPerMinute));
}

/**
 * Format a post date for display, e.g. "6 Oct 2026".
 */
export function formatPostDate(date: Date): string {
  // Day month year, e.g. "5 Dec 2026". The month comes from en-US: en-GB abbreviates
  // September as "Sept", the only four-letter month.
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  return `${date.getDate()} ${month} ${date.getFullYear()}`;
}
