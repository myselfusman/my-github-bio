import type { Look } from "@/widgets/shared";

/** Widgets the builder can switch on, in their default order. */
export const BLOCKS = ["header", "buttons", "numbers", "about", "stack", "repos", "map", "certs", "timeline", "stats", "activity", "footer"] as const;
export type BlockKey = (typeof BLOCKS)[number];

/** The three ways to draw the contribution graph. */
export const ACTIVITY_STYLES = ["snake", "garden", "city"] as const;
export type ActivityStyle = (typeof ACTIVITY_STYLES)[number];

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
  map: { title: string; home: string; countries: string[]; labels: boolean };
  certs: { title: string; items: { name: string; issuer: string; year: string; icon?: string }[] };
  timeline: { title: string; items: { role: string; org: string; from: string; to: string; note: string }[] };
  footer: string;
  /** Which contribution graph to show: snake, garden or infra city. */
  activity: ActivityStyle;
  /** Snake squares in GitHub green or in the theme colour. */
  activityColors: "green" | "theme";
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
  map: { title: "Countries I have worked with", home: "US", countries: ["GB", "DE", "IN"], labels: true },
  certs: { title: "Certifications", items: [{ name: "Your first certificate", issuer: "Issuer", year: "2025", icon: "" }] },
  timeline: { title: "Experience", items: [{ role: "Your role", org: "Company", from: "2024", to: "Present", note: "One line about what you did there." }] },
  on: { header: true, buttons: true, numbers: true, about: false, stack: true, repos: false, map: false, certs: false, timeline: false, stats: false, activity: false, footer: true },
  activity: "snake",
  activityColors: "green",
  order: [...BLOCKS],
};

/** Fill any missing keys from defaults; the place to add migrations. */
export function migrate(raw: unknown): Config {
  const c = (raw && typeof raw === "object" ? raw : {}) as Partial<Config> & { on?: Record<string, boolean>; order?: string[] };
  const on = { ...DEFAULT_CONFIG.on, ...c.on } as Record<string, boolean>;
  // Older saves had snake, garden and city as separate widgets: fold them into one.
  const oldStyle = ACTIVITY_STYLES.find((s) => on[s]);
  let activity: ActivityStyle = ACTIVITY_STYLES.includes(c.activity as ActivityStyle) ? (c.activity as ActivityStyle) : "snake";
  if (oldStyle && c.on && !("activity" in c.on)) {
    on.activity = true;
    activity = oldStyle;
  }
  const raworder = (c.order ?? []).map((k) => ((ACTIVITY_STYLES as readonly string[]).includes(k) ? "activity" : k));
  const order = [...new Set(raworder)].filter((k): k is BlockKey => (BLOCKS as readonly string[]).includes(k));
  for (const k of BLOCKS) if (!order.includes(k)) order.push(k);
  const cleanOn = Object.fromEntries(BLOCKS.map((k) => [k, !!on[k]])) as Record<BlockKey, boolean>;
  return {
    ...DEFAULT_CONFIG,
    ...c,
    prompt: { ...DEFAULT_CONFIG.prompt, ...c.prompt },
    map: { ...DEFAULT_CONFIG.map, ...c.map },
    certs: { ...DEFAULT_CONFIG.certs, ...c.certs },
    timeline: { ...DEFAULT_CONFIG.timeline, ...c.timeline },
    activity,
    on: cleanOn,
    order,
    v: 1,
  };
}

/** A filled-in sample profile that shows what every field is for; live widgets use the maker's GitHub account. */
export const EXAMPLE_CONFIG: Config = migrate({
  github: "myselfusman",
  name: "Sara Malik",
  role: "Full-stack Developer",
  skills: "TypeScript, React, Node.js, PostgreSQL & Docker",
  status: "open to remote roles",
  facts: ["Lahore, Pakistan", "4 yrs building web apps"],
  chips: ["react", "node", "postgres", "docker"],
  look: "clean",
  theme: "github",
  numbers: [
    { value: "4+", label: "Years building" },
    { value: "30+", label: "Apps shipped" },
    { value: "6", label: "Countries" },
  ],
  stack: [
    { icon: "typescript", label: "TypeScript" },
    { icon: "react", label: "React" },
    { icon: "nodedotjs", label: "Node.js" },
    { icon: "postgresql", label: "PostgreSQL" },
    { icon: "docker", label: "Docker" },
    { icon: "figma", label: "Figma" },
  ],
  links: [
    { icon: "linkedin", label: "LinkedIn", url: "sara-malik-example" },
    { icon: "gmail", label: "Email", url: "sara@example.com" },
    { icon: "github", label: "GitHub", url: "myselfusman" },
  ],
  repos: ["my-github-bio", "DevOps-Terminal-Portfolio"],
  map: { title: "Clients in 6 countries", home: "PK", countries: ["US", "GB", "DE", "AE", "SA", "CA"], labels: true },
  certs: {
    title: "Certifications",
    items: [
      { name: "Meta Front-End Developer", issuer: "Coursera", year: "2024", icon: "meta" },
      { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", year: "2025", icon: "aws" },
      { name: "Responsive Web Design", issuer: "freeCodeCamp", year: "2022", icon: "freecodecamp" },
    ],
  },
  timeline: {
    title: "Experience",
    items: [
      { role: "Full-stack Developer", org: "Example Labs", from: "2023", to: "Present", note: "Builds the customer dashboard in React and the APIs behind it in Node.js." },
      { role: "Frontend Developer", org: "Freelance", from: "2021", to: "2023", note: "Shopify and Next.js stores for small brands." },
    ],
  },
  activity: "snake",
  on: { header: true, buttons: true, numbers: true, about: true, stack: true, repos: true, map: true, certs: true, timeline: true, stats: true, activity: true, footer: true },
});
