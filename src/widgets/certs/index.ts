import { z } from "zod";
import { fit, n, svgDoc, text, wrap } from "@/lib/svg";
import { defineWidget } from "../types";
import { icon, look, str, tile } from "../shared";

const W = 1200;
const COLS = 3;
const GAP = 18;
const CARD_H = 104;
const TOP = 70;

export const schema = z.object({
  look,
  title: str(48, "Certifications"),
  items: z
    .array(z.object({ name: str(60), issuer: str(40), year: str(12), icon: icon.optional() }))
    .max(15)
    .default([
      { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", year: "2025", icon: "aws" },
      { name: "Python Programming", issuer: "Coursera", year: "2024", icon: "python" },
      { name: "Docker Fundamentals", issuer: "LinkedIn Learning", year: "2024", icon: "docker" },
    ]),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => `${o.title}: ${o.items.map((i) => `${i.name} (${i.issuer}${i.year ? `, ${i.year}` : ""})`).join("; ")}`;

export default defineWidget({
  id: "certs",
  name: "Certifications",
  description: "Your certificates as tickets: name, issuer, year and the subject's icon.",
  category: "story",
  kind: "static",
  schema,
  icons: (o) => o.items.flatMap((i) => (i.icon ? [i.icon] : [])),
  alt,
  render(o, { p, icons }) {
    const rows = Math.max(1, Math.ceil(o.items.length / COLS));
    const H = TOP + rows * (CARD_H + GAP) + 6;
    const cw = (W - 64 - GAP * (COLS - 1)) / COLS;
    const font = o.look === "terminal" ? "mono" : "sans";
    const parts: string[] = [];
    if (o.look !== "clean") parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${p.bg}" stroke="${p.line}"/>`);
    if (o.look === "bold") parts.push(`<rect width="12" height="${H}" rx="6" fill="${p.accent}"/>`);
    parts.push(text(32, 44, fit(o.title, W - 120, 24, font === "mono", 800), { size: 24, weight: 800, fill: p.text, font }));
    parts.push(text(W - 32, 44, `${o.items.length}`, { size: 18, weight: 700, fill: p.accent, font, anchor: "end" }));

    o.items.forEach((it, i) => {
      const x = 32 + (i % COLS) * (cw + GAP);
      const y = TOP + Math.floor(i / COLS) * (CARD_H + GAP);
      // A ticket: icon stub on the left, a dashed tear line, details on the right.
      parts.push(`<rect x="${n(x)}" y="${y}" width="${n(cw)}" height="${CARD_H}" rx="12" fill="${p.panel}" stroke="${p.line}"/>`);
      parts.push(`<line x1="${n(x + 84)}" y1="${y + 10}" x2="${n(x + 84)}" y2="${y + CARD_H - 10}" stroke="${p.line}" stroke-width="2" stroke-dasharray="4 5"/>`);
      parts.push(`<circle cx="${n(x + 84)}" cy="${y}" r="7" fill="${p.bg}" stroke="${p.line}"/><circle cx="${n(x + 84)}" cy="${y + CARD_H}" r="7" fill="${p.bg}" stroke="${p.line}"/>`);
      if (it.icon) parts.push(tile(icons, it.icon, x + 20, y + 18, 44, p, it.name));
      else {
        // Not every platform has a logo: show the issuer's initials instead.
        const initials = (it.issuer || it.name).split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0, 2).map((w) => [...w][0]!.toUpperCase()).join("") || "✓";
        parts.push(`<rect x="${x + 20}" y="${y + 18}" width="44" height="44" rx="10" fill="${p.accent}" fill-opacity="0.18" stroke="${p.accent}" stroke-opacity="0.5"/>`);
        parts.push(text(x + 42, y + 47, initials, { size: initials.length > 1 ? 16 : 20, weight: 800, fill: p.accent, anchor: "middle" }));
      }
      parts.push(text(x + 42, y + CARD_H - 16, fit(it.year || "CERT", 70, 12, true), { size: 12, weight: 700, fill: p.muted, font: "mono", anchor: "middle" }));
      const lines = wrap(it.name, cw - 112, 17, 2, false, 700);
      lines.forEach((l, j) => parts.push(text(x + 100, y + (lines.length === 1 ? 44 : 34) + j * 22, l, { size: 17, weight: 700, fill: p.text })));
      parts.push(text(x + 100, y + CARD_H - 18, wrap(it.issuer, cw - 112, 14, 1, true)[0] ?? "", { size: 14, fill: p.accent, font: "mono" }));
    });
    return svgDoc({ width: W, height: H, label: alt(o), body: parts.join("") });
  },
});
