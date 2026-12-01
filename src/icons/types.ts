/** One icon from the generated catalogue. `b` is a sanitised, monochrome SVG body. */
export type Icon = { t: string; h: string; v: string; b: string; s: "si" | "di" };
export type IconMap = Record<string, Icon>;

/** Icon keys are generated slugs; anything else is rejected before lookup. */
export const ICON_KEY = /^[a-z0-9._-]{1,64}$/;

/** Friendly names people type, mapped to catalogue keys. */
export const ALIASES: Record<string, string> = {
  js: "javascript", ts: "typescript", node: "nodedotjs", nodejs: "nodedotjs", next: "nextdotjs",
  nextjs: "nextdotjs", vue: "vuedotjs", nuxt: "nuxtdotjs", k8s: "kubernetes", gha: "githubactions",
  actions: "githubactions", py: "python", golang: "go", postgres: "postgresql", mongo: "mongodb",
  tailwind: "tailwindcss", amazonwebservices: "aws", gcp: "googlecloud", twitter: "x", email: "gmail",
  mail: "gmail", cpp: "cplusplus", "c++": "cplusplus", "c#": "csharp", dotnet: "dotnet", sh: "gnubash",
};

/** Normalise what a user typed ("Py", "k8s ") to a catalogue key, or null if it cannot be one. */
export function iconKey(raw: string): string | null {
  const k = raw.trim().toLowerCase();
  const key = ALIASES[k] ?? k;
  return ICON_KEY.test(key) ? key : null;
}
