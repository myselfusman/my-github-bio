import { z } from "zod";
import { fit, n, svgDoc, text, textWidth } from "@/lib/svg";
import { defineWidget } from "../types";
import { colour, look, prompt, str } from "../shared";

const W = 1200;

export const schema = z.object({
  look,
  /** Folder-style name shown as `~/about` in the terminal look. */
  path: z.string().trim().max(28).regex(/^[\w./-]*$/, "Letters, numbers, dot, dash, slash").default("about"),
  title: str(48, "About me"),
  showPrompt: z.boolean().default(true),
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
  description: "Opens a section of your README: a terminal `cd`, a clean title or a bold heading.",
  category: "layout",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p }) {
    const accent = o.accent ?? p.accent;

    if (o.look === "clean") {
      // Transparent, so it sits on the GitHub page like a native heading.
      const H = 72;
      const title = fit(o.title, W - 40, 32);
      const tw = textWidth(title, 32);
      const body =
        text(0, 42, title, { size: 32, weight: 700, fill: p.text }) +
        `<rect x="0" y="58" width="56" height="4" rx="2" fill="${accent}"/>` +
        `<rect x="${n(Math.min(tw + 24, W - 1))}" y="31" width="${n(Math.max(0, W - tw - 24))}" height="1" fill="${p.line}"/>`;
      return svgDoc({ width: W, height: H, label: alt(o), body });
    }

    if (o.look === "bold") {
      const H = 110;
      const title = fit(o.title, W - 60, 56);
      const body =
        `<rect x="0" y="22" width="22" height="66" fill="${accent}"/>` +
        text(46, 78, title, { size: 56, weight: 900, fill: p.text, extra: 'letter-spacing="-1.5"' });
      return svgDoc({ width: W, height: H, label: alt(o), body });
    }

    const H = 96;
    const who = `${o.user || "you"}@${o.host || "dev"}`;
    const cmd = `cd ~/${o.path || "section"}`;
    const left = o.showPrompt ? 40 + textWidth(`${who}:~$ ${cmd}`, 18, true) : 16;
    const title = fit(o.title, W - left - 120, 26);
    const body =
      `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${p.bg}" stroke="${p.line}"/>` +
      `<clipPath id="sec-c"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14"/></clipPath>` +
      `<rect x="0" y="0" width="6" height="${H}" fill="${accent}" clip-path="url(#sec-c)"/>` +
      (o.showPrompt
        ? prompt(40, 56, who, cmd, p, 18) +
          `<rect x="${n(left + 24)}" y="47" width="${n(Math.max(0, W - left - 64 - textWidth(title, 26) - 24))}" height="1.5" fill="${p.line}"/>` +
          text(W - 40, 58, title, { size: 26, weight: 800, fill: p.text, anchor: "end" })
        : text(40, 58, title, { size: 26, weight: 800, fill: p.text }));
    return svgDoc({ width: W, height: H, label: alt(o), body });
  },
});
