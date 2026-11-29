import { ALIASES } from "./types";

/** [key, title, hex] rows, as in src/generated/icon-index.json. */
export type IndexRow = [string, string, string];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]/g, "");

/**
 * Rank icons for a query: exact name or alias first, then prefix, then substring.
 * Shorter names win ties, so "go" finds Go before Google.
 */
export function searchIcons(index: IndexRow[], query: string, limit = 24): IndexRow[] {
  const q = norm(query);
  if (!q) return [];
  const alias = ALIASES[q];
  const scored: [number, IndexRow][] = [];
  for (const row of index) {
    const k = row[0];
    const t = norm(row[1]);
    let s = -1;
    if (k === alias || k === q || t === q) s = 0;
    else if (k.startsWith(q) || t.startsWith(q)) s = 1;
    else if (k.includes(q) || t.includes(q)) s = 2;
    if (s >= 0) scored.push([s * 1000 + t.length, row]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map((x) => x[1]);
}
