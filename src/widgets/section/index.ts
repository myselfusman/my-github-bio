import { z } from "zod";
import { fit, n, svgDoc, text, textWidth } from "@/lib/svg";
import { defineWidget } from "../types";
import { colour, prompt, str } from "../shared";

const W = 1200;
const H = 96;

export const schema = z.object({
  /** Folder-style name shown as `~/about`. */
  path: z.string().trim().max(28).regex(/^[\w./-]*$/, "Letters, numbers, dot, dash, slash").default("about"),
  title: str(48, "About me"),
  user: z.string().trim().max(24).regex(/^[\w.-]*$/).default("you"),
  host: z.string().trim().max(24).regex(/^[\w.-]*$/).default("devops"),
  /** Optional per-section accent; falls back to the theme accent. */
  accent: colour.optional(),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => `Section: ${o.title}`;

export default defineWidget({
  id: "section",
  name: "Section header",
  description: "A terminal-style divider that opens a section: `cd ~/about` and its title.",
  category: "layout",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p }) {
    const accent = o.accent ?? p.accent;
    const who = `${o.user || "you"}@${o.host || "dev"}`;
    const cmd = `cd ~/${o.path || "section"}`;
    const cmdEnd = 40 + textWidth(`${who}:~$ ${cmd}`, 18, true);
    const title = fit(o.title, W - cmdEnd - 120, 26);
    const body =
      `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${p.bg}" stroke="${p.line}"/>` +
      `<clipPath id="sec-c"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14"/></clipPath>` +
      `<rect x="0" y="0" width="6" height="${H}" fill="${accent}" clip-path="url(#sec-c)"/>` +
      prompt(40, 56, who, cmd, p, 18) +
      `<rect x="${n(cmdEnd + 24)}" y="47" width="${n(Math.max(0, W - cmdEnd - 64 - textWidth(title, 26) - 24))}" height="1.5" fill="${p.line}"/>` +
      text(W - 40, 58, title, { size: 26, weight: 800, fill: p.text, anchor: "end" });
    return svgDoc({ width: W, height: H, label: alt(o), body });
  },
});
