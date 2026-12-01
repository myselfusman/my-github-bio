import type { BlockKey, Config } from "./config";

/** One widget image in the README. `href` makes it a link. */
export type Item = { widget: string; options: Record<string, unknown>; href?: string; height?: number; width?: string };
/** A row in the README; `inline` rows (buttons) sit side by side. */
export type Block = { key: BlockKey; items: Item[]; inline?: boolean; grid?: boolean };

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

/** Profile address patterns, so people can type "myself-usman" or "@usman" instead of a URL. */
const PROFILE: Record<string, (h: string) => string> = {
  linkedin: (h) => `https://www.linkedin.com/in/${h}`,
  github: (h) => `https://github.com/${h}`,
  x: (h) => `https://x.com/${h}`,
  instagram: (h) => `https://instagram.com/${h}`,
  youtube: (h) => `https://youtube.com/@${h}`,
  devdotto: (h) => `https://dev.to/${h}`,
  medium: (h) => `https://medium.com/@${h}`,
  facebook: (h) => `https://facebook.com/${h}`,
  tiktok: (h) => `https://tiktok.com/@${h}`,
  telegram: (h) => `https://t.me/${h}`,
  upwork: (h) => `https://www.upwork.com/freelancers/${h}`,
  fiverr: (h) => `https://www.fiverr.com/${h}`,
};

/** A link from what the user typed: a URL, an email, a phone number for WhatsApp, or a handle. */
export function linkUrl(icon: string, raw: string): string | null {
  const v = raw.trim();
  if (icon === "whatsapp" && /^\+?[\d\s()-]{7,20}$/.test(v)) return safeUrl(`https://wa.me/${v.replace(/\D/g, "")}`);
  const handle = v.replace(/^@/, "");
  if (PROFILE[icon] && /^[\w.-]{1,60}$/.test(handle) && !/\.[a-z]{2,}$/i.test(handle)) return safeUrl(PROFILE[icon](handle));
  return safeUrl(v);
}

/** Turn the builder config into the widgets to draw, in order. */
export function compose(c: Config): Block[] {
  const look = c.look;
  const prompt = { showPrompt: c.prompt.show, user: c.prompt.user, host: c.prompt.host };
  const groups = [
    ...(c.stack.length ? [{ label: "Stack", dim: false, items: c.stack }] : []),
    ...(c.learning.length ? [{ label: "Learning next", dim: true, items: c.learning }] : []),
  ];
  const gh = c.github.trim();
  const build: Record<BlockKey, () => { items: Item[]; inline?: boolean; grid?: boolean }> = {
    header: () => ({
      items: [{ widget: "header", options: { look, ...prompt, name: c.name, role: c.role, skills: c.skills, status: c.status, showStatus: !!c.status, facts: c.facts, chips: c.chips, chipsCommand: c.chipsCommand, glow: c.glow } }],
    }),
    buttons: () => ({
      inline: true,
      items: c.links.flatMap((l) => {
        const href = l.label ? linkUrl(l.icon, l.url) : null;
        return href ? [{ widget: "button", options: { label: l.label, icon: l.icon }, href, height: 54 }] : [];
      }),
    }),
    numbers: () => {
      const items = c.numbers.filter((x) => x.value.trim() || x.label.trim());
      return { items: items.length ? [{ widget: "numbers", options: { look, items } }] : [] };
    },
    about: () => ({ items: [{ widget: "section", options: { look, ...prompt, path: "stack", title: "Tech stack" } }] }),
    stack: () => ({ items: groups.length ? [{ widget: "stack", options: { look, ...prompt, groups } }] : [] }),
    stats: () => ({ items: gh ? [{ widget: "stats", options: { look, login: gh } }] : [] }),
    activity: () => ({ items: gh ? [{ widget: c.activity, options: c.activity === "snake" ? { login: gh, colors: c.activityColors } : { login: gh } }] : [] }),
    repos: () => ({
      grid: true,
      items: gh ? c.repos.map((r) => ({ widget: "repo", options: { look, login: gh, repo: r }, href: `https://github.com/${gh}/${r}`, width: "49%" })) : [],
    }),
    certs: () => {
      const items = c.certs.items.filter((i) => i.name.trim()).map((i) => ({ ...i, icon: i.icon || undefined }));
      return { items: items.length ? [{ widget: "certs", options: { look, title: c.certs.title, items } }] : [] };
    },
    timeline: () => {
      const items = c.timeline.items.filter((i) => i.role.trim() || i.org.trim());
      return { items: items.length ? [{ widget: "timeline", options: { look, title: c.timeline.title, items } }] : [] };
    },
    map: () => ({ items: c.map.countries.length ? [{ widget: "worldmap", options: { look, ...c.map } }] : [] }),
    footer: () => ({ items: c.footer.trim() ? [{ widget: "footer", options: { look, ...prompt, message: c.footer } }] : [] }),
  };
  const block = (key: BlockKey): Block[] => {
    if (!c.on[key]) return [];
    const { items, inline, grid } = build[key]();
    return items.length ? [{ key, items, inline, grid }] : [];
  };
  // The section title belongs to the stack: it sits right above it, and only when the stack is shown.
  return c.order.flatMap((key) => {
    if (key === "about") return [];
    const out = block(key);
    return key === "stack" && out.length ? [...block("about"), ...out] : out;
  });
}
