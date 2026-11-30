import { z } from "zod";
import type { Icon, IconMap } from "@/icons/types";
import { iconKey } from "@/icons/types";
import { esc, FONT, n, text } from "@/lib/svg";
import { onColour, type Palette } from "@/themes";

/** Visual family shared by every widget: the builder sets it once for all. */
export const LOOKS = ["terminal", "clean", "bold"] as const;
export const look = z.enum(LOOKS).default("terminal");
export type Look = (typeof LOOKS)[number];

/** Trimmed, length-capped text. Escaping happens at render time. */
export const str = (max: number, def = "") => z.string().trim().max(max).default(def);

/** An icon key as the user typed it; normalised and validated. */
export const icon = z
  .string()
  .trim()
  .max(64)
  .transform((v, ctx) => {
    const k = iconKey(v);
    if (!k) {
      ctx.addIssue({ code: "custom", message: "Unknown icon key" });
      return z.NEVER;
    }
    return k;
  });

/** A colour from user input: 6-digit hex, returned as `#rrggbb`. */
export const colour = z
  .string()
  .regex(/^#?[0-9a-fA-F]{6}$/)
  .transform((v) => (v.startsWith("#") ? v : `#${v}`).toLowerCase());

/** Draw an icon's monochrome glyph inside a square box. */
export function glyph(ic: Icon | undefined, x: number, y: number, size: number, fill: string): string {
  if (!ic) return "";
  return `<svg x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" viewBox="${esc(ic.v)}"><g fill="${fill}">${ic.b}</g></svg>`;
}

/** Brand tile: rounded square in the brand colour with a contrasting glyph. */
export function tile(icons: IconMap, key: string, x: number, y: number, size: number, p: Palette, label?: string): string {
  const ic = icons[key];
  const bg = ic ? `#${ic.h}` : p.panel;
  const fg = onColour(bg);
  const r = size * 0.23;
  // A hairline keeps near-background brand colours (e.g. black on a dark theme) visible.
  const frame = `<rect x="${n(x + 0.5)}" y="${n(y + 0.5)}" width="${n(size - 1)}" height="${n(size - 1)}" rx="${n(r)}" fill="${bg}" stroke="${p.line}" stroke-opacity="0.6"/>`;
  if (!ic) {
    const letter = (label || key).charAt(0).toUpperCase();
    return frame + text(x + size / 2, y + size * 0.66, letter, { size: size * 0.46, fill: p.text, weight: 800, anchor: "middle" });
  }
  const pad = size * 0.2;
  return frame + glyph(ic, x + pad, y + pad, size - pad * 2, fg);
}

/** macOS-style window chrome used by the terminal widgets. */
export function windowChrome(width: number, p: Palette, title: string, height = 44): string {
  return (
    `<rect width="${width}" height="${height}" fill="${p.panel}"/>` +
    `<rect y="${height}" width="${width}" height="1" fill="${p.line}"/>` +
    `<circle cx="28" cy="${height / 2}" r="7" fill="#ff5f57"/><circle cx="52" cy="${height / 2}" r="7" fill="#febc2e"/><circle cx="76" cy="${height / 2}" r="7" fill="#28c840"/>` +
    text(width / 2, height / 2 + 5, title, { size: 14, fill: p.muted, font: "mono", anchor: "middle" })
  );
}

/** `user@host:~$ cmd` prompt line. */
export function prompt(x: number, y: number, user: string, cmd: string, p: Palette, size = 20): string {
  return (
    `<text x="${x}" y="${y}" font-family="${FONT.mono}" font-size="${size}">` +
    `<tspan fill="${p.prompt}">${esc(user)}</tspan><tspan fill="${p.muted}">:</tspan>` +
    `<tspan fill="${p.path}">~</tspan><tspan fill="${p.text}">$ ${esc(cmd)}</tspan></text>`
  );
}

/** Small stable hash (FNV-1a plus a final mix) so similar inputs land far apart. */
export function hash(s: string): number {
  let h = [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}
