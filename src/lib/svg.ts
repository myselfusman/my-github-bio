/**
 * SVG building helpers. Every piece of user text that reaches an SVG must pass
 * through `esc()`; renderers never concatenate raw strings from options.
 */

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escape text for use in SVG/XML text nodes and attribute values. */
export function esc(value: unknown): string {
  // Control characters are invalid in XML 1.0 and would break the whole image.
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "")
    .replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/** Round to 2 decimals so output stays small and stable for snapshots. */
export const n = (v: number) => Math.round(v * 100) / 100;

/**
 * Rough text width for layout; SVG cannot measure text without a browser.
 * It errs on the wide side so long text gets cut rather than run off the image.
 * Bold text is wider, so pass the font weight when it is 600 or more.
 */
export function textWidth(text: string, fontSize: number, mono = false, weight = 400): number {
  let em = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp > 0x2e80) em += 1.05; // CJK and emoji are about one em wide
    else if (mono) em += 0.6;
    else if (/[il.,:;|!'`]/.test(ch)) em += 0.3;
    else if (/[MW]/.test(ch)) em += 0.96;
    else if (/[mw@]/.test(ch)) em += 0.85;
    else if (/[A-Z]/.test(ch)) em += 0.68;
    else em += 0.55;
  }
  const bold = mono ? 1 : weight >= 800 ? 1.1 : weight >= 600 ? 1.05 : 1;
  return em * fontSize * bold;
}

/** Truncate to fit a pixel width, adding an ellipsis. */
export function fit(text: string, maxWidth: number, fontSize: number, mono = false, weight = 400): string {
  if (textWidth(text, fontSize, mono, weight) <= maxWidth) return text;
  let out = "";
  for (const ch of text) {
    if (textWidth(out + ch + "…", fontSize, mono, weight) > maxWidth) break;
    out += ch;
  }
  return out.trimEnd() + "…";
}

export const FONT = {
  mono: "'JetBrains Mono','Fira Code','SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace",
  sans: "'Segoe UI','Inter',-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif",
} as const;

type TextOpts = {
  size: number;
  fill: string;
  font?: "mono" | "sans";
  weight?: number | string;
  anchor?: "start" | "middle" | "end";
  extra?: string;
};

/** A <text> element with escaped content. `fill` must be a validated colour. */
export function text(x: number, y: number, content: string, o: TextOpts): string {
  const anchor = o.anchor && o.anchor !== "start" ? ` text-anchor="${o.anchor}"` : "";
  const weight = o.weight ? ` font-weight="${o.weight}"` : "";
  return `<text x="${n(x)}" y="${n(y)}"${anchor} font-family="${FONT[o.font ?? "sans"]}" font-size="${o.size}"${weight} fill="${o.fill}"${o.extra ? " " + o.extra : ""}>${esc(content)}</text>`;
}

/**
 * Wrap an SVG body. `label` becomes the accessible name; `id` prefixes every
 * internal id so several widgets can sit inline in one page without clashing.
 */
export function svgDoc(o: { width: number; height: number; label: string; body: string; style?: string }): string {
  const style = o.style ? `<style>${o.style}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}" viewBox="0 0 ${o.width} ${o.height}" role="img" aria-label="${esc(o.label)}"><title>${esc(o.label)}</title>${style}${o.body}</svg>`;
}

/** Keyframes that every animated widget can reuse; all stop for reduced motion. */
export const MOTION = {
  blink: ".blink{animation:blink 1s steps(1) infinite}@keyframes blink{50%{opacity:0}}",
  pulse: ".pulse{animation:pulse 2s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.95}50%{opacity:.3}}",
  reduce: "@media (prefers-reduced-motion:reduce){*{animation:none!important}}",
} as const;

/** Break text into at most `maxLines` lines that fit `maxWidth`; the last one gets an ellipsis if needed. */
export function wrap(value: string, maxWidth: number, fontSize: number, maxLines = 2, mono = false, weight = 400): string[] {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const next = cur ? `${cur} ${words[i]}` : words[i];
    if (textWidth(next, fontSize, mono, weight) <= maxWidth || !cur) {
      cur = next;
      continue;
    }
    lines.push(cur);
    cur = words[i];
    if (lines.length === maxLines - 1) {
      cur = words.slice(i).join(" ");
      break;
    }
  }
  if (cur) lines.push(cur);
  // A single word longer than the line is cut too, on any line.
  return lines.slice(0, maxLines).map((l, i) => (i === maxLines - 1 || textWidth(l, fontSize, mono, weight) > maxWidth ? fit(l, maxWidth, fontSize, mono, weight) : l));
}
