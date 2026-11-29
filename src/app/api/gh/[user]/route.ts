import type { NextRequest } from "next/server";
import { GitHubError, importUser, USERNAME } from "@/lib/github";
import { clientIp, limit } from "@/lib/ratelimit";

export const maxDuration = 10;

const json = (body: unknown, status: number, cache = "no-store") =>
  Response.json(body, { status, headers: { "Cache-Control": cache, "X-Content-Type-Options": "nosniff" } });

/** GET /api/gh/<username>: public profile data for the builder. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/gh/[user]">) {
  const { user } = await ctx.params;
  if (!USERNAME.test(user)) return json({ error: "That is not a valid GitHub username." }, 400);

  const rl = await limit("github", clientIp(req.headers));
  if (!rl.ok) return json({ error: "Too many look-ups. Wait a minute and try again." }, 429);

  try {
    // The CDN keeps each profile for an hour, so repeat look-ups cost GitHub nothing.
    return json(await importUser(user), 200, "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400");
  } catch (e) {
    if (e instanceof GitHubError) return json({ error: e.message }, e.status);
    console.error("github import failed", e);
    return json({ error: "Could not reach GitHub." }, 502);
  }
}
