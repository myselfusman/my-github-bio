import { z } from "zod";
import { FONT, MOTION, esc, fit, n, svgDoc, text, textWidth } from "@/lib/svg";
import { onColour, type Palette } from "@/themes";
import { defineWidget, type RenderCtx } from "../types";
import { look, prompt, str, windowChrome } from "../shared";

const W = 1200;

export const schema = z.object({
  look,
  name: str(40, "Your Name"),
  role: str(40, "DevOps Engineer"),
  skills: str(90, "Linux, AWS, Docker, CI/CD & Nginx"),
  /** Terminal look only: show the `user@host:~$` lines. */
  showPrompt: z.boolean().default(true),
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
const alt = (o: Opts) => `${o.name}.${o.role ? ` ${o.role}:` : ""} ${o.skills}.${o.showStatus && o.status ? ` ${o.status}.` : ""}`;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0]?.toUpperCase() ?? "")
    .join("") || "?";

/** Rounded pills laid out left to right; stops before running past maxX. */
function pills(items: string[], x: number, y: number, maxX: number, fill: string, stroke: string, colour: string, mono: boolean): string {
  let out = "";
  for (const chip of items.filter(Boolean)) {
    const w = textWidth(chip, 15, mono, mono ? 400 : 600) + 28;
    if (x + w > maxX) break;
    out +=
      `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="30" rx="${mono ? 6 : 15}" fill="${fill}" stroke="${stroke}" stroke-opacity="0.45"/>` +
      text(x + w / 2, y + 21, chip, { size: 15, fill: colour, font: mono ? "mono" : "sans", anchor: "middle", weight: mono ? undefined : 600 });
    x += w + 10;
  }
  return out;
}

/** Status dot + text, then facts; returns markup. */
function statusLine(o: Opts, p: Palette, x: number, y: number, mono: boolean, animate: boolean, sep: string): string {
  const size = 19;
  let out = "";
  let sx = x;
  if (o.showStatus && o.status) {
    out += `<circle cx="${x + 7}" cy="${y - 6}" r="7" fill="${p.ok}"${animate ? ' class="pulse"' : ""}/>`;
    const status = fit(o.status, 560, size, mono, mono ? 400 : 600);
    out += text(x + 25, y, status, { size, fill: p.ok, font: mono ? "mono" : "sans", weight: mono ? undefined : 600 });
    sx = x + 25 + textWidth(status, size, mono, mono ? 400 : 600) + 18;
  }
  const facts = o.facts.filter(Boolean);
  if (facts.length && sx < W - 120) {
    const line = (o.showStatus && o.status ? `${sep}  ` : "") + facts.join(`  ${sep}  `);
    out += text(sx, y, fit(line, W - 40 - sx, size, mono), { size, fill: p.muted, font: mono ? "mono" : "sans" });
  }
  return out;
}

function terminal(o: Opts, { p, animate }: RenderCtx): string {
  const who = `${o.user || "you"}@${o.host || "dev"}`;
  const pr = o.showPrompt;
  // Without prompt lines everything moves up and the card gets shorter.
  const Y = pr
    ? { name: 172, role: 214, cmd: 276, chips: 292, status: 362, last: 408, H: 440 }
    : { name: 140, role: 182, cmd: 0, chips: 214, status: 290, last: 0, H: 336 };
  const H = Y.H;
  const parts: string[] = [];
  parts.push(`<rect width="${W}" height="${H}" fill="${p.bg}"/><rect width="${W}" height="${H}" fill="url(#hdr-grid)"/>`);
  if (o.glow) {
    parts.push(`<circle cx="1060" cy="90" r="160" fill="${p.accent}" opacity="0.16" filter="url(#hdr-blur)"/>`);
    parts.push(`<circle cx="900" cy="${H - 20}" r="170" fill="${p.accent2}" opacity="0.16" filter="url(#hdr-blur)"/>`);
  }
  parts.push(windowChrome(W, p, pr ? `${who}: ~ — bash` : `${o.name} — README`));
  if (pr) parts.push(prompt(60, 98, who, "whoami", p));
  parts.push(text(56, Y.name, fit(o.name, 1080, 68, false, 800), { size: 68, weight: 800, fill: p.text, extra: 'letter-spacing="-1"' }));
  // The "|" only separates two things; with no role there is nothing to separate.
  const role = fit(o.role, 420, 23, false, 700);
  const skills = fit(o.skills, role ? 1080 - textWidth(role, 23, false, 700) - textWidth("  |  ", 23) : 1080, 23);
  parts.push(
    `<text x="60" y="${Y.role}" font-family="${FONT.sans}" font-size="23" fill="${p.text}">` +
      (role ? `<tspan font-weight="700">${esc(role)}</tspan>${skills ? `<tspan fill="${p.muted}">  |  </tspan>` : ""}` : "") +
      `${esc(skills)}</text>`,
  );
  if (pr) parts.push(prompt(60, Y.cmd, who, fit(o.chipsCommand, W - 100 - textWidth(`${who}:~$ `, 20, true), 20, true), p));
  parts.push(pills(o.chips, 60, Y.chips, W - 40, p.panel, p.accent, p.accent, true));
  parts.push(statusLine(o, p, 67, Y.status, true, animate, "│"));
  if (pr) {
    parts.push(prompt(60, Y.last, who, "", p));
    const cursorX = 60 + textWidth(`${who}:~$ `, 20, true);
    parts.push(`<rect x="${n(cursorX)}" y="${Y.last - 18}" width="11" height="22" fill="${p.text}"${animate ? ' class="blink"' : ""}/>`);
  }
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
}

/** Clean: a quiet card with a monogram; no window, no prompt. */
function clean(o: Opts, { p, animate }: RenderCtx): string {
  const H = 360;
  const parts: string[] = [];
  parts.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20" fill="${p.panel}" stroke="${p.line}"/>`);
  // monogram
  parts.push(`<circle cx="124" cy="124" r="64" fill="${p.accent}"/>`);
  parts.push(text(124, 142, initials(o.name), { size: 46, weight: 700, fill: onColour(p.accent), anchor: "middle" }));
  const x = 230;
  parts.push(text(x, 112, fit(o.name, W - x - 60, 58, false, 700), { size: 58, weight: 700, fill: p.text, extra: 'letter-spacing="-0.5"' }));
  if (o.role) parts.push(text(x, 152, fit(o.role, W - x - 60, 24, false, 600), { size: 24, weight: 600, fill: p.accent }));
  parts.push(text(x, o.role ? 186 : 160, fit(o.skills, W - x - 60, 20), { size: 20, fill: p.muted }));
  parts.push(pills(o.chips, x, 210, W - 60, p.bg, p.line, p.text, false));
  parts.push(`<rect x="60" y="274" width="${W - 120}" height="1" fill="${p.line}"/>`);
  parts.push(statusLine(o, p, 60, 320, false, animate, "·"));
  return svgDoc({ width: W, height: H, label: alt(o), style: animate ? MOTION.pulse + MOTION.reduce : undefined, body: parts.join("") });
}

/** Bold: poster type, an accent bar and nothing else. */
function bold(o: Opts, { p, animate }: RenderCtx): string {
  const H = 380;
  const parts: string[] = [];
  parts.push(`<rect width="${W}" height="${H}" rx="20" fill="${p.bg}"/>`);
  parts.push(`<clipPath id="hdr-b"><rect width="${W}" height="${H}" rx="20"/></clipPath>`);
  parts.push(`<rect width="14" height="${H}" fill="${p.accent}" clip-path="url(#hdr-b)"/>`);
  // letter-spacing adds 4px to every character
  const roleUp = o.role.toUpperCase();
  let roleFit = roleUp;
  while (roleFit && textWidth(roleFit, 20, false, 700) + [...roleFit].length * 4 > W - 140) roleFit = fit(roleUp, textWidth(roleFit, 20, false, 700) - 30, 20, false, 700);
  parts.push(text(64, 84, roleFit, { size: 20, weight: 700, fill: p.accent, extra: 'letter-spacing="4"' }));
  const size = textWidth(o.name, 104, false, 900) > W - 130 ? 80 : 104;
  parts.push(text(58, 84 + size + 6, fit(o.name, W - 120, size, false, 900), { size, weight: 900, fill: p.text, extra: 'letter-spacing="-3"' }));
  parts.push(text(64, 84 + size + 58, fit(o.skills, W - 140, 26), { size: 26, fill: p.muted }));
  const chips = o.chips.filter(Boolean).join("  /  ");
  const status = fit(o.status, 520, 18, false, 700);
  if (chips) parts.push(text(64, H - 44, fit(chips, o.showStatus && status ? 1100 - textWidth(status, 18, false, 700) - 90 : 1080, 18, true), { size: 18, fill: p.text, font: "mono" }));
  if (o.showStatus && status) {
    const w = textWidth(status, 18, false, 700) + 50;
    const sx = W - 40 - w;
    parts.push(`<rect x="${n(sx)}" y="${H - 72}" width="${n(w)}" height="40" rx="20" fill="none" stroke="${p.ok}" stroke-width="2"/>`);
    parts.push(`<circle cx="${n(sx + 22)}" cy="${H - 52}" r="6" fill="${p.ok}"${animate ? ' class="pulse"' : ""}/>`);
    parts.push(text(sx + 36, H - 46, status, { size: 18, weight: 700, fill: p.ok }));
  }
  return svgDoc({ width: W, height: H, label: alt(o), style: animate ? MOTION.pulse + MOTION.reduce : undefined, body: parts.join("") });
}

export default defineWidget({
  id: "header",
  name: "Header",
  description: "Your name, role and a status line. Terminal, clean or bold.",
  category: "intro",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, ctx) {
    return o.look === "clean" ? clean(o, ctx) : o.look === "bold" ? bold(o, ctx) : terminal(o, ctx);
  },
});
