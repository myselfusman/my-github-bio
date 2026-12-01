import type { Look } from "@/widgets/shared";

/** Widgets the builder can switch on, in their default order. */
export const BLOCKS = ["header", "buttons", "numbers", "stack", "repos", "map", "certs", "timeline", "stats", "activity", "footer"] as const;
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

/** What a new visitor starts with: sample text that shows what each field is for. */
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
  on: { header: true, buttons: true, numbers: true, stack: true, repos: false, map: false, certs: false, timeline: false, stats: false, activity: false, footer: true },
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

/** The maker's own profile, filled in so new users can see what every field is for. */
export const EXAMPLE_CONFIG: Config = migrate({
  github: "myselfusman",
  name: "Usman Siddique",
  role: "DevOps Engineer",
  skills: "Linux, AWS, Docker, CI/CD, Jenkins, GitHub Actions & Nginx",
  status: "open to onsite & remote roles",
  facts: ["Rahim Yar Khan, Pakistan", "5+ yrs in production"],
  chips: ["nginx", "docker", "jenkins", "wordpress"],
  look: "terminal",
  theme: "midnight",
  prompt: { show: true, user: "usman", host: "devops" },
  numbers: [
    { value: "5+", label: "Years in production" },
    { value: "100+", label: "Websites shipped" },
    { value: "11", label: "Countries served" },
    { value: "11", label: "Certifications" },
  ],
  stack: [
    { icon: "linux", label: "Linux" },
    { icon: "ubuntu", label: "Ubuntu" },
    { icon: "aws", label: "AWS" },
    { icon: "cloudflare", label: "Cloudflare" },
    { icon: "nginx", label: "Nginx" },
    { icon: "docker", label: "Docker" },
    { icon: "jenkins", label: "Jenkins" },
    { icon: "githubactions", label: "GitHub Actions" },
    { icon: "git", label: "Git" },
    { icon: "pm2", label: "PM2" },
    { icon: "wordpress", label: "WordPress" },
    { icon: "woocommerce", label: "WooCommerce" },
    { icon: "mysql", label: "MySQL" },
    { icon: "python", label: "Python" },
    { icon: "gnubash", label: "Bash" },
    { icon: "nextdotjs", label: "Next.js" },
  ],
  learning: [
    { icon: "kubernetes", label: "Kubernetes" },
    { icon: "terraform", label: "Terraform" },
    { icon: "ansible", label: "Ansible" },
    { icon: "prometheus", label: "Prometheus" },
    { icon: "grafana", label: "Grafana" },
  ],
  links: [
    { icon: "googlechrome", label: "Portfolio", url: "https://devops.myselfusman.com/" },
    { icon: "linkedin", label: "LinkedIn", url: "myself-usman" },
    { icon: "gmail", label: "Email", url: "contact@myselfusman.com" },
    { icon: "github", label: "GitHub", url: "myselfusman" },
  ],
  repos: ["github-actions-ec2-deploy", "DevOps-Terminal-Portfolio", "hybrid-portfolio", "my-github-bio"],
  map: { title: "Clients in 11 countries", home: "PK", countries: ["US", "CA", "GB", "FR", "AE", "SA", "AU", "MA", "GH", "CM", "AZ"], labels: true },
  certs: {
    title: "Certifications",
    items: [
      { name: "IT Specialist: Python", issuer: "Certiport", year: "", icon: "python" },
      { name: "EF SET English C1 Advanced", issuer: "EF SET", year: "", icon: "" },
      { name: "Docker Fundamentals", issuer: "DevOps Internship Program", year: "", icon: "docker" },
      { name: "Linux Essentials", issuer: "DevOps Internship Program", year: "", icon: "linux" },
      { name: "Git & GitHub", issuer: "DevOps Internship Program", year: "", icon: "git" },
      { name: "GitLab", issuer: "LinkedIn Learning", year: "", icon: "gitlab" },
      { name: "WordPress for Beginners", issuer: "Coursera", year: "", icon: "wordpress" },
      { name: "Introduction to Google SEO", issuer: "Coursera", year: "", icon: "google" },
    ],
  },
  timeline: {
    title: "Experience",
    items: [
      { role: "DevOps Engineer (Internship)", org: "BuiltinSoft", from: "Oct 2025", to: "Dec 2026", note: "CI/CD pipelines, Docker and Linux servers on AWS." },
      { role: "Freelance WordPress Developer", org: "Self-employed", from: "Mar 2024", to: "Present", note: "Builds and hosts WordPress and WooCommerce sites for clients abroad." },
      { role: "WordPress Developer / Designer", org: "Elite Commerce, Social Buzz, Xpert Tech", from: "2021", to: "2024", note: "100+ WordPress and WooCommerce websites." },
    ],
  },
  footer: "Thanks for visiting.",
  activity: "snake",
  on: { header: true, buttons: true, numbers: true, stack: true, repos: true, map: true, certs: true, timeline: true, stats: true, activity: true, footer: true },
});
