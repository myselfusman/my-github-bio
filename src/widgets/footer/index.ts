import { z } from "zod";
import { MOTION, n, svgDoc, text, textWidth } from "@/lib/svg";
import { onColour } from "@/themes";
import { defineWidget } from "../types";
import { look, prompt, str } from "../shared";

const W = 1200;

export const schema = z.object({
  look,
  message: str(60, "Thanks for visiting."),
  showPrompt: z.boolean().default(true),
  user: z.string().trim().max(24).regex(/^[\w.-]*$/).default("you"),
  host: z.string().trim().max(24).regex(/^[\w.-]*$/).default("devops"),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => o.message || "Footer";

export default defineWidget({
  id: "footer",
  name: "Footer",
  description: "A closing line: a terminal echo, a quiet sign-off or a bold one.",
  category: "layout",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p, animate }) {
    if (o.look === "clean") {
      const H = 70;
      const body =
        `<rect x="0" y="10" width="${W}" height="1" fill="${p.line}"/>` +
        text(W / 2, 50, o.message, { size: 20, fill: p.muted, anchor: "middle" });
      return svgDoc({ width: W, height: H, label: alt(o), body });
    }
    if (o.look === "bold") {
      const H = 120;
      const body =
        `<rect x="0" y="0" width="${W}" height="${H}" rx="20" fill="${p.accent}"/>` +
        text(48, 76, o.message, { size: 40, weight: 900, fill: onColour(p.accent), extra: 'letter-spacing="-1"' });
      return svgDoc({ width: W, height: H, label: alt(o), body });
    }
    const H = 90;
    const who = `${o.user || "you"}@${o.host || "dev"}`;
    const cmd = `echo "${o.message}"`;
    const line = o.showPrompt ? prompt(40, 53, who, cmd, p) : text(40, 53, o.message, { size: 20, fill: p.text, font: "mono" });
    const end = o.showPrompt ? textWidth(`${who}:~$ ${cmd} `, 20, true) : textWidth(o.message + " ", 20, true);
    const body =
      `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${p.bg}" stroke="${p.line}"/>` +
      line +
      `<rect x="${n(Math.min(40 + end, W - 30))}" y="36" width="11" height="22" fill="${p.text}"${animate ? ' class="blink"' : ""}/>`;
    return svgDoc({ width: W, height: H, label: alt(o), body, style: animate ? MOTION.blink + MOTION.reduce : undefined });
  },
});
