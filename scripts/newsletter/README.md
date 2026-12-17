# Newsletter (Kit)

New posts are emailed as scheduled Kit broadcasts. After every deploy to `master`,
`.github/workflows/newsletter.yml` runs `kitBroadcast.ts`, which reads `/newsletter.json` from the
live site and schedules one broadcast per new post. Kit holds it until the send time, so there's
time to check it in Kit (Send → Broadcasts) and edit or cancel it.

| File | What it is |
|---|---|
| `kitTemplate.html` | The email layout. It lives in Kit; this is the copy to paste in |
| `emailBody.ts` | Each post's email body: title, date, cover, teaser, Read More, Recent Articles |
| `sendTime.ts` | The default send time: the next 09:00 Toronto time, at least an hour away |
| `kitBroadcast.ts` | Finds new posts and creates or updates their broadcasts |

## Per post

- Nothing to do: the email goes out at the next 09:00 Toronto time after the deploy
  (`siteConfig.newsletter`).
- Another time: `newsletter: { sendAt: "2026-12-18 09:00 -0500" }` in the frontmatter.
- No email: `newsletter: { skip: true }`.
- Inbox preview text (the line after the subject, at most 150 characters):
  `newsletter: { previewText: "…" }`. Without it, the description is cut at a word before 150.
- Each post is emailed once. A pushed fix before the send time updates the scheduled email.
- Only posts dated on or after `siteConfig.newsletter.since` (the Mailchimp cutover) and at most
  7 days old are picked up automatically. Any of the 10 latest posts can be sent by running the
  workflow by hand with its slug.

## One-time setup

1. **Template:** in Kit, Email Templates → New Email Template → Create HTML Template. Paste
   `kitTemplate.html`, name it "olashyn.dev", save. Copy its id from the address bar (or
   `GET https://api.kit.com/v4/email_templates`).
2. **API key:** Settings → Developer → API keys (v4). Copy it once: Kit won't show it again.
3. **Repository settings** (Settings → Secrets and variables → Actions):
   - secret `KIT_API_KEY`
   - variable `KIT_EMAIL_TEMPLATE_ID`
   - variable `KIT_SEGMENT_ID` (optional): a segment with only you in it, for test sends
   - variable `NEWSLETTER_ENABLED`: leave unset until the cutover. Until it is `true`, every run
     is a dry run that only reports what it would schedule.
4. **Test:** with `KIT_SEGMENT_ID` set to your test segment and `NEWSLETTER_ENABLED=true`, run
   the workflow by hand (Actions → Schedule newsletter → Run workflow) with a slug, a send time a
   few minutes ahead and dry run off. Check the broadcast shows as Scheduled in Kit and the email
   arrives as expected, then delete the test segment variable.
5. **Cutover:** pause the Mailchimp RSS campaign, set `since` in `src/config.ts` to the cutover
   day, and set `NEWSLETTER_ENABLED` to `true`.

## Locally

```bash
# Preview the email for the newest post in /newsletter.json (open the file in a browser)
bun scripts/newsletter/kitBroadcast.ts --preview email-preview.html

# What would be scheduled, without touching Kit (reads the list from Kit if KIT_API_KEY is set)
bun scripts/newsletter/kitBroadcast.ts --dry-run

# Against a local build instead of the live site
bun run preview   # then, in another terminal:
bun scripts/newsletter/kitBroadcast.ts --site http://localhost:4321 --dry-run
```
