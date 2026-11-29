import type { Config } from "./config";
import { compose, type Item } from "./compose";
import { encodeOptions } from "./encode";
import { esc } from "./svg";

/** Hosted image URL for one widget in one mode. */
export function widgetUrl(origin: string, c: Config, item: Item, mode: "light" | "dark"): string {
  const q = new URLSearchParams({ o: encodeOptions(item.options), theme: c.theme, mode });
  if (c.accent) q.set("accent", c.accent.replace("#", ""));
  if (!c.animate) q.set("static", "1");
  return `${origin}/api/w/${item.widget}?${q}`;
}

function picture(origin: string, c: Config, item: Item, alt: string): string {
  const size = item.height ? `height="${item.height}"` : `width="100%"`;
  return (
    `<picture><source media="(prefers-color-scheme: dark)" srcset="${esc(widgetUrl(origin, c, item, "dark"))}">` +
    `<img alt="${esc(alt)}" ${size} src="${esc(widgetUrl(origin, c, item, "light"))}"></picture>`
  );
}

/** The README.md text for hosted widgets. Links are already filtered by safeUrl. */
export function readme(c: Config, origin: string, altFor: (item: Item) => string): string {
  const out = compose(c).map((b) => {
    const parts = b.items.map((it) => {
      const pic = picture(origin, c, it, altFor(it));
      return it.href ? `<a href="${esc(it.href)}">${pic}</a>` : pic;
    });
    return `<p align="center">\n${parts.join(b.inline ? "\n" : "\n")}\n</p>`;
  });
  return out.join("\n\n") + "\n";
}
