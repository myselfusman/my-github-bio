import "server-only";
import { hasIcon } from "@/icons/server";
import { iconKey } from "@/icons/types";

export const USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

type GhUser = { login: string; name: string | null; bio: string | null; location: string | null; blog: string | null; twitter_username: string | null; html_url: string };
type GhRepo = { fork: boolean; language: string | null; topics?: string[]; pushed_at: string };

/** What the builder fills in. Only public data, nothing else. */
export type Imported = {
  login: string;
  name: string;
  bio: string;
  location: string;
  links: { icon: string; label: string; url: string }[];
  stack: { icon: string; label: string }[];
};

/** GitHub language names whose icon key differs (e.g. "Shell" is a petrol brand in the catalogue). */
const LANG: Record<string, string> = {
  shell: "gnubash", "c#": "csharp", "c++": "cplusplus", html: "html5", vue: "vuedotjs",
  "jupyternotebook": "jupyter", dockerfile: "docker", hcl: "terraform", scss: "sass",
};

/** Pure: GitHub API data → builder fields. Stack = most-used languages, then topics that have an icon. */
export function toImported(u: GhUser, repos: GhRepo[], known: (key: string) => boolean = hasIcon): Imported {
  const counts = new Map<string, { label: string; n: number }>();
  const bump = (raw: string, label: string, weight: number) => {
    const name = raw.toLowerCase().replace(/\s+/g, "");
    const key = iconKey(LANG[name] ?? name);
    if (!key || !known(key)) return;
    const c = counts.get(key) ?? { label, n: 0 };
    c.n += weight;
    counts.set(key, c);
  };
  for (const r of repos.filter((r) => !r.fork)) {
    if (r.language) bump(r.language, r.language, 2);
    for (const t of r.topics ?? []) bump(t, t.charAt(0).toUpperCase() + t.slice(1), 1);
  }
  const stack = [...counts.entries()]
    .sort((a, b) => b[1].n - a[1].n)
    .slice(0, 12)
    .map(([icon, c]) => ({ icon, label: c.label.slice(0, 14) }));

  const links = [{ icon: "github", label: "GitHub", url: u.html_url }];
  if (u.blog) links.push({ icon: "googlechrome", label: "Portfolio", url: u.blog });
  if (u.twitter_username) links.push({ icon: "x", label: "X", url: `https://x.com/${u.twitter_username}` });

  return {
    login: u.login,
    name: (u.name || u.login).slice(0, 40),
    bio: (u.bio ?? "").replace(/\s+/g, " ").trim().slice(0, 90).trim(),
    location: (u.location ?? "").slice(0, 36),
    links,
    stack,
  };
}

export class GitHubError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function get<T>(path: string): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "my-github-bio" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(5000) });
  if (res.status === 404) throw new GitHubError("No GitHub account has that name.", 404);
  if (res.status === 403 || res.status === 429) throw new GitHubError("GitHub is busy right now. Try again in a few minutes.", 429);
  if (!res.ok) throw new GitHubError("Could not reach GitHub.", 502);
  return res.json() as Promise<T>;
}

export async function importUser(login: string): Promise<Imported> {
  const user = await get<GhUser>(`/users/${login}`);
  const repos = await get<GhRepo[]>(`/users/${login}/repos?per_page=100&sort=pushed&type=owner`);
  return toImported(user, repos);
}
