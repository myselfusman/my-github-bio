import type { BlockKey, Config } from "./config";

/** One widget image in the README. `href` makes it a link. */
export type Item = { widget: string; options: Record<string, unknown>; href?: string; height?: number };
/** A row in the README; `inline` rows (buttons) sit side by side. */
export type Block = { key: BlockKey; items: Item[]; inline?: boolean };

/**
 * Only https:, and mailto: for email, survive. Bare domains get https://, bare
 * addresses get mailto:. Everything else (javascript:, data:, …) is dropped.
 */
export function safeUrl(raw: string): string | null {
  let v = raw.trim();
  if (!v) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = /^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(v) ? `mailto:${v}` : `https://${v}`;
  try {
    const u = new URL(v);
    if (u.protocol === "https:" && u.hostname.includes(".")) return u.href;
    if (u.protocol === "mailto:" && /^[^@\s]+@[^@\s]+$/.test(u.pathname)) return u.href;
  } catch {}
  return null;
}

/** Turn the builder config into the widgets to draw, in order. */
export function compose(c: Config): Block[] {
  const look = c.look;
  const prompt = { showPrompt: c.prompt.show, user: c.prompt.user, host: c.prompt.host };
  const blocks: Block[] = [];
  const add = (key: BlockKey, items: Item[], inline = false) => {
    if (c.on[key] && items.length) blocks.push({ key, items, inline });
  };

  add("header", [
    {
      widget: "header",
      options: { look, ...prompt, name: c.name, role: c.role, skills: c.skills, status: c.status, showStatus: !!c.status, facts: c.facts, chips: c.chips, glow: c.glow },
    },
  ]);
  add(
    "buttons",
    c.links.filter((l) => l.label && safeUrl(l.url)).map((l) => ({ widget: "button", options: { label: l.label, icon: l.icon }, href: safeUrl(l.url)!, height: 54 })),
    true,
  );
  add("numbers", c.numbers.length ? [{ widget: "numbers", options: { look, items: c.numbers } }] : []);
  add("about", [{ widget: "section", options: { look, ...prompt, path: "stack", title: "Tech stack" } }]);
  const groups = [
    ...(c.stack.length ? [{ label: "Stack", dim: false, items: c.stack }] : []),
    ...(c.learning.length ? [{ label: "Learning next", dim: true, items: c.learning }] : []),
  ];
  add("stack", groups.length ? [{ widget: "stack", options: { look, ...prompt, groups } }] : []);
  add("footer", [{ widget: "footer", options: { look, ...prompt, message: c.footer } }]);
  return blocks;
}
