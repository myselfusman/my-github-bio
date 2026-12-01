import { z } from "zod";
import { n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";

const CELL = 12;
const STEP = 15;
const PAD = 20;
const TOP = 38;
const BAR = 26; // progress bar area under the grid
const SPEED = 150; // px per second along the grid: ten cells a second, like the popular Platane snake
const BODY = 7; // segments, head included
/** Animation timing needs more precision than layout: 0.01 of a 2-minute loop is over a second. */
const kt = (v: number) => +v.toFixed(5);

/** GitHub's own contribution greens, empty cell first. */
const GREEN = {
  dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
  light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
};

export const schema = z.object({
  /** "green" uses GitHub's own colours; "theme" uses the chosen theme's accent. */
  colors: z.enum(["green", "theme"]).default("green"),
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
  render(o, { p, mode, days = [], animate }) {
    const green = o.colors === "green" ? GREEN[mode] : null;
    const empty = green ? green[0] : p.line;
    const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
    const weeks = Math.max(1, Math.ceil((days.length + offset) / 7));
    const W = PAD * 2 + weeks * STEP;
    const H = TOP + 7 * STEP + PAD + BAR;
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
      // An empty plot underneath; a coloured day on top that pops when eaten.
      parts.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2.5" fill="${empty}"/>`);
      if (!d.level) return;
      const t = animate ? when.get(i) : undefined;
      const c = CELL / 2;
      const pop =
        t === undefined
          ? ""
          : `<animateTransform attributeName="transform" type="scale" dur="${n(loop)}s" repeatCount="indefinite" calcMode="linear" ` +
            `values="1;1;1.35;0;0;1" keyTimes="0;${kt(Math.max(0, t - 0.003))};${kt(t)};${kt(Math.min(0.99, t + 0.004))};0.995;1"/>`;
      parts.push(`<g transform="translate(${x + c} ${y + c})"><rect x="${-c}" y="${-c}" width="${CELL}" height="${CELL}" rx="2.5" fill="${green ? green[d.level] : p.accent}" fill-opacity="${green ? 1 : shade[d.level]}">${pop}</rect></g>`);
    });

    // Progress bar: how much of the year has been eaten, quietest days first.
    const barY = TOP + 7 * STEP + 12;
    const barW = W - PAD * 2;
    parts.push(`<rect x="${PAD}" y="${barY}" width="${barW}" height="4" rx="2" fill="${p.line}"/>`);
    parts.push(text(PAD, barY + 20, "quietest days", { size: 11, fill: p.muted, font: "mono" }));
    parts.push(text(W - PAD, barY + 20, "busiest days", { size: 11, fill: p.muted, font: "mono", anchor: "end" }));
    if (animate && order.length)
      parts.push(`<rect x="${PAD}" y="${barY}" width="0" height="4" rx="2" fill="${p.accent2}"><animate attributeName="width" dur="${n(loop)}s" repeatCount="indefinite" values="0;${barW};${barW};0" keyTimes="0;${kt(run / loop)};0.995;1"/></rect>`);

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
      // Tail first so the head is drawn on top. The body shades from the head
      // colour to the accent, and gets a little smaller toward the tail.
      parts.push(`<defs><linearGradient id="sn-body"><stop offset="0" stop-color="${p.accent2}"/><stop offset="1" stop-color="${p.accent}"/></linearGradient></defs>`);
      for (let s = BODY - 1; s >= 1; s--) {
        const size = CELL - (s * 4) / BODY;
        const mix = s / (BODY - 1);
        parts.push(`<rect x="${n(-size / 2)}" y="${n(-size / 2)}" width="${n(size)}" height="${n(size)}" rx="3.5" fill="${mix > 0.5 ? p.accent : p.accent2}" fill-opacity="${n(1 - s * 0.09)}">${motion((s * STEP) / SPEED)}</rect>`);
      }
      parts.push(
        `<g><path d="M7 0h5M12 0l2 -2M12 0l2 2" stroke="#f43f5e" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0">` +
          `<animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.6;0.75;1" dur="1.4s" repeatCount="indefinite"/></path>` +
          `<rect x="-7.5" y="-7.5" width="15" height="15" rx="5" fill="url(#sn-body)"/>` +
          `<circle cx="3" cy="-3.2" r="1.9" fill="${p.bg}"/><circle cx="3" cy="3.2" r="1.9" fill="${p.bg}"/>` +
          `<circle cx="3.6" cy="-3.2" r=".8" fill="${p.text}"/><circle cx="3.6" cy="3.2" r=".8" fill="${p.text}"/>${motion(0)}</g>`,
      );
    }
    if (!days.length) parts.push(text(PAD, TOP + 50, "No contribution data yet", { size: 16, fill: p.muted }));
    return svgDoc({ width: W, height: H, label: `@${o.login}: ${total} contributions in the past year, eaten by a snake from the quietest day to the busiest`, body: parts.join("") });
  },
});
