import { z } from "zod";
import world from "@/generated/world.json";
import { MOTION, fit, n, svgDoc, text, textWidth } from "@/lib/svg";
import { defineWidget } from "../types";
import { look, str } from "../shared";

const MAP = world as unknown as { w: number; h: number; step: number; dots: [number, number][]; countries: Record<string, [string, number, number]> };
const SHORT: Record<string, string> = { US: "USA", GB: "UK", AE: "UAE", RU: "Russia", KR: "South Korea", CD: "DR Congo", CZ: "Czechia" };
/** Display name for an ISO country code, with short forms like "USA" and "UK". */
export const countryName = (code: string) => SHORT[code] ?? MAP.countries[code]?.[0] ?? code;
/** Every country on the map, sorted by name for the builder's list. */
export const COUNTRY_CODES = Object.keys(MAP.countries).sort((a, b) => countryName(a).localeCompare(countryName(b)));

const code = z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/).refine((c) => c in MAP.countries, "Unknown country");
const W = 1200;
const OX = 20, OY = 64;
const BASE_H = OY + MAP.h + 24;
const LINE = 24;

export const schema = z.object({
  look,
  title: str(48, "Countries I have worked with"),
  home: code.default("US"),
  /** Name every country on the map; home is always named. */
  labels: z.boolean().default(true),
  countries: z.array(code).max(250).default(["GB", "DE", "IN"]),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => `${o.title}: ${o.countries.map(countryName).join(", ")}. Home: ${countryName(o.home)}.`;

export default defineWidget({
  id: "worldmap",
  name: "World map",
  description: "Dotted world map with arcs from your home to every country you have worked with.",
  category: "story",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p, animate }) {
    const at = (c: string) => [OX + MAP.countries[c][1], OY + MAP.countries[c][2]] as const;
    const targets = [...new Set(o.countries)].filter((c) => c !== o.home);
    const [hx, hy] = at(o.home);
    const mono = o.look === "terminal";
    const font = mono ? "mono" : "sans";

    // Names wrap onto as many lines as they need, so the image grows instead of cutting them off.
    const lines: string[] = [];
    let cur = `Home: ${countryName(o.home)}  ·`;
    for (const name of targets.map(countryName).sort((a, b) => a.localeCompare(b))) {
      const next = `${cur} ${name},`;
      if (textWidth(next, 15, mono) > W - 72) {
        lines.push(cur);
        cur = `${name},`;
      } else cur = next;
    }
    lines.push(cur.replace(/[,·]$/, ""));
    const H = BASE_H + lines.length * LINE + 12;

    // The more countries, the lighter each arc, so a full map stays readable.
    const many = targets.length;
    const arcW = many > 60 ? 1 : many > 25 ? 1.4 : 2;
    const arcO = many > 60 ? 0.35 : many > 25 ? 0.5 : 0.75;
    const dotR = many > 60 ? 3 : many > 25 ? 4 : 5;

    const parts: string[] = [];
    if (o.look !== "clean") parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${p.panel}" stroke="${p.line}"/>`);
    if (o.look === "bold") parts.push(`<rect width="12" height="${H}" rx="6" fill="${p.accent}"/>`);
    parts.push(text(36, 42, fit(o.title, 760, 22), { size: 22, weight: 700, fill: p.text, font }));
    parts.push(text(W - 36, 42, `${many} ${many === 1 ? "country" : "countries"}`, { size: 18, fill: p.accent, font, anchor: "end", weight: 700 }));

    // Land as one path of zero-length round-capped segments: far smaller than circles.
    const d = MAP.dots.map(([x, y]) => `M${x + OX} ${y + OY}h0`).join("");
    parts.push(`<path d="${d}" stroke="${p.muted}" stroke-opacity="0.28" stroke-width="4.6" stroke-linecap="round"/>`);

    targets.forEach((c, i) => {
      const [x, y] = at(c);
      const dist = Math.hypot(x - hx, y - hy);
      const cx = (x + hx) / 2, cy = Math.min(y, hy) - Math.max(30, dist * 0.32);
      const delay = n((i * (6 / Math.max(6, many))) % 6);
      parts.push(
        `<path d="M${n(hx)} ${n(hy)}Q${n(cx)} ${n(cy)} ${n(x)} ${n(y)}" fill="none" stroke="${p.accent}" stroke-opacity="${arcO}" stroke-width="${arcW}" pathLength="1"` +
          (animate ? ` stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" values="1;0;0" keyTimes="0;0.3;1" dur="8s" begin="${delay}s" repeatCount="indefinite"/></path>` : `/>`),
      );
    });
    // Country dots after all arcs, so no arc is drawn over a dot.
    for (const c of targets) {
      const [x, y] = at(c);
      parts.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${dotR}" fill="${p.accent2}" stroke="${p.panel}" stroke-width="${dotR > 3 ? 2 : 1}"/>`);
    }
    // Names next to the dots. Home always; the rest when asked for, skipping any
    // label that would overlap one already placed (crowded areas like Europe).
    const placed: [number, number, number, number][] = [];
    const fits = (b: [number, number, number, number]) =>
      b[0] >= 8 && b[2] <= W - 8 && !placed.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    const name = (cx: number, cy: number, label: string, size: number, colour: string, weight: number, force = false) => {
      const w = textWidth(label, size, true);
      // Try right, left, below, then above the dot.
      const spots = [
        { x: cx + 10, y: cy + size / 2 - 1, anchor: "start" as const },
        { x: cx - 10, y: cy + size / 2 - 1, anchor: "end" as const },
        { x: cx, y: cy + size + 9, anchor: "middle" as const },
        { x: cx, y: cy - 9, anchor: "middle" as const },
      ];
      for (const s of spots) {
        const left = s.anchor === "start" ? s.x : s.anchor === "end" ? s.x - w : s.x - w / 2;
        const box: [number, number, number, number] = [left, s.y - size, left + w, s.y + 3];
        if (force || fits(box)) {
          placed.push(box);
          parts.push(text(s.x, s.y, label, { size, fill: colour, font: "mono", weight, anchor: s.anchor, extra: 'letter-spacing="1"' }));
          return;
        }
      }
    };
    placed.push([hx - 9, hy - 9, hx + 9, hy + 9]);
    name(hx, hy, `${countryName(o.home).toUpperCase()} · HOME`, 13, p.ok, 700, true);
    if (o.labels) for (const c of targets) {
      const [x, y] = at(c);
      name(x, y, countryName(c).toUpperCase(), many > 40 ? 10 : 12, p.text, 600);
    }
    if (animate) parts.push(`<circle cx="${n(hx)}" cy="${n(hy)}" r="8" fill="${p.ok}" class="pulse" opacity="0.35"/>`);
    parts.push(`<circle cx="${n(hx)}" cy="${n(hy)}" r="7" fill="${p.ok}" stroke="${p.panel}" stroke-width="2.5"/>`);

    lines.forEach((l, i) => parts.push(text(36, BASE_H + 8 + i * LINE, l, { size: 15, fill: p.muted, font })));
    parts.push(`<circle cx="${W - 210}" cy="${BASE_H - 18}" r="5" fill="${p.ok}"/>` + text(W - 198, BASE_H - 13, "home", { size: 13, fill: p.muted, font }));
    parts.push(`<circle cx="${W - 130}" cy="${BASE_H - 18}" r="5" fill="${p.accent2}"/>` + text(W - 118, BASE_H - 13, "worked with", { size: 13, fill: p.muted, font }));
    return svgDoc({ width: W, height: H, label: alt(o), body: parts.join(""), style: animate ? MOTION.pulse + MOTION.reduce : undefined });
  },
});
