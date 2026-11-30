import { z } from "zod";
import { n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";

const CELL = 12;
const STEP = 15;
const PAD = 20;
const TOP = 38;
const SPEED = 75; // px per second along the grid: about five cells a second
const BODY = 7; // segments, head included
/** Animation timing needs more precision than layout: 0.01 of a 2-minute loop is over a second. */
const kt = (v: number) => +v.toFixed(5);

export const schema = z.object({
  login: z.string().trim().regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i).default("octocat"),
});

type Opts = z.output<typeof schema>;

/**
 * Original snake: it eats your contribution days from the quietest to the
 * busiest, moving along the grid like a snake on a board. Pure SVG + SMIL, so it
 * plays inside a README <img>. Motion runs at a constant speed, so each day
 * disappears exactly when the head reaches it.
 */
export default defineWidget({
  id: "snake",
  name: "Contribution snake",
  description: "A snake that eats your contribution graph, quietest days first. Live.",
  category: "stats",
  kind: "dynamic",
  schema,
  icons: () => [],
  alt: (o: Opts) => `Contribution graph of ${o.login}, eaten by a snake`,
  render(o, { p, days = [], animate }) {
    const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
    const weeks = Math.max(1, Math.ceil((days.length + offset) / 7));
    const W = PAD * 2 + weeks * STEP;
    const H = TOP + 7 * STEP + PAD;
    const cell = (i: number) => {
      const k = i + offset;
      return { x: PAD + Math.floor(k / 7) * STEP, y: TOP + (k % 7) * STEP };
    };
    const shade = [0, 0.38, 0.58, 0.78, 1];
    const total = days.reduce((s, d) => s + d.count, 0);

    // Quietest days first, busiest last; ties go oldest first.
    const order = days
      .map((d, i) => ({ d, i }))
      .filter((x) => x.d.count > 0)
      .sort((a, b) => a.d.count - b.d.count || a.d.date.localeCompare(b.d.date));

    // Grid path through every target: across first, then up or down.
    const centre = (i: number) => ({ x: cell(i).x + CELL / 2, y: cell(i).y + CELL / 2 });
    const pts = [{ x: PAD - STEP + CELL / 2, y: TOP + CELL / 2 }];
    const at: number[] = []; // path length when each target is reached
    let len = 0;
    for (const t of order) {
      const a = pts[pts.length - 1];
      const b = centre(t.i);
      if (a.x !== b.x) pts.push({ x: b.x, y: a.y });
      if (a.y !== b.y) pts.push(b);
      len += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
      at.push(len);
    }
    const run = Math.max(20, len / SPEED);
    const loop = run + 3; // a short rest before it starts again
    const when = new Map(order.map((t, k) => [t.i, (at[k] / Math.max(1, len)) * (run / loop)]));

    const parts: string[] = [];
    parts.push(text(PAD, 24, `${total} contributions in the past year`, { size: 14, fill: p.muted, font: "mono" }));
    days.forEach((d, i) => {
      const { x, y } = cell(i);
      const t = animate ? when.get(i) : undefined;
      const fill = d.level ? p.accent : p.line;
      const op = d.level ? shade[d.level] : 1;
      const eat =
        t === undefined
          ? ""
          : `<animate attributeName="fill" dur="${n(loop)}s" repeatCount="indefinite" calcMode="discrete" values="${fill};${p.line};${fill}" keyTimes="0;${kt(t)};0.995"/>` +
            `<animate attributeName="fill-opacity" dur="${n(loop)}s" repeatCount="indefinite" calcMode="discrete" values="${op};1;${op}" keyTimes="0;${kt(t)};0.995"/>`;
      parts.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2.5" fill="${fill}" fill-opacity="${op}">${eat}</rect>`);
    });

    if (animate && order.length) {
      const path = `M${pts.map((q) => `${n(q.x)} ${n(q.y)}`).join("L")}`;
      // Each segment waits `lag` seconds at the start, then follows the same path at
      // the same speed, so the body trails the head by a fixed distance.
      const motion = (lag: number) => {
        const [pts, times] = lag
          ? ["0;0;1;1", `0;${kt(lag / loop)};${kt((run + lag) / loop)};1`]
          : ["0;1;1", `0;${kt(run / loop)};1`];
        return `<animateMotion dur="${n(loop)}s" repeatCount="indefinite" calcMode="linear" keyPoints="${pts}" keyTimes="${times}" rotate="auto" path="${path}"/>`;
      };
      // Tail first so the head is drawn on top.
      for (let s = BODY - 1; s >= 1; s--) {
        const size = CELL - (s * 4) / BODY;
        parts.push(`<rect x="${n(-size / 2)}" y="${n(-size / 2)}" width="${n(size)}" height="${n(size)}" rx="3.5" fill="${p.accent2}" fill-opacity="${n(1 - s * 0.1)}">${motion((s * STEP) / SPEED)}</rect>`);
      }
      parts.push(
        `<g><rect x="-7" y="-7" width="14" height="14" rx="4.5" fill="${p.accent2}"/>` +
          `<circle cx="3" cy="-3" r="1.7" fill="${p.bg}"/><circle cx="3" cy="3" r="1.7" fill="${p.bg}"/>${motion(0)}</g>`,
      );
    }
    if (!days.length) parts.push(text(PAD, TOP + 50, "No contribution data yet", { size: 16, fill: p.muted }));
    return svgDoc({ width: W, height: H, label: `@${o.login}: ${total} contributions in the past year, eaten by a snake from the quietest day to the busiest`, body: parts.join("") });
  },
});
