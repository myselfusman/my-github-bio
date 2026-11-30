import type { Look } from "@/widgets/shared";

/** Widgets the builder can switch on, in their default order. */
export const BLOCKS = ["header", "buttons", "numbers", "about", "stack", "repos", "map", "certs", "timeline", "stats", "snake", "garden", "city", "footer"] as const;
export type BlockKey = (typeof BLOCKS)[number];

export type Link = { icon: string; label: string; url: string };

/**
 * Everything the builder knows. It lives in the browser (localStorage) and in
 * profile.config.json; bump `v` and add a migration when the shape changes.
 */
export type Config = {
  v: 1;
  github: string;
  name: string;
  role: string;
  skills: string;
  status: string;
  facts: string[];
  chips: string[];
  chipsCommand: string;
  look: Look;
  theme: string;
  accent: string;
  animate: boolean;
  glow: boolean;
  prompt: { show: boolean; user: string; host: string };
  numbers: { value: string; label: string }[];
  stack: { icon: string; label: string }[];
  learning: { icon: string; label: string }[];
  links: Link[];
  /** Repository names (owner is the GitHub username) for project cards. */
  repos: string[];
  map: { title: string; home: string; countries: string[] };
  certs: { title: string; items: { name: string; issuer: string; year: string; icon?: string }[] };
  timeline: { title: string; items: { role: string; org: string; from: string; to: string; note: string }[] };
  footer: string;
  on: Record<BlockKey, boolean>;
  /** Order of the widgets in the README. */
  order: BlockKey[];
};

export const DEFAULT_CONFIG: Config = {
  v: 1,
  github: "",
  name: "Your Name",
  role: "Software Engineer",
  skills: "What you work with, in one line",
  status: "open to new roles",
  facts: ["Your City, Country"],
  chips: ["git", "linux"],
  chipsCommand: 'docker ps --format "{{.Names}}"',
  look: "terminal",
  theme: "midnight",
  accent: "",
  animate: true,
  glow: true,
  prompt: { show: true, user: "you", host: "dev" },
  numbers: [
    { value: "3+", label: "Years coding" },
    { value: "20+", label: "Projects" },
    { value: "5", label: "Countries" },
  ],
  stack: [
    { icon: "git", label: "Git" },
    { icon: "linux", label: "Linux" },
  ],
  learning: [],
  links: [
    { icon: "linkedin", label: "LinkedIn", url: "" },
    { icon: "gmail", label: "Email", url: "" },
  ],
  footer: "Thanks for visiting.",
  repos: [],
  map: { title: "Countries I have worked with", home: "US", countries: ["GB", "DE", "IN"] },
  certs: { title: "Certifications", items: [{ name: "Your first certificate", issuer: "Issuer", year: "2025", icon: "" }] },
  timeline: { title: "Experience", items: [{ role: "Your role", org: "Company", from: "2024", to: "Present", note: "One line about what you did there." }] },
  on: { header: true, buttons: true, numbers: true, about: false, stack: true, repos: false, map: false, certs: false, timeline: false, stats: false, snake: false, garden: false, city: false, footer: true },
  order: [...BLOCKS],
};

/** Fill any missing keys from defaults; the place to add migrations. */
export function migrate(raw: unknown): Config {
  const c = (raw && typeof raw === "object" ? raw : {}) as Partial<Config>;
  // Keep the user's order, drop unknown keys, append widgets added since they saved.
  const order = (c.order ?? []).filter((k): k is BlockKey => (BLOCKS as readonly string[]).includes(k));
  for (const k of BLOCKS) if (!order.includes(k)) order.push(k);
  return { ...DEFAULT_CONFIG, ...c, prompt: { ...DEFAULT_CONFIG.prompt, ...c.prompt }, map: { ...DEFAULT_CONFIG.map, ...c.map }, certs: { ...DEFAULT_CONFIG.certs, ...c.certs }, timeline: { ...DEFAULT_CONFIG.timeline, ...c.timeline }, on: { ...DEFAULT_CONFIG.on, ...c.on }, order, v: 1 };
}
