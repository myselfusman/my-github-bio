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

type Src = (item: Item, mode: "light" | "dark", name: string) => string;

function picture(src: Src, item: Item, name: string, alt: string): string {
  const size = item.height ? `height="${item.height}"` : `width="${item.width ?? "100%"}"`;
  return (
    `<picture><source media="(prefers-color-scheme: dark)" srcset="${esc(src(item, "dark", name))}">` +
    `<img alt="${esc(alt)}" ${size} src="${esc(src(item, "light", name))}"></picture>`
  );
}

/** README text; `src` decides where each image lives (hosted URL or a file in the ZIP). */
export function readmeWith(c: Config, src: Src, altFor: (item: Item) => string): string {
  const out = compose(c).map((b) => {
    const parts = b.items.map((it, i) => {
      const pic = picture(src, it, `${b.key}-${i + 1}`, altFor(it));
      return it.href ? `<a href="${esc(it.href)}">${pic}</a>` : pic;
    });
    return `<p align="center">\n${parts.join("\n")}\n</p>`;
  });
  return out.join("\n\n") + "\n";
}

/** The README.md text for hosted widgets. Links are already filtered by safeUrl. */
export function readme(c: Config, origin: string, altFor: (item: Item) => string): string {
  return readmeWith(c, (it, mode) => widgetUrl(origin, c, it, mode), altFor);
}
