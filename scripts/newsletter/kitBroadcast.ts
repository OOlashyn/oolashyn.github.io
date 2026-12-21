// Schedules a Kit broadcast for each new post, run by .github/workflows/newsletter.yml after a deploy.
//
//   bun scripts/newsletter/kitBroadcast.ts [--dry-run] [--slug <slug>] [--send-at <ISO time>]
//                                         [--expect-build <commit sha>] [--preview <file.html>]
//                                         [--site <url>]
//
// It reads /newsletter.json from the live site (src/pages/newsletter.json.ts), so it emails exactly
// what was deployed. Each post gets one broadcast, found again by its internal description
// ("olashyn.dev post: <slug>"), so a rerun never emails a post twice. A broadcast that is still
// scheduled gets the post's latest title and teaser, so a fix pushed before the send goes out with it.
//
// Send time: --send-at, else the post's newsletter.sendAt, else the next siteConfig.newsletter
// sendHour:00 in its time zone that is at least an hour away.
//
// Environment: KIT_API_KEY (needed unless --dry-run or --preview), KIT_EMAIL_TEMPLATE_ID (the
// kitTemplate.html template in Kit; the account default if unset), KIT_SEGMENT_ID (send to one
// segment only, e.g. yourself while testing; everyone if unset).
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import type { NewsletterData, NewsletterPost } from '@/data/newsletter';

import { siteConfig } from '@/config';
import { previewText, renderEmailBody } from './emailBody';
import { nextSendTime } from './sendTime';

const kitApi = 'https://api.kit.com/v4';
// Without --slug, posts older than this are left alone: a safety net in case Kit's list ever
// stops returning the descriptions that mark posts already sent
const maxPostAgeDays = 7;
// The default send time is never closer than this, so there's time to look at it in Kit
const minLeadMs = 60 * 60 * 1000;

interface KitBroadcast {
  id: number;
  description: string | null;
  status: string;
  send_at: string | null;
}

interface KitListResponse {
  broadcasts: KitBroadcast[];
  pagination: { has_next_page: boolean; end_cursor: string | null };
}

const { values: args } = parseArgs({
  options: {
    'dry-run': { type: 'boolean', default: false },
    slug: { type: 'string' },
    'send-at': { type: 'string' },
    'expect-build': { type: 'string' },
    preview: { type: 'string' },
    // Read /newsletter.json from another server, e.g. http://localhost:4321 for astro preview
    site: { type: 'string', default: siteConfig.url },
  },
});

const apiKey = process.env.KIT_API_KEY ?? '';
const templateId = process.env.KIT_EMAIL_TEMPLATE_ID ?? '';
const segmentId = process.env.KIT_SEGMENT_ID ?? '';
const dryRun = args['dry-run'];

const summary: string[] = [];
const report = (line: string): void => {
  console.log(line);
  summary.push(`- ${line}`);
};

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const markerFor = (slug: string): string => `olashyn.dev post: ${slug}`;

// --- Send time -----------------------------------------------------------------------------

// An explicit send time (--send-at or the post's newsletter.sendAt), if it is still ahead
function explicitSendTime(post: NewsletterPost, now: Date): Date | null {
  const value = args['send-at'] ?? post.sendAt;
  if (!value) return null;
  const time = new Date(value);
  if (Number.isNaN(time.getTime()))
    throw new Error(`Invalid send time "${value}" for ${post.slug}`);
  if (time.getTime() <= now.getTime() + 5 * 60 * 1000) {
    console.warn(`Send time ${time.toISOString()} for ${post.slug} has passed; using the default`);
    return null;
  }
  return time;
}

// --- Site and Kit --------------------------------------------------------------------------

async function loadNewsletter(): Promise<NewsletterData> {
  const expected = args['expect-build'];
  // GitHub Pages can take a few minutes to serve a new deploy everywhere
  for (let attempt = 1; attempt <= 20; attempt++) {
    const url = new URL('/newsletter.json', args.site);
    url.searchParams.set('build', expected ?? String(Date.now()));
    const response = await fetch(url, { cache: 'no-store' });
    if (response.ok) {
      const data = (await response.json()) as NewsletterData;
      if (!expected || data.build === expected) return data;
      console.log(`Live site is build ${data.build ?? 'unknown'}, waiting for ${expected}…`);
    } else {
      console.log(`${url.pathname} answered ${response.status}, retrying…`);
    }
    await sleep(30_000);
  }
  throw new Error(`The live site never served build ${expected ?? ''}`);
}

async function kit<T>(path: string, init: RequestInit = {}): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${kitApi}${path}`, {
      ...init,
      headers: {
        'X-Kit-Api-Key': apiKey,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });
    // Rate limited: back off and retry (Kit sends no Retry-After)
    if (response.status === 429 && attempt < 4) {
      await sleep(2 ** attempt * 5_000);
      continue;
    }
    if (!response.ok) {
      throw new Error(
        `Kit ${init.method ?? 'GET'} ${path} failed: ${response.status} ${await response.text()}`,
      );
    }
    return (await response.json()) as T;
  }
}

async function listBroadcasts(): Promise<Map<string, KitBroadcast>> {
  const byMarker = new Map<string, KitBroadcast>();
  let after: string | null = null;
  do {
    const query = new URLSearchParams({ per_page: '1000', slim: 'true' });
    if (after) query.set('after', after);
    const page: KitListResponse = await kit<KitListResponse>(`/broadcasts?${query}`);
    for (const broadcast of page.broadcasts) {
      if (broadcast.description) byMarker.set(broadcast.description, broadcast);
    }
    after = page.pagination.has_next_page ? page.pagination.end_cursor : null;
  } while (after);
  return byMarker;
}

function broadcastFields(post: NewsletterPost, data: NewsletterData): Record<string, unknown> {
  return {
    subject: post.title,
    preview_text: post.previewText ?? previewText(post.description),
    description: markerFor(post.slug),
    content: renderEmailBody(post, data),
    thumbnail_url: post.image,
    thumbnail_alt: post.title,
    published_at: post.date,
    // Email only, not Kit's web archive
    public: false,
    ...(templateId && { email_template_id: Number(templateId) }),
    ...(segmentId && {
      subscriber_filter: [{ all: [{ type: 'segment', ids: [Number(segmentId)] }] }],
    }),
  };
}

// --- Main ----------------------------------------------------------------------------------

async function schedulePost(
  post: NewsletterPost,
  data: NewsletterData,
  existing: KitBroadcast | undefined,
): Promise<void> {
  const now = new Date();
  const explicit = explicitSendTime(post, now);
  const label = `"${post.title}"`;

  if (existing && existing.status !== 'draft' && existing.status !== 'scheduled') {
    report(`${label}: already ${existing.status} (broadcast ${existing.id}), nothing to do`);
    return;
  }

  if (existing) {
    // Keep the time it was scheduled for unless one is set explicitly: a fix deployed at 08:30
    // must not push a 09:00 send to the next day
    const sendAt =
      explicit ??
      (existing.send_at ? null : nextSendTime(now, data.sendHour, data.sendTimeZone, minLeadMs));
    const fields = {
      ...broadcastFields(post, data),
      ...(sendAt && { send_at: sendAt.toISOString() }),
    };
    const when = sendAt?.toISOString() ?? existing.send_at;
    if (dryRun) {
      report(`${label}: would update ${existing.status} broadcast ${existing.id}, sending ${when}`);
      return;
    }
    await kit(`/broadcasts/${existing.id}`, { method: 'PUT', body: JSON.stringify(fields) });
    report(`${label}: updated ${existing.status} broadcast ${existing.id}, sending ${when}`);
    return;
  }

  const sendAt = explicit ?? nextSendTime(now, data.sendHour, data.sendTimeZone, minLeadMs);
  if (dryRun) {
    report(`${label}: would schedule a new broadcast for ${sendAt.toISOString()}`);
    return;
  }
  const created = await kit<{ broadcast: KitBroadcast }>('/broadcasts', {
    method: 'POST',
    body: JSON.stringify({ ...broadcastFields(post, data), send_at: sendAt.toISOString() }),
  });
  const { id, status } = created.broadcast;
  report(`${label}: scheduled broadcast ${id} for ${sendAt.toISOString()} (status: ${status})`);
  if (status !== 'scheduled') {
    throw new Error(`Broadcast ${id} was created as "${status}", not scheduled: check it in Kit`);
  }
}

async function main(): Promise<void> {
  const data = await loadNewsletter();
  const now = Date.now();

  let posts = data.posts;
  if (args.slug) {
    // Named by hand: any listed post, whatever its date (e.g. a test send of an older post)
    posts = posts.filter((post) => post.slug === args.slug);
    if (posts.length === 0)
      throw new Error(`No post "${args.slug}" among the latest posts in /newsletter.json`);
  } else {
    // After a deploy: only new posts, from the cutover day on and at most maxPostAgeDays old
    const sinceTime = new Date(`${data.since}T00:00:00Z`).getTime();
    const maxAgeMs = maxPostAgeDays * 24 * 60 * 60 * 1000;
    posts = posts.filter((post) => {
      const time = new Date(post.date).getTime();
      if (time < sinceTime || now - time > maxAgeMs) return false;
      if (post.skip) report(`"${post.title}": skipped (newsletter.skip)`);
      return !post.skip;
    });
  }

  if (args.preview) {
    const post = posts[0] ?? data.posts[0];
    if (!post) throw new Error('No post to preview');
    const template = readFileSync(new URL('./kitTemplate.html', import.meta.url), 'utf8');
    const html = template
      .replace('{{ message_content }}', renderEmailBody(post, data))
      .replaceAll('{{ unsubscribe_url }}', '#unsubscribe')
      .replaceAll('{{ subscriber_preferences_url }}', '#preferences')
      .replaceAll('{{ address }}', '600 1st Ave, Ste 330 PMB 92768, Seattle, WA 98104-2246');
    writeFileSync(args.preview, html);
    console.log(`Wrote a preview of "${post.title}" to ${args.preview}`);
    return;
  }

  if (posts.length === 0) {
    report('No new posts to email');
  } else {
    if (!apiKey && !dryRun) throw new Error('KIT_API_KEY is not set');
    const broadcasts = apiKey ? await listBroadcasts() : new Map<string, KitBroadcast>();
    for (const post of posts) await schedulePost(post, data, broadcasts.get(markerFor(post.slug)));
  }

  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    appendFileSync(
      summaryFile,
      `## Newsletter${dryRun ? ' (dry run)' : ''}\n\n${summary.join('\n')}\n`,
    );
  }
}

await main();
