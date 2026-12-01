/** One day of the public contribution graph. */
export type Day = { date: string; count: number; level: number };

/**
 * Parse github.com/users/<login>/contributions: each day is a <td data-date
 * data-level id=…> and its count is in the <tool-tip for=id> text.
 */
export function parseContributions(html: string): Day[] {
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>\s*(No|\d[\d,]*) contribution/g)) counts.set(m[1], m[2] === "No" ? 0 : Number(m[2].replace(/,/g, "")));
  const days: Day[] = [];
  for (const m of html.matchAll(/<td[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
    const tag = m[0];
    const id = /\sid="([^"]+)"/.exec(tag)?.[1] ?? "";
    const level = Number(/data-level="(\d)"/.exec(tag)?.[1] ?? 0);
    days.push({ date: m[1], level, count: counts.get(id) ?? (level ? 1 : 0) });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

export type Summary = { total: number; last30: number; peak30: number; current: number; longest: number; days30: number[] };

/** Totals, the last 30 days and the current and longest commit streaks, for the stats card. */
export function summarise(days: Day[]): Summary {
  const last = days.slice(-30).map((d) => d.count);
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // A streak is still alive if today has no commits yet but yesterday did.
  let current = 0;
  const rev = [...days].reverse();
  for (let i = 0; i < rev.length; i++) {
    if (rev[i].count) current++;
    else if (i > 0 || current) break;
  }
  return {
    total: days.reduce((s, d) => s + d.count, 0),
    last30: last.reduce((s, n) => s + n, 0),
    peak30: Math.max(0, ...last),
    current,
    longest,
    days30: last,
  };
}

/** A believable, fixed year of activity for previews (busier towards the end). */
export function sampleDays(): Day[] {
  const start = Date.UTC(2025, 11, 7);
  return Array.from({ length: 364 }, (_, i) => {
    const wave = Math.sin(i / 9) + Math.sin(i / 23) + (i / 364) * 2.2;
    const seed = (i * 2654435761) % 997;
    const count = Math.max(0, Math.round(wave * 3 + (seed % 7) - 3));
    return { date: new Date(start + i * 864e5).toISOString().slice(0, 10), count, level: count ? Math.min(4, Math.ceil(count / 3)) : 0 };
  });
}
