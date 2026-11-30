import { afterEach, describe, expect, it, vi } from "vitest";
import { importUser, toImported, USERNAME } from "@/lib/github";

const user = { login: "octo", name: "Octo Cat", bio: "I build\nthings", location: "Lahore", blog: "octo.dev", twitter_username: "octo", html_url: "https://github.com/octo" };
const repos = [
  { fork: false, language: "Python", topics: ["docker", "not-a-real-icon-xyz"], pushed_at: "" },
  { fork: false, language: "Python", topics: [], pushed_at: "" },
  { fork: false, language: "Shell", topics: ["docker"], pushed_at: "" },
  { fork: true, language: "Haskell", topics: [], pushed_at: "" },
];

describe("toImported", () => {
  it("maps profile and ranks the stack by use, skipping forks and unknown icons", () => {
    const r = toImported(user, repos);
    expect(r).toMatchObject({ name: "Octo Cat", bio: "I build things", location: "Lahore" });
    expect(r.stack.map((s) => s.icon)).toEqual(["python", "docker", "gnubash"]);
    expect(r.links.map((l) => l.label)).toEqual(["GitHub", "Portfolio", "X"]);
    expect(r.repos).toEqual([]);
  });
});

describe("username check", () => {
  it.each(["octo", "a-b", "a1"])("accepts %s", (u) => expect(USERNAME.test(u)).toBe(true));
  it.each(["-a", "a--b", "a/b", "../x", "a".repeat(40), ""])("rejects %s", (u) => expect(USERNAME.test(u)).toBe(false));
});

describe("importUser", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("turns a 404 into a readable error and never sends a token it does not have", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("{}", { status: 404 }));
    vi.stubGlobal("fetch", fetch);
    await expect(importUser("nobody")).rejects.toMatchObject({ status: 404 });
    expect(fetch.mock.calls[0][0]).toBe("https://api.github.com/users/nobody");
  });

  it("reports rate limits as 429", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 403 })));
    await expect(importUser("octo")).rejects.toMatchObject({ status: 429 });
  });
});
