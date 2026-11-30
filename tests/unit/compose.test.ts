import { describe, expect, it, vi } from "vitest";
import { compose, linkUrl, safeUrl } from "@/lib/compose";
import { DEFAULT_CONFIG, migrate } from "@/lib/config";
import { decodeOptions } from "@/lib/encode";
import { readme } from "@/lib/readme";
import { parseOptions } from "@/widgets/render";

describe("safeUrl", () => {
  it.each([
    ["devops.example.com", "https://devops.example.com/"],
    ["https://linkedin.com/in/x", "https://linkedin.com/in/x"],
    ["me@example.com", "mailto:me@example.com"],
  ])("accepts %s", (raw, want) => expect(safeUrl(raw)).toBe(want));

  it.each(["javascript:alert(1)", "data:text/html,x", "http://insecure.com", "ftp://x.com", "", "not a url", "https://localhost"])("rejects %s", (raw) =>
    expect(safeUrl(raw)).toBeNull(),
  );
});

describe("compose", () => {
  const cfg = migrate({ links: [{ icon: "linkedin", label: "LinkedIn", url: "linkedin.com/in/x" }, { icon: "x", label: "Bad", url: "javascript:alert(1)" }] });

  it("produces options every widget schema accepts", () => {
    for (const b of compose({ ...cfg, on: { header: true, buttons: true, numbers: true, about: true, stack: true, repos: false, map: false, certs: false, timeline: false, stats: false, activity: false, footer: true } }))
      for (const it of b.items) expect(() => parseOptions(it.widget, it.options)).not.toThrow();
  });

  it("drops unsafe links and hidden blocks", () => {
    const blocks = compose({ ...cfg, on: { ...cfg.on, numbers: false } });
    expect(blocks.map((b) => b.key)).not.toContain("numbers");
    const buttons = blocks.find((b) => b.key === "buttons")!;
    expect(buttons.items).toHaveLength(1);
    expect(buttons.items[0].href).toBe("https://linkedin.com/in/x");
  });

  it("passes the look and prompt to every widget", () => {
    const blocks = compose({ ...cfg, look: "clean", prompt: { show: false, user: "u", host: "h" } });
    const header = blocks.find((b) => b.key === "header")!.items[0].options;
    expect(header).toMatchObject({ look: "clean", showPrompt: false, user: "u", host: "h" });
  });
});

describe("readme", () => {
  it("writes picture pairs whose options decode back", () => {
    const md = readme({ ...DEFAULT_CONFIG, name: `A "quote" <b>` }, "https://my-github-bio.vercel.app", () => `alt "x"`);
    expect(md).toContain('<source media="(prefers-color-scheme: dark)"');
    expect(md).not.toContain("<b>");
    expect(md).toContain("alt=\"alt &quot;x&quot;\"");
    const o = new URL(md.match(/src="([^"]+)"/)![1].replace(/&amp;/g, "&")).searchParams.get("o")!;
    expect(decodeOptions(o)).toMatchObject({ name: `A "quote" <b>` });
  });
});

describe("site url", () => {
  it("uses the address Vercel provides, with https and no trailing slash", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL", "some-project.vercel.app/");
    const { siteUrl } = await import("@/lib/site");
    expect(siteUrl()).toBe("https://some-project.vercel.app");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://bio.example.com");
    expect(siteUrl()).toBe("https://bio.example.com");
    vi.unstubAllEnvs();
  });
});

describe("linkUrl", () => {
  it.each([
    ["linkedin", "myself-usman", "https://www.linkedin.com/in/myself-usman"],
    ["linkedin", "https://www.linkedin.com/in/myself-usman/", "https://www.linkedin.com/in/myself-usman/"],
    ["x", "@usman", "https://x.com/usman"],
    ["youtube", "@chan", "https://youtube.com/@chan"],
    ["whatsapp", "+92 304 6101141", "https://wa.me/923046101141"],
    ["gmail", "me@example.com", "mailto:me@example.com"],
    ["googlechrome", "myselfusman.com", "https://myselfusman.com/"],
  ])("%s %s", (icon, raw, want) => {
    expect(linkUrl(icon, raw)).toBe(want);
  });

  it("rejects handles with odd characters", () => {
    expect(linkUrl("linkedin", "a b<c")).toBeNull();
  });
});

describe("order", () => {
  it("follows the saved order and keeps new widgets", () => {
    const c = migrate({ order: ["footer", "header", "nope"] });
    expect(c.order.slice(0, 2)).toEqual(["footer", "header"]);
    expect(c.order).toContain("activity");
    expect(compose(c)[0].key).toBe("footer");
  });
});

describe("contribution graph", () => {
  it("folds old snake/garden/city settings into one widget", () => {
    const c = migrate({ github: "octo", on: { garden: true }, order: ["header", "garden", "snake", "footer"] });
    expect(c.on.activity).toBe(true);
    expect(c.activity).toBe("garden");
    expect(c.order.slice(0, 3)).toEqual(["header", "activity", "footer"]);
    expect(compose(c).find((b) => b.key === "activity")!.items[0].widget).toBe("garden");
  });
});

describe("example profile", () => {
  it("turns every widget on with options each widget accepts", async () => {
    const { EXAMPLE_CONFIG } = await import("@/lib/config");
    const blocks = compose(EXAMPLE_CONFIG);
    expect(blocks.length).toBeGreaterThan(10);
    for (const b of blocks) for (const it of b.items) expect(() => parseOptions(it.widget, it.options)).not.toThrow();
  });
});
