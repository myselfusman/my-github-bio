import { strToU8, zipSync } from "fflate";
import type { Config } from "./config";
import { compose, type Item } from "./compose";
import { readmeWith, widgetUrl } from "./readme";
import { getWidget } from "@/widgets/registry";

export type Draw = (item: Item, mode: "light" | "dark") => string;

const setup = (user: string, hasLive: boolean) => {
  const u = user || "your-username";
  return `# Put your profile live

1. On GitHub, create a **public** repository named exactly \`${u}\`.
2. Open it, choose **Add file → Upload files**, and drag in everything from this ZIP
   (README.md, the \`assets\` folder${hasLive ? ", the \`.github\` folder" : ""} and profile.config.json). Commit.
${
  hasLive
    ? `3. Your live widgets (stats, contribution graph, project cards) are made by the workflow in
   \`.github/workflows/my-github-bio.yml\`. It runs once right after the upload and then every
   6 hours, and saves the images to a branch called \`output\`. Give it a minute the first time.
   If the images stay broken, open **Settings → Actions → General**, set **Workflow permissions**
   to **Read and write**, then run **Actions → Refresh profile widgets → Run workflow**.
4. Open https://github.com/${u}. Your new profile is there.
`
    : `3. Open https://github.com/${u}. Your new profile is there.
`
}
Keep \`profile.config.json\`: it holds every choice you made in My GitHub Bio.
`;
};

/**
 * GitHub Actions workflow that refreshes the live widgets into the repository's
 * own "output" branch. Plain shell, no third-party actions. A failed download
 * keeps the previous image, so the profile survives if this site is down.
 * All URLs are built from validated options, and the list sits in a quoted
 * heredoc, so nothing in it is expanded by the shell.
 */
export function workflow(files: { name: string; url: string }[]): string {
  const list = files.map((f) => `          ${f.name} ${f.url}`).join("\n");
  return `# Made by My GitHub Bio. Refreshes the live widgets in your profile README.
name: Refresh profile widgets

on:
  schedule:
    - cron: "23 */6 * * *"
  workflow_dispatch:
  push:
    branches: [main, master]
    paths: [".github/workflows/my-github-bio.yml"]

permissions:
  contents: write

concurrency:
  group: profile-widgets
  cancel-in-progress: true

jobs:
  refresh:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - name: Download the widgets into the output branch
        env:
          GH_TOKEN: \${{ github.token }}
        run: |
          set -eu
          mkdir out && cd out
          git init -q -b output
          git remote add origin "https://x-access-token:\${GH_TOKEN}@github.com/\${GITHUB_REPOSITORY}.git"
          git fetch -q --depth 1 origin output 2>/dev/null && git reset -q --hard FETCH_HEAD || echo "First run: starting the output branch"
          while read -r name url; do
            [ -z "$name" ] && continue
            if curl -fsSL --max-time 30 "$url" -o "$name.new" && grep -q "<svg" "$name.new" && ! grep -q "widget error" "$name.new"; then
              mv "$name.new" "$name"
            else
              echo "Kept the previous $name"; rm -f "$name.new"
            fi
          done <<'LIST'
${list}
          LIST
          git add -A
          git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "Refresh profile widgets" || { echo "Nothing changed"; exit 0; }
          git push -q origin HEAD:output
`;
};

const live = (it: Item) => getWidget(it.widget)?.kind === "dynamic";

/**
 * Everything for a username/username repository: README, the static widgets as
 * SVG files in assets/, a workflow that keeps the live widgets fresh in the
 * repository's own "output" branch, the config, and short upload steps.
 */
export function profileFiles(c: Config, draw: Draw, altFor: (item: Item) => string, origin = ""): Record<string, string> {
  const files: Record<string, string> = {};
  const fetched: { name: string; url: string }[] = [];
  const gh = c.github.trim();
  for (const b of compose(c))
    b.items.forEach((it, i) => {
      for (const mode of ["light", "dark"] as const) {
        const name = `${b.key}-${i + 1}-${mode}.svg`;
        if (live(it)) fetched.push({ name, url: widgetUrl(origin, c, it, mode) });
        else files[`assets/${name}`] = draw(it, mode);
      }
    });
  // Static images: relative paths inside the repository. Live ones: the output branch.
  files["README.md"] = readmeWith(
    c,
    (it, mode, name) => (live(it) ? `https://raw.githubusercontent.com/${gh}/${gh}/output/${name}-${mode}.svg` : `./assets/${name}-${mode}.svg`),
    altFor,
  );
  if (fetched.length) files[".github/workflows/my-github-bio.yml"] = workflow(fetched);
  files["profile.config.json"] = JSON.stringify(c, null, 2) + "\n";
  files["SETUP.md"] = setup(gh, fetched.length > 0);
  return files;
}

/** Pack the files into a ZIP in the browser. */
export function zipFiles(files: Record<string, string>): Uint8Array {
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])), { level: 9 });
}

/** Things worth fixing before export. Empty when all is well. */
export function checks(c: Config): string[] {
  const out: string[] = [];
  if (c.on.buttons && !compose(c).some((b) => b.key === "buttons")) out.push("Contact buttons are on, but no link has a valid https:// address or email yet.");
  if (c.on.stack && !c.stack.length && !c.learning.length) out.push("Tech stack is on, but no icons are picked.");
  if ((c.on.stats || c.on.activity || c.on.repos) && !c.github.trim()) out.push("GitHub stats, the contribution graph and project cards need your GitHub username (in the You section).");
  if (c.on.repos && !c.repos.length) out.push("Project cards are on, but no repositories are picked.");
  if (c.on.map && !c.map.countries.length) out.push("The world map is on, but no countries are picked.");
  if (!compose(c).length) out.push("Every widget is switched off.");
  return out;
}
