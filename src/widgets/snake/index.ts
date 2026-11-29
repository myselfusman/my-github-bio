import { z } from "zod";
import { n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";

const CELL = 12;
const STEP = 15;
const PAD = 20;
const TOP = 38;

export const schema = z.object({
  login: z.string().trim().regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i).default("octocat"),
});

type Opts = z.output<typeof schema>;

/**
 * Original snake: it travels the contribution grid in date order and eats every
 * day that has contributions. Pure SVG + SMIL, so it plays inside a README <img>.
 */
export default defineWidget({
  id: "snake",
  name: "Contribution snake",
  description: "A snake that eats your contribution graph. Live.",
  category: "stats",
  kind: "dynamic",
  schema,
  icons: () => [],
  alt: (o: Opts) => `Contribution graph of ${o.login}, eaten by a snake`,
  render(o, { p, days = [], animate }) {
    const weeks = Math.max(1, Math.ceil((days.length + (days.length ? new Date(days[0].date).getUTCDay() : 0)) / 7));
    const W = PAD * 2 + weeks * STEP;
    const H = TOP + 7 * STEP + PAD;
    const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
    const pos = (i: number) => {
      const k = i + offset;
      return { x: PAD + Math.floor(k / 7) * STEP, y: TOP + (k % 7) * STEP };
    };
    const shade = [0.12, 0.38, 0.58, 0.78, 1];
    const empty = p.line;
    const colour = (lvl: number) => (lvl ? p.accent : empty);

    const eaten = days.map((d, i) => ({ d, i })).filter((x) => x.d.count > 0);
    const total = days.reduce((s, d) => s + d.count, 0);
    const run = Math.min(40, Math.max(6, eaten.length * 0.15));
    const loop = run + 2; // a pause before it starts again
    const parts: string[] = [];
    parts.push(text(PAD, 24, `${total} contributions in the past year`, { size: 14, fill: p.muted, font: "mono" }));

    const when = new Map(eaten.map((x, k) => [x.i, (k + 1) / (eaten.length + 1) * (run / loop)]));
    days.forEach((d, i) => {
      const { x, y } = pos(i);
      const op = d.level ? shade[d.level] : 1;
      const t = animate ? when.get(i) : undefined;
      const anim = t === undefined ? "" : `<animate attributeName="fill-opacity" dur="${n(loop)}s" repeatCount="indefinite" calcMode="discrete" values="${op};0.12;${op}" keyTimes="0;${n(t)};0.995"/>`;
      parts.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2.5" fill="${colour(d.level)}" fill-opacity="${d.level ? op : 1}">${anim}</rect>`);
    });

    if (animate && eaten.length) {
      // Head path visits each eaten cell at the moment it disappears.
      const pts = [{ x: PAD - STEP, y: TOP }, ...eaten.map((e) => pos(e.i))].map((q) => ({ x: q.x + CELL / 2, y: q.y + CELL / 2 }));
      const len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      const L = len[len.length - 1] || 1;
      const keyPoints = [...len.map((l) => n(l / L)), 1].join(";");
      const keyTimes = [0, ...eaten.map((_, k) => n((k + 1) / (eaten.length + 1) * (run / loop))), 1].join(";");
      const path = `M${pts.map((q) => `${n(q.x)},${n(q.y)}`).join(" L")}`;
      const seg = (lag: number, r: number, op: number) =>
        `<circle r="${r}" fill="${p.accent2}" fill-opacity="${op}"><animateMotion dur="${n(loop)}s" begin="${n(-(loop - lag))}s" repeatCount="indefinite" calcMode="linear" keyPoints="${keyPoints}" keyTimes="${keyTimes}" path="${path}"/></circle>`;
      parts.push(seg(0.45, 4, 0.5), seg(0.3, 5, 0.7), seg(0.15, 6, 0.85), seg(0, 7, 1));
    }
    if (!days.length) parts.push(text(PAD, TOP + 50, "No contribution data yet", { size: 16, fill: p.muted }));
    return svgDoc({ width: W, height: H, label: `@${o.login}: ${total} contributions in the past year`, body: parts.join("") });
  },
});
