import "server-only";
import { getJson, USERNAME } from "./github";
import { REPO_NAME, type RepoData } from "./repo";

const cache = new Map<string, { at: number; data: RepoData }>();
const TTL = 60 * 60 * 1000;

type GhRepo = { name: string; description: string | null; language: string | null; stargazers_count: number; forks_count: number; default_branch: string };

/** Repository facts and branch count; cached per instance for an hour. */
export async function repoData(owner: string, repo: string): Promise<RepoData> {
  if (!USERNAME.test(owner) || !REPO_NAME.test(repo)) throw new Error("bad repository name");
  const key = `${owner}/${repo}`.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  const r = await getJson<GhRepo>(`/repos/${owner}/${repo}`);
  const branches = await getJson<unknown[]>(`/repos/${owner}/${repo}/branches?per_page=100`);
  const data: RepoData = {
    name: r.name,
    description: r.description ?? "",
    language: r.language ?? "",
    stars: r.stargazers_count,
    forks: r.forks_count,
    branches: branches.length,
    defaultBranch: r.default_branch,
  };
  if (cache.size > 500) cache.clear();
  cache.set(key, { at: Date.now(), data });
  return data;
}
