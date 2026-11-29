import { z } from "zod";
import { summarise } from "@/lib/contrib";
import { fit, n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";
import { look } from "../shared";

const W = 1200;
const H = 250;

export const schema = z.object({
  look,
  login: z.string().trim().regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i).default("octocat"),
});

type Opts = z.output<typeof schema>;

export default defineWidget({
  id: "stats",
  name: "GitHub stats",
  description: "Commits in the last 30 days as a graph, with total, peak and streaks. Live.",
  category: "stats",
  kind: "dynamic",
  schema,
  icons: () => [],
  alt: (o: Opts) => `GitHub activity of ${o.login} in the last 30 days`,
  render(o, { p, days = [] }) {
    const s = summarise(days);
    const term = o.look === "terminal";
    const bold = o.look === "bold";
    const font = term ? "mono" : "sans";
    const parts: string[] = [];
    if (o.look !== "clean") parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${p.panel}" stroke="${p.line}"/>`);
    if (bold) parts.push(`<rect x="0" y="0" width="12" height="${H}" rx="6" fill="${p.accent}"/>`);

    // Left: the headline number.
    parts.push(text(48, 110, String(s.last30), { size: bold ? 84 : 72, weight: 800, fill: p.text, extra: 'style="font-variant-numeric:tabular-nums"' }));
    parts.push(text(50, 148, "contributions", { size: 19, fill: p.muted, font }));
    parts.push(text(50, 174, "in the last 30 days", { size: 19, fill: p.muted, font }));
    parts.push(text(50, 214, fit(`@${o.login}`, 250, 16, true), { size: 16, fill: p.accent, font: "mono" }));

    // Middle: 30-day area graph.
    const gx = 320, gy = 40, gw = 520, gh = 150;
    const vals = s.days30.length ? s.days30 : [0];
    const max = Math.max(1, s.peak30);
    const pts = vals.map((v, i) => [gx + (vals.length === 1 ? 0 : (i / (vals.length - 1)) * gw), gy + gh - (v / max) * gh]);
    const line = pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
    parts.push(`<rect x="${gx}" y="${gy + gh}" width="${gw}" height="1" fill="${p.line}"/>`);
    parts.push(`<polygon points="${gx},${gy + gh} ${line} ${gx + gw},${gy + gh}" fill="${p.accent}" fill-opacity="0.16"/>`);
    parts.push(`<polyline points="${line}" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`);
    parts.push(text(gx, gy + gh + 30, "30 days ago", { size: 14, fill: p.muted, font }));
    parts.push(text(gx + gw, gy + gh + 30, "today", { size: 14, fill: p.muted, font, anchor: "end" }));
    parts.push(text(gx + gw, gy - 12, `peak ${s.peak30} a day`, { size: 14, fill: p.muted, font, anchor: "end" }));

    // Right: streaks and year total.
    const rows: [string, number][] = [["Current streak", s.current], ["Longest streak", s.longest], ["Past year", s.total]];
    rows.forEach(([label, v], i) => {
      const y = 70 + i * 58;
      parts.push(text(900, y, label, { size: 16, fill: p.muted, font }));
      parts.push(text(1150, y, `${v}${i < 2 ? (v === 1 ? " day" : " days") : ""}`, { size: 22, weight: 700, fill: p.text, anchor: "end", extra: 'style="font-variant-numeric:tabular-nums"' }));
      if (i < 2) parts.push(`<rect x="900" y="${y + 18}" width="250" height="1" fill="${p.line}"/>`);
    });
    if (!days.length) parts.push(text(gx + gw / 2, gy + gh / 2, "No contribution data yet", { size: 18, fill: p.muted, anchor: "middle", font }));
    return svgDoc({ width: W, height: H, label: `@${o.login}: ${s.last30} contributions in the last 30 days, current streak ${s.current} days, ${s.total} in the past year`, body: parts.join("") });
  },
});
