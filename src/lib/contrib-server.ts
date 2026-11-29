import "server-only";
import { USERNAME } from "./github";
import { parseContributions, type Day } from "./contrib";

const cache = new Map<string, { at: number; days: Day[] }>();
const TTL = 60 * 60 * 1000;

/** Public contribution graph; no token needed. Cached per instance for an hour. */
export async function contributions(login: string): Promise<Day[]> {
  if (!USERNAME.test(login)) throw new Error("bad username");
  const key = login.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.days;
  const res = await fetch(`https://github.com/users/${key}/contributions`, {
    headers: { "User-Agent": "my-github-bio", Accept: "text/html" },
    signal: AbortSignal.timeout(5000),
  });
  if (res.status === 404) throw new Error("No GitHub account has that name.");
  if (!res.ok) throw new Error("GitHub is busy right now.");
  const days = parseContributions(await res.text());
  if (cache.size > 500) cache.clear();
  cache.set(key, { at: Date.now(), days });
  return days;
}
