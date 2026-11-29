import { z } from "zod";
import { FONT, MOTION, esc, fit, n, svgDoc, text, textWidth } from "@/lib/svg";
import { defineWidget } from "../types";
import { prompt, str, windowChrome } from "../shared";

const W = 1200;
const H = 440;

export const schema = z.object({
  name: str(40, "Your Name"),
  role: str(40, "DevOps Engineer"),
  skills: str(90, "Linux, AWS, Docker, CI/CD & Nginx"),
  user: z.string().trim().max(24).regex(/^[\w.-]*$/).default("you"),
  host: z.string().trim().max(24).regex(/^[\w.-]*$/).default("devops"),
  chipsCommand: str(40, 'docker ps --format "{{.Names}}"'),
  chips: z.array(str(18)).max(10).default(["docker", "nginx", "linux", "aws"]),
  status: str(40, "open to remote roles"),
  showStatus: z.boolean().default(true),
  facts: z.array(str(36)).max(3).default(["Your City, Country", "5+ yrs in production"]),
  glow: z.boolean().default(true),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => `${o.name}. ${o.role}: ${o.skills}.${o.showStatus && o.status ? ` ${o.status}.` : ""}`;

export default defineWidget({
  id: "header",
  name: "Terminal header",
  description: "A terminal window with your name, role, a row of chips and a live status line.",
  category: "intro",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p, animate }) {
    const who = `${o.user || "you"}@${o.host || "dev"}`;
    const parts: string[] = [];

    parts.push(`<rect width="${W}" height="${H}" fill="${p.bg}"/>`);
    parts.push(`<rect width="${W}" height="${H}" fill="url(#hdr-grid)"/>`);
    if (o.glow) {
      parts.push(`<circle cx="1060" cy="90" r="160" fill="${p.accent}" opacity="0.16" filter="url(#hdr-blur)"/>`);
      parts.push(`<circle cx="900" cy="420" r="170" fill="${p.accent2}" opacity="0.16" filter="url(#hdr-blur)"/>`);
    }
    parts.push(windowChrome(W, p, `${who}: ~ — bash`));
    parts.push(prompt(60, 98, who, "whoami", p));
    parts.push(text(56, 172, fit(o.name, 1080, 68), { size: 68, weight: 800, fill: p.text, extra: 'letter-spacing="-1"' }));

    const role = fit(o.role, 420, 23);
    const skills = fit(o.skills, 1080 - textWidth(role + "  |  ", 23), 23);
    parts.push(
      `<text x="60" y="214" font-family="${FONT.sans}" font-size="23" fill="${p.text}"><tspan font-weight="700">${esc(role)}</tspan>` +
        `<tspan fill="${p.muted}">  |  </tspan>${esc(skills)}</text>`,
    );

    // chips
    parts.push(prompt(60, 276, who, o.chipsCommand, p));
    let x = 60;
    for (const chip of o.chips.filter(Boolean)) {
      const w = textWidth(chip, 15, true) + 28;
      if (x + w > W - 40) break;
      parts.push(
        `<rect x="${n(x)}" y="292" width="${n(w)}" height="30" rx="6" fill="${p.panel}" stroke="${p.accent}" stroke-opacity="0.45"/>` +
          text(x + w / 2, 313, chip, { size: 15, fill: p.accent, font: "mono", anchor: "middle" }),
      );
      x += w + 10;
    }

    // status line
    let sx = 60;
    if (o.showStatus && o.status) {
      parts.push(`<circle cx="74" cy="356" r="7" fill="${p.ok}"${animate ? ' class="pulse"' : ""}/>`);
      parts.push(text(92, 362, o.status, { size: 19, fill: p.ok, font: "mono" }));
      sx = 92 + textWidth(o.status, 19, true) + 18;
    }
    const facts = o.facts.filter(Boolean);
    if (facts.length) {
      const line = (o.showStatus && o.status ? "│  " : "") + facts.join("  │  ");
      parts.push(text(sx, 362, fit(line, W - 40 - sx, 19, true), { size: 19, fill: p.muted, font: "mono" }));
    }

    parts.push(prompt(60, 408, who, "", p));
    const cursorX = 60 + textWidth(`${who}:~$ `, 20, true);
    parts.push(`<rect x="${n(cursorX)}" y="390" width="11" height="22" fill="${p.text}"${animate ? ' class="blink"' : ""}/>`);

    const defs =
      `<defs><pattern id="hdr-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${p.text}" stroke-opacity="0.04"/></pattern>` +
      `<filter id="hdr-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>` +
      `<clipPath id="hdr-clip"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs>`;

    return svgDoc({
      width: W,
      height: H,
      label: alt(o),
      style: animate ? MOTION.blink + MOTION.pulse + MOTION.reduce : undefined,
      body: `${defs}<g clip-path="url(#hdr-clip)">${parts.join("")}</g><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${p.line}"/>`,
    });
  },
});
