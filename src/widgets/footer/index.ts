import { z } from "zod";
import { MOTION, n, svgDoc, textWidth } from "@/lib/svg";
import { defineWidget } from "../types";
import { prompt, str } from "../shared";

const W = 1200;
const H = 90;

export const schema = z.object({
  message: str(60, "Thanks for visiting."),
  user: z.string().trim().max(24).regex(/^[\w.-]*$/).default("you"),
  host: z.string().trim().max(24).regex(/^[\w.-]*$/).default("devops"),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => o.message || "Footer";

export default defineWidget({
  id: "footer",
  name: "Footer",
  description: "A closing terminal line with a blinking cursor.",
  category: "layout",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p, animate }) {
    const who = `${o.user || "you"}@${o.host || "dev"}`;
    const cmd = `echo "${o.message}"`;
    const cx = 40 + textWidth(`${who}:~$ ${cmd} `, 20, true);
    const body =
      `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${p.bg}" stroke="${p.line}"/>` +
      prompt(40, 53, who, cmd, p) +
      `<rect x="${n(Math.min(cx, W - 30))}" y="36" width="11" height="22" fill="${p.text}"${animate ? ' class="blink"' : ""}/>`;
    return svgDoc({ width: W, height: H, label: alt(o), body, style: animate ? MOTION.blink + MOTION.reduce : undefined });
  },
});
