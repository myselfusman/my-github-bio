import { z } from "zod";
import { MOTION, n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";

const STEP = 17;
const PAD = 20;
const TOP = 42;

export const schema = z.object({
  login: z.string().trim().regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i).default("octocat"),
});

type Opts = z.output<typeof schema>;

/**
 * A garden that grows from your contribution year: one plot per day, a plant
 * whose size follows that day's level, growing left to right like a time-lapse.
 * Plants are drawn once in <defs> and placed with <use> to keep the file small.
 */
export default defineWidget({
  id: "garden",
  name: "Contribution garden",
  description: "Your contribution year as a garden that grows like a time-lapse. Live.",
  category: "stats",
  kind: "dynamic",
  schema,
  icons: () => [],
  alt: (o: Opts) => `Contribution garden of ${o.login}`,
  render(o, { p, mode, days = [], animate }) {
    const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
    const weeks = Math.max(1, Math.ceil((days.length + offset) / 7));
    const W = PAD * 2 + weeks * STEP;
    const H = TOP + 7 * STEP + 26;
    const soil = mode === "dark" ? "#4a3b2c" : "#d6c2a3";
    const leaf = mode === "dark" ? "#4ade80" : "#15803d";
    const stem = mode === "dark" ? "#22c55e" : "#166534";
    const total = days.reduce((s, d) => s + d.count, 0);

    // Plant shapes in a 16x16 box, rooted at the bottom centre (8,15).
    const defs =
      `<g id="gd-s"><rect x="2" y="13" width="12" height="3" rx="1.5" fill="${soil}"/></g>` +
      `<g id="gd-1"><ellipse cx="6" cy="11.5" rx="2.6" ry="1.4" fill="${leaf}" transform="rotate(-30 6 11.5)"/><ellipse cx="10" cy="11.5" rx="2.6" ry="1.4" fill="${leaf}" transform="rotate(30 10 11.5)"/></g>` +
      `<g id="gd-2"><path d="M8 14V7" stroke="${stem}" stroke-width="1.4"/><ellipse cx="5.2" cy="9" rx="3" ry="1.6" fill="${leaf}" transform="rotate(-30 5.2 9)"/><ellipse cx="10.8" cy="10.5" rx="3" ry="1.6" fill="${leaf}" transform="rotate(30 10.8 10.5)"/></g>` +
      `<g id="gd-3"><use href="#gd-2"/><circle cx="8" cy="5.5" r="2.4" fill="${p.accent2}"/></g>` +
      `<g id="gd-4"><path d="M8 14V6" stroke="${stem}" stroke-width="1.4"/><ellipse cx="5" cy="10" rx="3" ry="1.5" fill="${leaf}" transform="rotate(-30 5 10)"/>` +
      [0, 72, 144, 216, 288].map((a) => `<circle cx="${n(8 + 3.1 * Math.cos((a * Math.PI) / 180))}" cy="${n(4.6 + 3.1 * Math.sin((a * Math.PI) / 180))}" r="2.1" fill="${p.accent}"/>`).join("") +
      `<circle cx="8" cy="4.6" r="1.6" fill="#facc15"/></g>`;

    const loop = 18;
    const style = animate
      ? `.gr{transform-box:fill-box;transform-origin:50% 100%;animation:gr ${loop}s ease-out infinite backwards}` +
        `@keyframes gr{0%{transform:scale(0)}7%{transform:scale(1)}88%{transform:scale(1)}96%,100%{transform:scale(0)}}` +
        `.fly{animation:fly 1s ease-in-out infinite alternate}@keyframes fly{to{opacity:.55}}` +
        MOTION.reduce
      : undefined;

    const parts: string[] = [`<defs>${defs}</defs>`];
    parts.push(text(PAD, 26, `${total} contributions grew this garden`, { size: 14, fill: p.muted, font: "mono" }));
    days.forEach((d, i) => {
      const k = i + offset;
      const x = PAD + Math.floor(k / 7) * STEP, y = TOP + (k % 7) * STEP;
      parts.push(`<use href="#gd-s" x="${x}" y="${y}"/>`);
      if (!d.level) return;
      const delay = animate ? ` class="gr" style="animation-delay:${n((i / Math.max(1, days.length)) * loop * 0.6)}s"` : "";
      parts.push(`<use href="#gd-${Math.min(4, d.level)}" x="${x}" y="${y}"${delay}/>`);
    });
    if (animate && days.length) {
      // Two butterflies drifting over the beds.
      const wing = (c: string) => `<g class="fly"><path d="M0 0l-6 -5l-1 7z M0 0l6 -5l1 7z" fill="${c}"/></g>`;
      const path = (y: number) => `M${-20} ${y} C ${W * 0.3} ${y - 40}, ${W * 0.6} ${y + 40}, ${W + 20} ${y}`;
      parts.push(`<g>${wing(p.accent2)}<animateMotion dur="22s" repeatCount="indefinite" path="${path(TOP + 30)}"/></g>`);
      parts.push(`<g>${wing(p.accent)}<animateMotion dur="29s" begin="-9s" repeatCount="indefinite" path="${path(TOP + 80)}"/></g>`);
    }
    if (!days.length) parts.push(text(PAD, TOP + 50, "No contribution data yet", { size: 16, fill: p.muted }));
    return svgDoc({ width: W, height: H, label: `@${o.login}: ${total} contributions in the past year, drawn as a garden`, body: parts.join(""), style });
  },
});
