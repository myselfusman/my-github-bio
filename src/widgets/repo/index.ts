import { z } from "zod";
import { REPO_NAME } from "@/lib/repo";
import { esc, fit, n, svgDoc, text, wrap } from "@/lib/svg";
import { defineWidget } from "../types";
import { look } from "../shared";

const W = 590;
const H = 180;

/** GitHub's own colours for the most common languages. */
const LANG: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572a5", Go: "#00add8", Rust: "#dea584", Java: "#b07219",
  "C#": "#178600", "C++": "#f34b7d", C: "#555555", PHP: "#4f5d95", Ruby: "#701516", Shell: "#89e051", HTML: "#e34c26",
  CSS: "#563d7c", Vue: "#41b883", Dart: "#00b4ab", Kotlin: "#a97bff", Swift: "#f05138", Dockerfile: "#384d54", HCL: "#844fba",
};

// Octicons-style glyphs (16px grid), drawn with currentColor.
const BOOK = "M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z";
const STAR = "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z";
const FORK = "M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z";
const BRANCH = "M9.5 3.25a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25Zm-6 0a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm8.25-.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z";
const glyph = (d: string, x: number, y: number, fill: string) => `<g transform="translate(${n(x)} ${n(y)})"><path d="${d}" fill="${fill}"/></g>`;

export const schema = z.object({
  look,
  login: z.string().trim().regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i).default("octocat"),
  repo: z.string().trim().regex(REPO_NAME).default("Hello-World"),
});

type Opts = z.output<typeof schema>;

export default defineWidget({
  id: "repo",
  name: "Project card",
  description: "One repository: description, language, stars, forks and branches. Live.",
  category: "stats",
  kind: "dynamic",
  source: "repo",
  schema,
  icons: () => [],
  alt: (o: Opts) => `${o.login}/${o.repo} on GitHub`,
  render(o, { p, repo }) {
    const r = repo ?? { name: o.repo, description: "", language: "", stars: 0, forks: 0, branches: 1, defaultBranch: "main" };
    const parts: string[] = [];
    if (o.look !== "clean") parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${p.panel}" stroke="${p.line}"/>`);
    else parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${p.line}"/>`);
    if (o.look === "bold") parts.push(`<rect width="10" height="${H}" rx="5" fill="${p.accent}"/>`);
    parts.push(glyph(BOOK, 26, 26, p.muted));
    parts.push(text(52, 40, fit(r.name, W - 210, 20), { size: 20, weight: 700, fill: p.accent }));
    // Default branch chip on the right.
    const chip = fit(r.defaultBranch, 120, 13, true);
    const cw = chip.length * 8 + 40;
    parts.push(`<rect x="${W - 24 - cw}" y="22" width="${cw}" height="26" rx="13" fill="none" stroke="${p.line}"/>`);
    parts.push(glyph(BRANCH, W - 24 - cw + 10, 27, p.muted));
    parts.push(text(W - 24 - cw + 30, 40, chip, { size: 13, fill: p.muted, font: "mono" }));

    const desc = r.description ? wrap(r.description, W - 56, 16, 2) : ["No description yet."];
    desc.forEach((l, i) => parts.push(text(28, 80 + i * 24, l, { size: 16, fill: r.description ? p.text : p.muted })));

    let x = 28;
    const y = H - 30;
    if (r.language) {
      parts.push(`<circle cx="${x + 7}" cy="${y - 5}" r="7" fill="${LANG[r.language] ?? p.accent2}"/>`);
      parts.push(text(x + 22, y, r.language, { size: 15, fill: p.muted }));
      x += 40 + r.language.length * 8.5;
    }
    for (const [d, value, label] of [[STAR, r.stars, ""], [FORK, r.forks, ""], [BRANCH, r.branches, r.branches === 1 ? " branch" : " branches"]] as const) {
      parts.push(glyph(d, x, y - 13, p.muted));
      parts.push(text(x + 22, y, `${value}${label}`, { size: 15, fill: p.muted, extra: 'style="font-variant-numeric:tabular-nums"' }));
      x += 52 + `${value}${label}`.length * 8;
    }
    return svgDoc({ width: W, height: H, label: `${esc(o.login)}/${r.name}: ${r.description || "repository"}. ${r.stars} stars, ${r.forks} forks, ${r.branches} branches.`, body: parts.join("") });
  },
});
