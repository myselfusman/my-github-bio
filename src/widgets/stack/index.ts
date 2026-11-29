import { z } from "zod";
import { fit, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";
import { icon, look, prompt, str, tile } from "../shared";

const W = 1200;
const LABEL_W = 250;
const CELL = 124;
const SIZE = 72;
const PER_ROW = Math.floor((W - 40 - LABEL_W) / CELL); // 7

export const schema = z.object({
  look,
  user: z.string().trim().max(24).regex(/^[\w.-]*$/).default("you"),
  host: z.string().trim().max(24).regex(/^[\w.-]*$/).default("devops"),
  showPrompt: z.boolean().default(true),
  groups: z
    .array(
      z.object({
        label: str(22),
        /** Faded, for things you are learning. */
        dim: z.boolean().default(false),
        items: z.array(z.object({ icon, label: str(14) })).max(21),
      }),
    )
    .min(1)
    .max(8)
    .default([
      { label: "Cloud & servers", dim: false, items: [{ icon: "linux", label: "Linux" }, { icon: "aws", label: "AWS" }, { icon: "nginx", label: "Nginx" }] },
      { label: "Containers & CI/CD", dim: false, items: [{ icon: "docker", label: "Docker" }, { icon: "githubactions", label: "Actions" }] },
      { label: "Learning next", dim: true, items: [{ icon: "kubernetes", label: "Kubernetes" }, { icon: "terraform", label: "Terraform" }] },
    ]),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) =>
  "Tech stack: " + o.groups.map((g) => `${g.label}: ${g.items.map((i) => i.label || i.icon).join(", ")}`).join(". ");

export default defineWidget({
  id: "stack",
  name: "Tech stack",
  description: "Brand icon tiles grouped by category, with labels. Any of 3 600+ icons.",
  category: "skills",
  kind: "static",
  schema,
  icons: (o) => o.groups.flatMap((g) => g.items.map((i) => i.icon)),
  alt,
  render(o, { p, icons }) {
    const parts: string[] = [];
    const term = o.look === "terminal";
    let y = 24;
    if (term && o.showPrompt) {
      parts.push(prompt(40, 52, `${o.user || "you"}@${o.host || "dev"}`, "ls ~/stack --group", p));
      y = 84;
    }
    for (const g of o.groups) {
      const rows = Math.max(1, Math.ceil(g.items.length / PER_ROW));
      parts.push(
        term
          ? text(40, y + 42, fit(g.label.toUpperCase(), LABEL_W - 20, 14, true), {
              size: 14,
              weight: 700,
              fill: g.dim ? p.muted : p.accent,
              font: "mono",
              extra: 'letter-spacing="1.5"',
            })
          : text(40, y + 44, fit(g.label, LABEL_W - 20, o.look === "bold" ? 20 : 17), {
              size: o.look === "bold" ? 20 : 17,
              weight: o.look === "bold" ? 800 : 600,
              fill: g.dim ? p.muted : p.text,
            }) + (o.look === "bold" && !g.dim ? `<rect x="40" y="${y + 56}" width="36" height="4" rx="2" fill="${p.accent}"/>` : ""),
      );
      g.items.forEach((it, i) => {
        const x = 40 + LABEL_W + (i % PER_ROW) * CELL;
        const ty = y + Math.floor(i / PER_ROW) * CELL;
        const name = it.label || icons[it.icon]?.t || it.icon;
        parts.push(
          `<g${g.dim ? ' opacity="0.55"' : ""}>${tile(icons, it.icon, x + (CELL - SIZE) / 2 - 8, ty, SIZE, p, name)}</g>` +
            text(x + CELL / 2 - 8, ty + 96, fit(name, CELL - 8, 13, term), { size: term ? 13 : 14, fill: p.text, font: term ? "mono" : "sans", weight: 500, anchor: "middle" }),
        );
      });
      y += rows * CELL;
    }
    const H = y + 8;
    // Clean and bold are transparent, so they sit on the GitHub page itself.
    const frame = term ? `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${p.bg}" stroke="${p.line}"/>` : "";
    const body = frame + parts.join("");
    return svgDoc({ width: W, height: H, label: alt(o), body });
  },
});
