import { z } from "zod";
import { FONT, esc, fit, n, svgDoc, textWidth } from "@/lib/svg";
import { onColour } from "@/themes";
import { defineWidget } from "../types";
import { colour, glyph, icon, str } from "../shared";

const H = 60;

export const schema = z.object({
  label: str(24, "LinkedIn"),
  icon: icon.default("linkedin"),
  /** Defaults to the icon's brand colour. */
  colour: colour.optional(),
  style: z.enum(["solid", "outline"]).default("solid"),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => o.label || o.icon;

export default defineWidget({
  id: "button",
  name: "Button",
  description: "A pill button with a brand icon, for socials, contact and links.",
  category: "contact",
  kind: "static",
  schema,
  icons: (o) => [o.icon],
  alt,
  render(o, { p, icons }) {
    const ic = icons[o.icon];
    const brand = o.colour ?? (ic ? `#${ic.h}` : p.accent);
    const solid = o.style === "solid";
    const fill = solid ? brand : p.bg;
    const fg = solid ? onColour(brand) : p.text;
    const label = fit(o.label, 260, 16);
    const inner = textWidth(label, 16) + (ic ? 70 : 44);
    const w = Math.max(96, Math.ceil(inner));
    const W = w + 12;
    const tx = ic ? 56 : 22;
    const body =
      `<defs><filter id="btn-s" x="-20%" y="-30%" width="140%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="${brand}" flood-opacity="${solid ? 0.35 : 0}"/></filter></defs>` +
      `<rect x="6" y="4" width="${w}" height="46" rx="23" fill="${fill}" filter="url(#btn-s)"${solid ? "" : ` stroke="${brand}" stroke-width="2"`}/>` +
      (solid ? `<rect x="7" y="5" width="${w - 2}" height="22" rx="11" fill="#ffffff" opacity="0.10"/>` : "") +
      (ic ? glyph(ic, 26, 17, 20, solid ? fg : brand) : "") +
      `<text x="${n(tx)}" y="33" font-family="${FONT.sans}" font-size="16" font-weight="700" fill="${fg}" letter-spacing="0.3">${esc(label)}</text>`;
    return svgDoc({ width: W, height: H, label: alt(o), body });
  },
});
