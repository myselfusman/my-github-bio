import { XMLValidator } from "fast-xml-parser";
import { describe, expect, it } from "vitest";
import { parseContributions, summarise, type Day } from "@/lib/contrib";
import { renderWidget } from "@/widgets/render";

const td = (i: number, date: string, level: number) =>
  `<td tabindex="0" data-ix="${i}" style="width: 11px" data-date="${date}" id="contribution-day-component-${i}" data-level="${level}" class="ContributionCalendar-day"></td>`;
const tip = (i: number, text: string) => `<tool-tip id="t${i}" for="contribution-day-component-${i}" class="sr-only">${text}</tool-tip>`;

describe("parseContributions", () => {
  it("reads date, level and the exact count from the tooltip", () => {
    const html = td(1, "2026-11-29", 2) + td(0, "2026-11-28", 0) + tip(0, "No contributions on November 28th.") + tip(1, "1,204 contributions on November 29th.");
    expect(parseContributions(html)).toEqual([
      { date: "2026-11-28", level: 0, count: 0 },
      { date: "2026-11-29", level: 2, count: 1204 },
    ]);
  });
});

const days: Day[] = Array.from({ length: 365 }, (_, i) => {
  const d = new Date(Date.UTC(2025, 11, 1) + i * 864e5).toISOString().slice(0, 10);
  const count = i % 3 === 0 ? 0 : (i % 7) + 1;
  return { date: d, count, level: count ? Math.min(4, Math.ceil(count / 2)) : 0 };
});

describe("summarise", () => {
  it("counts totals and streaks", () => {
    const s = summarise(days);
    expect(s.total).toBe(days.reduce((a, d) => a + d.count, 0));
    expect(s.days30).toHaveLength(30);
    expect(s.longest).toBe(2);
    expect(summarise([]).total).toBe(0);
  });
});

describe("live widgets with data", () => {
  for (const widget of ["stats", "snake", "garden", "city"])
    for (const animate of [true, false])
      it(`${widget} renders valid SVG (animate=${animate})`, () => {
        const svg = renderWidget({ widget, options: { login: "octo" }, theme: "midnight", mode: "dark", animate, days }, {});
        expect(XMLValidator.validate(svg)).toBe(true);
        if (widget === "snake") expect(svg.includes("animateMotion")).toBe(animate);
      });
});

describe("infra city", () => {
  it("labels every tower and marks the months", () => {
    const svg = renderWidget({ widget: "city", options: { login: "octo" }, theme: "midnight", mode: "dark", days }, {});
    expect(XMLValidator.validate(svg)).toBe(true);
    expect((svg.match(/<title>[A-Z][a-z]{2} \d{4}, week \d/g) ?? []).length).toBeGreaterThan(50);
    expect(svg).toMatch(/>Jan 26</);
  });
});

describe("repo card", () => {
  it("renders live facts and survives missing data", () => {
    const repo = { name: "my-github-bio", description: "Build a GitHub profile README <fast> & easy", language: "TypeScript", stars: 12, forks: 3, branches: 4, defaultBranch: "main" };
    const svg = renderWidget({ widget: "repo", options: { login: "octo", repo: "my-github-bio" }, theme: "midnight", mode: "dark", repo }, {});
    expect(XMLValidator.validate(svg)).toBe(true);
    expect(svg).toContain("4 branches");
    expect(svg).toContain("&lt;fast&gt; &amp; easy");
    expect(XMLValidator.validate(renderWidget({ widget: "repo", options: { login: "octo", repo: "x" }, theme: "midnight", mode: "light" }, {}))).toBe(true);
  });
});

describe("snake order", () => {
  it("eats the quietest day first and the busiest last", () => {
    const d = (date: string, count: number) => ({ date, count, level: Math.min(4, count) });
    const few: Day[] = [d("2026-01-04", 5), d("2026-01-05", 1), d("2026-01-06", 0), d("2026-01-07", 3)];
    const svg = renderWidget({ widget: "snake", options: { login: "octo" }, theme: "midnight", mode: "dark", animate: true, days: few }, {});
    // Each eaten day pops: the third keyTime is the moment the head reaches it.
    const t = [...svg.matchAll(/type="scale"[^>]*keyTimes="0;[\d.]+;([\d.]+);/g)].map((m) => Number(m[1]));
    // Days in date order are counts 5, 1, 3 (the 0 is never eaten): 1 goes first, 5 last.
    expect(t).toHaveLength(3);
    expect(t[1]).toBeLessThan(t[2]);
    expect(t[2]).toBeLessThan(t[0]);
    expect(svg).toContain('rotate="auto"');
  });
});
