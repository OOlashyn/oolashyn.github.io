// The body of a post's newsletter email: the teaser that Kit puts into {{ message_content }} of
// kitTemplate.html. Title, date and author, cover, the post's description, a "Read More" button and
// the posts before it, like the Mailchimp emails it replaces. Email clients ignore most CSS, so
// every style is inline and the button is a table cell.
import type { NewsletterData, NewsletterPost } from '@/data/newsletter';

const colors = {
  heading: '#311e3e',
  text: '#3e3e40',
  link: '#5d47c6',
  button: '#4733a7',
  buttonText: '#ffffff',
};
const font = 'Helvetica, Arial, sans-serif';

const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

// Kit's preview text (shown after the subject in the inbox) is at most 150 characters
const previewTextLimit = 150;

/**
 * The inbox preview text: the post's description, cut at a word before Kit's limit when longer.
 */
export function previewText(description: string): string {
  const text = description.replace(/\s+/g, ' ').trim();
  if (text.length <= previewTextLimit) return text;
  const cut = text.slice(0, previewTextLimit - 1);
  const lastSpace = cut.lastIndexOf(' ');
  // Drop the half word and any punctuation left at the end, then mark the cut
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:–—-]+$/, '')}…`;
}

export function renderEmailBody(post: NewsletterPost, data: NewsletterData): string {
  const url = escapeHtml(post.url);
  const title = escapeHtml(post.title);

  const recent = post.recent
    .map(
      (link) =>
        `<a href="${escapeHtml(link.url)}" style="color: ${colors.link}; text-decoration: underline;">${escapeHtml(link.title)}</a>`,
    )
    .join('<br />');

  return [
    `<h1 class="email-title" style="margin: 0 0 12px; font-family: ${font}; font-size: 28px; line-height: 1.25; font-weight: 700; color: ${colors.heading};">`,
    `<a href="${url}" style="color: ${colors.heading}; text-decoration: none;">${title}</a></h1>`,
    `<p style="margin: 0 0 24px; font-family: ${font}; font-size: 15px; font-weight: 700; color: ${colors.text};">`,
    `${escapeHtml(post.displayDate)} | ${escapeHtml(data.author)}</p>`,
    `<a href="${url}" style="display: block; text-decoration: none;">`,
    `<img src="${escapeHtml(post.image)}" width="560" alt="" style="display: block; width: 100%; max-width: 560px; height: auto; border: 0; border-radius: 8px;" /></a>`,
    `<p style="margin: 24px 0 28px; font-family: ${font}; font-size: 16px; line-height: 1.6; color: ${colors.text};">`,
    `${escapeHtml(post.description)}</p>`,
    '<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto;"><tr>',
    `<td align="center" bgcolor="${colors.button}" style="border-radius: 6px; background-color: ${colors.button};">`,
    `<a href="${url}" style="display: inline-block; padding: 14px 32px; font-family: ${font}; font-size: 16px; font-weight: 700; color: ${colors.buttonText}; text-decoration: none; border-radius: 6px;">Read More</a>`,
    '</td></tr></table>',
    ...(recent
      ? [
          `<p style="margin: 36px 0 6px; font-family: ${font}; font-size: 14px; font-weight: 700; color: ${colors.heading};">Recent Articles:</p>`,
          `<p style="margin: 0; font-family: ${font}; font-size: 15px; line-height: 1.8; color: ${colors.text};">${recent}</p>`,
        ]
      : []),
  ].join('\n');
}
