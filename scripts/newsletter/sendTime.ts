// When a post's newsletter goes out by default: the next hour:00 in a time zone that is at least
// minLeadMs away (so there's time to look at the broadcast in Kit). Uses the zone's own rules, so
// 09:00 Toronto time is 14:00 UTC in winter and 13:00 UTC in summer.

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function zonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

// The UTC instant of hour:00 on a calendar day in a time zone (day may overflow the month)
function zonedTime(year: number, month: number, day: number, hour: number, timeZone: string): Date {
  const guess = Date.UTC(year, month - 1, day, hour);
  const local = zonedParts(new Date(guess), timeZone);
  const offset =
    Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second) -
    guess;
  return new Date(guess - offset);
}

export function nextSendTime(
  now: Date,
  hour: number,
  timeZone: string,
  minLeadMs: number = 60 * 60 * 1000,
): Date {
  const today = zonedParts(now, timeZone);
  for (let days = 0; days < 3; days++) {
    const candidate = zonedTime(today.year, today.month, today.day + days, hour, timeZone);
    if (candidate.getTime() - now.getTime() >= minLeadMs) return candidate;
  }
  throw new Error(`No send time found after ${now.toISOString()}`);
}
