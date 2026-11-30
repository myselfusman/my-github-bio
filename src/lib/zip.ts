import { strToU8, zipSync } from "fflate";
import type { Config } from "./config";
import { compose, type Item } from "./compose";
import { readmeWith, widgetUrl } from "./readme";
import { getWidget } from "@/widgets/registry";

export type Draw = (item: Item, mode: "light" | "dark") => string;

const setup = (user: string) => `# Put your profile live

1. On GitHub, create a **public** repository named exactly \`${user || "your-username"}\`.
2. Open it, choose **Add file → Upload files**, and drag in everything from this ZIP
   (README.md, the \`assets\` folder and profile.config.json). Commit.
3. Open https://github.com/${user || "your-username"}. Your new profile is there.

Keep \`profile.config.json\`: it holds every choice you made in My GitHub Bio.
`;

/**
 * Everything for a username/username repository: README pointing at the SVGs in
 * assets/, both colour modes, the config, and short upload steps.
 */
const live = (it: Item) => getWidget(it.widget)?.kind === "dynamic";

export function profileFiles(c: Config, draw: Draw, altFor: (item: Item) => string, origin = ""): Record<string, string> {
  const files: Record<string, string> = {};
  for (const b of compose(c))
    b.items.forEach((it, i) => {
      if (live(it)) return; // live widgets stay hosted so they keep updating
      for (const mode of ["light", "dark"] as const) files[`assets/${b.key}-${i + 1}-${mode}.svg`] = draw(it, mode);
    });
  // Relative paths: GitHub resolves them inside the repository.
  files["README.md"] = readmeWith(c, (it, mode, name) => (live(it) ? widgetUrl(origin, c, it, mode) : `./assets/${name}-${mode}.svg`), altFor);
  files["profile.config.json"] = JSON.stringify(c, null, 2) + "\n";
  files["SETUP.md"] = setup(c.github);
  return files;
}

export function zipFiles(files: Record<string, string>): Uint8Array {
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])), { level: 9 });
}

/** Things worth fixing before export. Empty when all is well. */
export function checks(c: Config): string[] {
  const out: string[] = [];
  if (c.on.buttons && !compose(c).some((b) => b.key === "buttons")) out.push("Contact buttons are on, but no link has a valid https:// address or email yet.");
  if (c.on.stack && !c.stack.length && !c.learning.length) out.push("Tech stack is on, but no icons are picked.");
  if ((c.on.stats || c.on.snake || c.on.garden || c.on.city || c.on.repos) && !c.github.trim()) out.push("GitHub stats, the snake, the garden, the city and project cards need your GitHub username (in the You section).");
  if (c.on.repos && !c.repos.length) out.push("Project cards are on, but no repositories are picked.");
  if (c.on.map && !c.map.countries.length) out.push("The world map is on, but no countries are picked.");
  if (!compose(c).length) out.push("Every widget is switched off.");
  return out;
}
