import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Per-IP sliding-window limits. Responses are cached on Vercel's CDN, so a
 * function only runs (and only counts) when the URL is not cached yet.
 *
 * With UPSTASH_REDIS_REST_URL / _TOKEN set, limits are shared across all
 * instances. Without them, each instance keeps its own in-memory window: good
 * enough locally, weaker in production.
 */
export type Bucket = "widget" | "github";
const LIMITS: Record<Bucket, { tokens: number; window: `${number} s` | `${number} m` }> = {
  widget: { tokens: 120, window: "1 m" },
  github: { tokens: 30, window: "1 m" },
};

type Result = { ok: boolean; remaining: number; reset: number };

// Upstash's own names, or the KV_* names the Vercel Marketplace integration sets.
const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

const upstash = redis
  ? (Object.fromEntries(
      (Object.keys(LIMITS) as Bucket[]).map((b) => [
        b,
        new Ratelimit({
          redis,
          limiter: Ratelimit.slidingWindow(LIMITS[b].tokens, LIMITS[b].window),
          prefix: `rl:${b}`,
          analytics: false,
        }),
      ]),
    ) as Record<Bucket, Ratelimit>)
  : null;

// ---- in-memory fallback (fixed window, bounded size)
const memory = new Map<string, { count: number; reset: number }>();
const MAX_KEYS = 10_000;

function windowMs(w: string): number {
  const [num, unit] = w.split(" ");
  return Number(num) * (unit === "m" ? 60_000 : 1000);
}

function memoryLimit(bucket: Bucket, id: string): Result {
  const now = Date.now();
  const { tokens, window } = LIMITS[bucket];
  const key = `${bucket}:${id}`;
  let entry = memory.get(key);
  if (!entry || entry.reset <= now) {
    if (memory.size >= MAX_KEYS) {
      for (const [k, v] of memory) if (v.reset <= now) memory.delete(k);
      if (memory.size >= MAX_KEYS) memory.clear();
    }
    entry = { count: 0, reset: now + windowMs(window) };
    memory.set(key, entry);
  }
  entry.count++;
  return { ok: entry.count <= tokens, remaining: Math.max(0, tokens - entry.count), reset: entry.reset };
}

/** Count one request from `id` in `bucket`; `ok: false` means answer with 429. */
export async function limit(bucket: Bucket, id: string): Promise<Result> {
  if (!upstash) return memoryLimit(bucket, id);
  try {
    const r = await upstash[bucket].limit(id);
    return { ok: r.success, remaining: r.remaining, reset: r.reset };
  } catch {
    // Redis outage: fall back rather than take the whole site down.
    return memoryLimit(bucket, id);
  }
}

/** Vercel sets x-forwarded-for itself, so its first entry is the client. */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || headers.get("x-real-ip") || "unknown";
}
