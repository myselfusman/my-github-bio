import { z } from "zod";
import { MOTION, esc, n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";
import { hash } from "../shared";

const W = 1200;
const H = 352;
const GROUND = 280;
const PAD = 18;

export const schema = z.object({
  login: z.string().trim().regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i).default("octocat"),
});

type Opts = z.output<typeof schema>;

/**
 * Infra city: each week of your year is a server tower. Its height follows that
 * week's contributions and its seven status LEDs light up for the days you
 * committed. Busy weeks get blinking antennas; a data packet runs along the
 * network cable at street level.
 */
export default defineWidget({
  id: "city",
  name: "Infra city",
  description: "Your year as a skyline of server towers that light up with your commits. Live.",
  category: "stats",
  kind: "dynamic",
  schema,
  icons: () => [],
  alt: (o: Opts) => `Infra city of ${o.login}: a skyline built from a year of contributions`,
  render(o, { p, mode, days = [], animate }) {
    const night = mode === "dark";
    const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
    const weeks: { total: number; days: number[]; first: string; last: string }[] = [];
    days.forEach((d, i) => {
      const w = Math.floor((i + offset) / 7);
      const wk = (weeks[w] ??= { total: 0, days: Array(7).fill(-1), first: d.date, last: d.date });
      wk.total += d.count;
      wk.days[(i + offset) % 7] = d.level;
      wk.last = d.date;
    });
    const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = (s: string) => ({ y: +s.slice(0, 4), m: +s.slice(5, 7) - 1, d: +s.slice(8, 10) });
    // Tooltip text, shown when the SVG is opened on its own (GitHub images have no hover).
    const label = (wk: (typeof weeks)[number]) => {
      const a = day(wk.first), b = day(wk.last);
      const nth = Math.floor((a.d - 1) / 7) + 1;
      const range = a.m === b.m ? `${a.d}–${b.d} ${MON[a.m]}` : `${a.d} ${MON[a.m]} – ${b.d} ${MON[b.m]}`;
      return `${MON[a.m]} ${a.y}, week ${nth} (${range}): ${wk.total} contribution${wk.total === 1 ? "" : "s"}`;
    };
    const total = days.reduce((s, d) => s + d.count, 0);
    const busiest = Math.max(1, ...weeks.map((w) => w?.total ?? 0));
    const top = [...weeks.keys()].sort((a, b) => (weeks[b]?.total ?? 0) - (weeks[a]?.total ?? 0)).slice(0, 5);

    const sky = night ? ["#070b17", "#111a33"] : ["#bfe0ff", "#eaf5ff"];
    const tower = night ? "#1a2236" : "#cbd5e1";
    const towerEdge = night ? "#2c3a57" : "#94a3b8";
    const ledOff = night ? "#24304a" : "#e2e8f0";
    const ink = night ? "#e2e8f0" : "#0f172a";
    const muted = night ? "#94a3b8" : "#475569";

    const parts: string[] = [
      `<defs><linearGradient id="ct-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`,
      `<rect width="${W}" height="${H}" rx="16" fill="url(#ct-sky)"/>`,
    ];
    if (night)
      for (let i = 0; i < 46; i++) {
        const h = hash(`star${i}`);
        parts.push(`<circle cx="${(h % (W - 40)) + 20}" cy="${((h >>> 9) % 120) + 10}" r="${h % 4 === 0 ? 1.2 : 0.7}" fill="#e2e8f0" opacity=".8"/>`);
      }
    else parts.push(`<circle cx="${W - 90}" cy="58" r="22" fill="#fde047"/><circle cx="${W - 90}" cy="58" r="32" fill="#fde047" opacity=".22"/>`);

    parts.push(text(PAD + 6, 34, `@${o.login}'s infra city`, { size: 16, weight: 700, fill: ink, font: "mono" }));
    parts.push(text(PAD + 6, 56, `${total} contributions · ${weeks.length} towers`, { size: 13, fill: muted, font: "mono" }));

    const slot = (W - PAD * 2) / Math.max(1, weeks.length);
    const bw = Math.max(6, slot - 4);
    weeks.forEach((wk, i) => {
      if (!wk) return;
      const hgt = 26 + Math.round((wk.total / busiest) * 170);
      const x = PAD + i * slot + (slot - bw) / 2;
      const y = GROUND - hgt;
      parts.push(`<g><title>${esc(label(wk))}</title>`);
      parts.push(`<rect x="${n(x)}" y="${y}" width="${n(bw)}" height="${hgt}" rx="2" fill="${tower}" stroke="${towerEdge}"/>`);
      // Seven status LEDs, one per weekday, top to bottom.
      wk.days.forEach((lvl, d) => {
        const ly = y + 8 + d * 6;
        if (ly > GROUND - 6) return;
        const on = lvl > 0;
        const h = hash(`${i}-${d}`);
        const cls = on && animate && h % 3 === 0 ? ` class="fl" style="animation-delay:-${(h % 40) / 10}s"` : "";
        parts.push(`<rect x="${n(x + 2)}" y="${ly}" width="${n(bw - 4)}" height="3" rx="1" fill="${on ? p.accent : ledOff}" fill-opacity="${on ? [0, 0.45, 0.65, 0.85, 1][lvl] : 1}"${cls}/>`);
      });
      if (top.includes(i)) {
        const ax = x + bw / 2;
        parts.push(`<path d="M${n(ax)} ${y}V${y - 14}" stroke="${towerEdge}" stroke-width="1.5"/>`);
        parts.push(`<circle cx="${n(ax)}" cy="${y - 15}" r="2.6" fill="#ef4444"${animate ? ` class="bk" style="animation-delay:-${top.indexOf(i) * 0.4}s"` : ""}/>`);
      }
      parts.push(`</g>`);
    });

    // Street, with every other month shaded and its name, so you can see where months begin and end.
    parts.push(`<rect x="0" y="${GROUND}" width="${W}" height="${H - GROUND}" fill="${night ? "#0b1222" : "#94a3b8"}" opacity=".9"/>`);
    const months: { m: number; y: number; from: number; to: number }[] = [];
    weeks.forEach((wk, i) => {
      if (!wk) return;
      const { m, y } = day(wk.first);
      const last = months[months.length - 1];
      if (last && last.m === m && last.y === y) last.to = i;
      else months.push({ m, y, from: i, to: i });
    });
    months.forEach((mo, k) => {
      const x0 = PAD + mo.from * slot, x1 = PAD + (mo.to + 1) * slot;
      if (k % 2) parts.push(`<rect x="${n(x0)}" y="${GROUND}" width="${n(x1 - x0)}" height="34" fill="${night ? "#ffffff" : "#0f172a"}" opacity=".06"/>`);
      if (k) parts.push(`<rect x="${n(x0 - 0.5)}" y="${GROUND}" width="1" height="34" fill="${muted}" opacity=".5"/>`);
      if (x1 - x0 >= 26) parts.push(text((x0 + x1) / 2, GROUND + 28, mo.m === 0 || k === 0 ? `${MON[mo.m]} ${String(mo.y).slice(2)}` : MON[mo.m], { size: 11, fill: muted, font: "mono", anchor: "middle" }));
    });
    parts.push(`<path d="M${PAD} ${GROUND + 10}H${W - PAD}" stroke="${p.accent}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 6"/>`);
    if (animate && days.length) {
      parts.push(`<g><rect x="-7" y="-3" width="14" height="6" rx="3" fill="${p.accent}"/><rect x="-16" y="-2" width="7" height="4" rx="2" fill="${p.accent}" opacity=".4"/><animateMotion dur="7s" repeatCount="indefinite" path="M${PAD} ${GROUND + 10}H${W - PAD}"/></g>`);
      parts.push(`<g><rect x="-7" y="-3" width="14" height="6" rx="3" fill="${p.accent2}"/><animateMotion dur="11s" begin="-4s" repeatCount="indefinite" path="M${W - PAD} ${GROUND + 10}H${PAD}"/></g>`);
    }
    parts.push(text(W - PAD - 6, H - 12, "one tower per week · lights are the days you shipped", { size: 12, fill: muted, font: "mono", anchor: "end" }));
    if (!days.length) parts.push(text(W / 2, 180, "No contribution data yet", { size: 16, fill: ink, anchor: "middle" }));

    const style = animate
      ? `.fl{animation:fl 4s steps(1) infinite}@keyframes fl{0%,70%{opacity:1}72%{opacity:.25}76%{opacity:1}}.bk{animation:bk 1.6s steps(1) infinite}@keyframes bk{50%{opacity:.15}}${MOTION.reduce}`
      : undefined;
    return svgDoc({ width: W, height: H, label: `@${o.login}: ${total} contributions in the past year as a city of ${weeks.length} server towers`, body: parts.join(""), style });
  },
});
