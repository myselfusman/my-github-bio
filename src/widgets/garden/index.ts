import { z } from "zod";
import { MOTION, n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";

const CELL = 20;
const PAD = 24;
const SKY = 74;

export const schema = z.object({
  login: z.string().trim().regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i).default("octocat"),
});

type Opts = z.output<typeof schema>;

/** Small stable hash so each day keeps its flower colour between renders. */
const hash = (s: string) => {
  let h = [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);
  // Final mix so similar inputs ("s1", "s2") land far apart.
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
};

/**
 * Your contribution year as a garden. Dark mode is a night garden (moon, stars,
 * fireflies); light mode is a day garden (sun, butterflies). A rain cloud drifts
 * across, and every plant sways. Plant shapes are drawn once and reused with
 * <use>; their flower colour comes from `color` on each <use> (currentColor).
 */
export default defineWidget({
  id: "garden",
  name: "Contribution garden",
  description: "Your contribution year as a living garden: night garden in dark mode, day garden in light. Live.",
  category: "stats",
  kind: "dynamic",
  schema,
  icons: () => [],
  alt: (o: Opts) => `Contribution garden of ${o.login}`,
  render(o, { p, mode, days = [], animate }) {
    const night = mode === "dark";
    const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
    const weeks = Math.max(1, Math.ceil((days.length + offset) / 7));
    const W = PAD * 2 + weeks * CELL;
    const bedY = SKY + 6;
    const H = bedY + 7 * CELL + 40;
    const total = days.reduce((s, d) => s + d.count, 0);
    const best = days.reduce((m, d) => Math.max(m, d.count), 0);

    const c = night
      ? { sky1: "#0b1022", sky2: "#141b34", soil: "#2b2119", soil2: "#3a2c20", grass: "#1f5f3a", leaf: "#4ade80", stem: "#22c55e", text: "#e2e8f0", muted: "#94a3b8" }
      : { sky1: "#cfe8ff", sky2: "#eef7ff", soil: "#c9a97c", soil2: "#b38f5f", grass: "#4caf50", leaf: "#16a34a", stem: "#15803d", text: "#0f172a", muted: "#475569" };
    const petals = [p.accent, p.accent2, "#f472b6", "#fb923c", "#a78bfa", "#38bdf8"];

    // Plant shapes in a 20x20 box, rooted at (10, 19).
    const leafL = (y: number) => `<ellipse cx="6.6" cy="${y}" rx="3.4" ry="1.7" fill="${c.leaf}" transform="rotate(-28 6.6 ${y})"/>`;
    const leafR = (y: number) => `<ellipse cx="13.4" cy="${y}" rx="3.4" ry="1.7" fill="${c.leaf}" transform="rotate(28 13.4 ${y})"/>`;
    const stem = (top: number) => `<path d="M10 19V${top}" stroke="${c.stem}" stroke-width="1.6" stroke-linecap="round"/>`;
    const ring = (cx: number, cy: number, r: number, pr: number, k: number) =>
      Array.from({ length: k }, (_, i) => {
        const a = (i / k) * Math.PI * 2;
        return `<ellipse cx="${n(cx + r * Math.cos(a))}" cy="${n(cy + r * Math.sin(a))}" rx="${pr}" ry="${n(pr * 0.62)}" transform="rotate(${n((a * 180) / Math.PI)} ${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))})" fill="currentColor"/>`;
      }).join("");
    const defs =
      `<linearGradient id="gd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky1}"/><stop offset="1" stop-color="${c.sky2}"/></linearGradient>` +
      `<g id="gd-0"><ellipse cx="10" cy="18.5" rx="5" ry="1.6" fill="${c.soil2}"/></g>` +
      `<g id="gd-1"><ellipse cx="10" cy="18.5" rx="5" ry="1.6" fill="${c.soil2}"/>${stem(15)}${leafL(14.5)}${leafR(14.5)}</g>` +
      `<g id="gd-2"><ellipse cx="10" cy="18.5" rx="5" ry="1.6" fill="${c.soil2}"/>${stem(9)}${leafL(15)}${leafR(12.5)}${leafL(10)}</g>` +
      `<g id="gd-3"><ellipse cx="10" cy="18.5" rx="5" ry="1.6" fill="${c.soil2}"/>${stem(7)}${leafL(15)}${leafR(13)}` +
      `<path d="M6.4 3.6Q6.4 9 10 9Q13.6 9 13.6 3.6L11.8 5.4L10 3L8.2 5.4Z" fill="currentColor"/></g>` +
      `<g id="gd-4"><ellipse cx="10" cy="18.5" rx="5" ry="1.6" fill="${c.soil2}"/>${stem(7)}${leafL(15)}${leafR(12)}${ring(10, 5.6, 3.6, 2.3, 8)}<circle cx="10" cy="5.6" r="2.3" fill="#facc15"/></g>` +
      `<g id="gd-5"><ellipse cx="10" cy="18.5" rx="5.5" ry="1.7" fill="${c.soil2}"/>${stem(6)}${leafL(15)}${leafR(12.5)}${leafL(10)}` +
      `${ring(10, 4.6, 4.4, 2.6, 12).replace(/currentColor/g, "#fbbf24")}<circle cx="10" cy="4.6" r="2.8" fill="#78350f"/></g>`;

    const style = animate
      ? `.sw{transform-box:fill-box;transform-origin:50% 100%;animation:sw 5s ease-in-out infinite}` +
        `@keyframes sw{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}` +
        `.cl{animation:cl 26s linear infinite}@keyframes cl{from{transform:translateX(-160px)}to{transform:translateX(${W + 40}px)}}` +
        `.rn{animation:rn .7s linear infinite}@keyframes rn{from{transform:translateY(0);opacity:.9}to{transform:translateY(46px);opacity:0}}` +
        `.tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.25}}` +
        `.ff{animation:ff 1.6s ease-in-out infinite alternate}@keyframes ff{from{opacity:.15}to{opacity:1}}` +
        `.wg{transform-box:fill-box;transform-origin:50% 50%;animation:wg .35s ease-in-out infinite alternate}@keyframes wg{to{transform:scaleX(.35)}}` +
        MOTION.reduce
      : undefined;

    const parts: string[] = [`<defs>${defs}</defs>`];
    parts.push(`<rect width="${W}" height="${H}" rx="16" fill="url(#gd-sky)"/>`);

    // Sky: stars and moon at night, a sun by day.
    if (night) {
      for (let i = 0; i < 40; i++) {
        const h = hash(`s${i}`);
        parts.push(`<circle cx="${(h % (W - 40)) + 20}" cy="${(h >> 8) % (SKY - 24) + 8}" r="${h % 3 === 0 ? 1.3 : 0.8}" fill="#e2e8f0"${animate ? ` class="tw" style="animation-delay:${(h % 30) / 10}s"` : ""}/>`);
      }
      parts.push(`<circle cx="${W - 70}" cy="34" r="17" fill="#fef3c7"/><circle cx="${W - 62}" cy="29" r="15" fill="${c.sky1}"/>`);
    } else {
      parts.push(`<circle cx="${W - 70}" cy="36" r="18" fill="#fde047"/><circle cx="${W - 70}" cy="36" r="26" fill="#fde047" opacity=".25"/>`);
    }
    parts.push(text(PAD, 32, `@${o.login}'s garden`, { size: 16, weight: 700, fill: c.text, font: "mono" }));
    parts.push(text(PAD, 54, `${total} contributions · best day ${best}`, { size: 13, fill: c.muted, font: "mono" }));

    // Soil bed with a grass edge.
    parts.push(`<rect x="${PAD - 8}" y="${bedY - 6}" width="${weeks * CELL + 16}" height="${7 * CELL + 14}" rx="10" fill="${c.soil}"/>`);
    parts.push(`<rect x="${PAD - 8}" y="${bedY - 8}" width="${weeks * CELL + 16}" height="5" rx="2.5" fill="${c.grass}"/>`);

    days.forEach((d, i) => {
      const k = i + offset;
      const x = PAD + Math.floor(k / 7) * CELL, y = bedY + (k % 7) * CELL;
      const kind = d.count === 0 ? 0 : d.count === best && best > 3 ? 5 : Math.min(4, d.level);
      const h = hash(d.date);
      const colour = kind >= 3 ? ` color="${petals[h % petals.length]}"` : "";
      const sway = animate && kind >= 2 ? ` class="sw" style="animation-delay:-${(h % 50) / 10}s"` : "";
      // Translate a wrapper, not the <use>: a CSS rotate on a moved <use> pivots
      // around the image origin and flings far-away plants out of the bed.
      parts.push(`<g transform="translate(${x} ${y})"><use href="#gd-${kind}"${colour}${sway}/></g>`);
    });

    if (animate && days.length) {
      // A rain cloud drifting over the beds.
      const drops = Array.from({ length: 7 }, (_, i) => `<path class="rn" style="animation-delay:${(i * 0.1).toFixed(1)}s" d="M${14 + i * 12} 30l-2 7" stroke="${night ? "#93c5fd" : "#3b82f6"}" stroke-width="1.6" stroke-linecap="round"/>`).join("");
      parts.push(
        `<g class="cl"><g transform="translate(0 ${bedY - 34})"><g fill="${night ? "#475569" : "#ffffff"}" opacity=".95"><ellipse cx="50" cy="18" rx="44" ry="13"/><circle cx="36" cy="12" r="13"/><circle cx="60" cy="8" r="16"/></g>${drops}</g></g>`,
      );
      // Pollinators: fireflies at night, butterflies by day.
      const route = (y: number, s: number) => `M${-20} ${y} C ${W * 0.25} ${y - 30 * s}, ${W * 0.5} ${y + 40 * s}, ${W * 0.75} ${y - 20 * s} S ${W + 30} ${y + 10}, ${W + 30} ${y}`;
      if (night)
        for (let i = 0; i < 7; i++)
          parts.push(`<g><circle r="2.6" fill="#fde68a" class="ff" style="animation-delay:${i * 0.3}s"/><circle r="7" fill="#fde68a" opacity=".18"/><animateMotion dur="${24 + i * 5}s" begin="-${i * 6}s" repeatCount="indefinite" path="${route(bedY + 10 + i * 20, i % 2 ? 1 : -1)}"/></g>`);
      else
        for (let i = 0; i < 3; i++) {
          const col = [p.accent2, "#f472b6", "#fb923c"][i];
          parts.push(`<g><g class="wg"><path d="M0 0l-7 -6l-1 9z M0 0l7 -6l1 9z" fill="${col}"/></g><animateMotion dur="${26 + i * 7}s" begin="-${i * 9}s" repeatCount="indefinite" path="${route(bedY + 20 + i * 40, i % 2 ? 1 : -1)}"/></g>`);
        }
    }

    // Legend: less → more.
    const ly = H - 18;
    parts.push(text(W - PAD - 150, ly + 4, "less", { size: 12, fill: c.muted, font: "mono", anchor: "end" }));
    [0, 1, 2, 3, 4].forEach((k, i) => parts.push(`<use href="#gd-${k}" x="${W - PAD - 142 + i * 22}" y="${ly - 14}"${k >= 3 ? ` color="${p.accent}"` : ""}/>`));
    parts.push(text(W - PAD, ly + 4, "more", { size: 12, fill: c.muted, font: "mono", anchor: "end" }));
    if (!days.length) parts.push(text(W / 2, bedY + 70, "No contribution data yet", { size: 16, fill: c.text, anchor: "middle" }));

    return svgDoc({ width: W, height: H, label: `@${o.login}: ${total} contributions in the past year, drawn as a garden`, body: parts.join(""), style });
  },
});
