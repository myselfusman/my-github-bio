import { z } from "zod";
import { FONT, MOTION, esc, fit, n, svgDoc, text, textWidth, wrap } from "@/lib/svg";
import { defineWidget } from "../types";
import { look, str } from "../shared";

const W = 1200;
const TOP = 76;
const ROW = 96;

export const schema = z.object({
  look,
  title: str(48, "Experience"),
  items: z
    .array(z.object({ role: str(48), org: str(48), from: str(14), to: str(14), note: str(120) }))
    .max(10)
    .default([
      { role: "DevOps Engineer", org: "Your Company", from: "2024", to: "Present", note: "CI/CD pipelines, Docker deployments and server hardening." },
      { role: "Web Developer", org: "Freelance", from: "2021", to: "2024", note: "WordPress and WooCommerce sites for clients in many countries." },
    ]),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => `${o.title}: ${o.items.map((i) => `${i.role} at ${i.org}, ${i.from} to ${i.to}`).join("; ")}`;

export default defineWidget({
  id: "timeline",
  name: "Experience timeline",
  description: "Your jobs on a timeline: role, company, dates and one line about it.",
  category: "story",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p, animate }) {
    const H = TOP + Math.max(1, o.items.length) * ROW + 10;
    const font = o.look === "terminal" ? "mono" : "sans";
    const lineX = 230;
    const parts: string[] = [];
    if (o.look !== "clean") parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${p.bg}" stroke="${p.line}"/>`);
    if (o.look === "bold") parts.push(`<rect width="12" height="${H}" rx="6" fill="${p.accent}"/>`);
    parts.push(text(32, 46, fit(o.title, W - 64, 24, font === "mono", 800), { size: 24, weight: 800, fill: p.text, font }));
    if (o.items.length) parts.push(`<rect x="${lineX - 1}" y="${TOP + 10}" width="2" height="${n((o.items.length - 1) * ROW + 4)}" fill="${p.line}"/>`);

    o.items.forEach((it, i) => {
      const y = TOP + i * ROW;
      const current = /present|now|current/i.test(it.to);
      const dates = fit([it.from, it.to].filter(Boolean).join(" – "), lineX - 28 - 24, 15, true);
      parts.push(text(lineX - 28, y + 20, dates, { size: 15, weight: 600, fill: current ? p.ok : p.muted, font: "mono", anchor: "end" }));
      parts.push(`<circle cx="${lineX}" cy="${y + 14}" r="${current ? 9 : 7}" fill="${current ? p.ok : p.accent}" stroke="${p.bg}" stroke-width="3"${current && animate ? ' class="pulse"' : ""}/>`);
      const room = W - lineX - 30 - 40;
      const role = fit(it.role, it.org ? room * 0.6 : room, 20, font === "mono", 700);
      const org = it.org ? fit(it.org, room - textWidth(role, 20, font === "mono", 700) - textWidth("  ·  ", 20, font === "mono", 600), 20, font === "mono", 600) : "";
      parts.push(
        `<text x="${lineX + 30}" y="${y + 21}" font-family="${FONT[font]}" font-size="20" font-weight="700" fill="${p.text}">${esc(role)}` +
          (org ? `<tspan fill="${p.accent}" font-weight="600">  ·  ${esc(org)}</tspan>` : "") +
          `</text>`,
      );
      wrap(it.note, W - lineX - 70, 16, 2).forEach((l, j) => parts.push(text(lineX + 30, y + 48 + j * 21, l, { size: 16, fill: p.muted })));
    });
    return svgDoc({ width: W, height: H, label: alt(o), body: parts.join(""), style: animate ? MOTION.pulse + MOTION.reduce : undefined });
  },
});

