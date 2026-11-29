// Builds the icon catalogue from simple-icons (CC0) and devicon (MIT).
//
//   node scripts/build-icons.mjs <path-to-devicon-package>
//
// Outputs (all generated, do not edit by hand):
//   src/generated/icons.json       key -> { t: title, h: hex, v: viewBox, b: body, s: source }
//   src/generated/icon-index.json  [[key, title, hex], ...] for the searchable picker
//
// Both are committed. `scripts/emit-public-icons.mjs` (run before dev and build) splits
// icons.json into public/icons/<key>.json, which the browser fetches on demand.
//
// Every SVG body is reduced to a whitelist of shape elements and attributes. An icon
// that contains anything else is skipped, so no script, link or style can reach a widget.
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as si from "simple-icons";

const deviconDir = process.argv[2];
if (!deviconDir || !existsSync(join(deviconDir, "devicon.json"))) {
  console.error("usage: node scripts/build-icons.mjs <devicon package dir>");
  process.exit(1);
}

const ELEMENTS = new Set(["path", "g", "circle", "rect", "polygon", "polyline", "ellipse", "line"]);
const ATTRS = new Set([
  "d", "transform", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "points",
  "x1", "y1", "x2", "y2", "fill-rule", "clip-rule", "fill", "opacity", "fill-opacity",
]);

/** Returns a safe monochrome body, or null if the markup has anything outside the whitelist. */
function sanitize(inner) {
  let ok = true;
  const body = inner
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g, (_, close, tag, attrs, self) => {
      if (!ELEMENTS.has(tag)) { ok = false; return ""; }
      if (close) return `</${tag}>`;
      const kept = [];
      for (const m of attrs.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
        const name = m[1];
        const value = m[3] ?? m[4];
        if (!ATTRS.has(name)) continue;
        if (/[<>&"]|url\s*\(|javascript:/i.test(value)) { ok = false; continue; }
        // Monochrome: drop colours so the widget decides the fill. Keep fill="none" holes.
        if (name === "fill" && value !== "none") continue;
        kept.push(`${name}="${value}"`);
      }
      return `<${tag}${kept.length ? " " + kept.join(" ") : ""}${self ? "/" : ""}>`;
    })
    .replace(/>\s+</g, "><")
    .trim();
  // Anything left that is not inside a tag means stray text content.
  if (body.replace(/<[^>]+>/g, "").trim()) ok = false;
  return ok && body ? body : null;
}

const norm = (s) => s.toLowerCase().replace(/\.js$/, "js").replace(/\+/g, "plus").replace(/#/g, "sharp").replace(/[^a-z0-9]/g, "");

const icons = {};
const seen = new Set();

for (const icon of Object.values(si)) {
  if (!icon || typeof icon !== "object" || !icon.slug) continue;
  icons[icon.slug] = { t: icon.title, h: icon.hex.toUpperCase(), v: "0 0 24 24", b: `<path d="${icon.path}"/>`, s: "si" };
  seen.add(icon.slug);
  seen.add(norm(icon.title));
}
const fromSi = Object.keys(icons).length;

// devicon fills the gaps simple-icons has (AWS, LinkedIn, Java, Azure, VS Code, Slack…).
const KEY_FOR = { amazonwebservices: "aws", windows8: "windows" };
const TITLE = {
  amazonwebservices: "AWS", azure: "Azure", vscode: "VS Code", csharp: "C#", windows8: "Windows",
  linkedin: "LinkedIn", java: "Java", slack: "Slack", oracle: "Oracle", canva: "Canva", photoshop: "Photoshop",
  illustrator: "Illustrator", premierepro: "Premiere Pro", aftereffects: "After Effects", xd: "Adobe XD",
  visualstudio: "Visual Studio", sqldeveloper: "SQL Developer", microsoftsqlserver: "SQL Server",
  googlecloud: "Google Cloud", objectivec: "Objective-C", ie10: "Internet Explorer", css3: "CSS",
};
const HEX = { slack: "4A154B" };
const fullHex = (h) => (h.length === 3 ? h.split("").map((c) => c + c).join("") : h).toUpperCase();
const meta = JSON.parse(readFileSync(join(deviconDir, "devicon.json"), "utf8"));
let fromDi = 0;
const skipped = [];
for (const d of meta) {
  const key = KEY_FOR[d.name] ?? d.name;
  if (seen.has(d.name) || seen.has(norm(d.name)) || seen.has(key) || (d.altnames ?? []).some((a) => seen.has(norm(a)))) continue;
  const dir = join(deviconDir, "icons", d.name);
  if (!existsSync(dir)) continue;
  const files = readdirSync(dir);
  const pick = ["plain", "original", "line"].map((v) => `${d.name}-${v}.svg`).find((f) => files.includes(f));
  if (!pick) continue;
  const raw = readFileSync(join(dir, pick), "utf8");
  const m = raw.match(/<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>/);
  const body = m && sanitize(m[2]);
  if (!body) { skipped.push(d.name); continue; }
  const title = TITLE[d.name] ?? d.name.charAt(0).toUpperCase() + d.name.slice(1);
  const hex = HEX[d.name] ?? fullHex((d.color || "#333333").replace("#", ""));
  icons[key] = { t: title, h: hex, v: m[1], b: body, s: "di" };
  seen.add(key);
  fromDi++;
}

// Simple-icons paths are single <path> elements, but check them all the same.
for (const [key, icon] of Object.entries(icons)) {
  if (!sanitize(icon.b)) { delete icons[key]; skipped.push(key); }
}

const root = new URL("..", import.meta.url).pathname;
const gen = join(root, "src/generated");
mkdirSync(gen, { recursive: true });

const keys = Object.keys(icons).sort();
const sorted = Object.fromEntries(keys.map((k) => [k, icons[k]]));
writeFileSync(join(gen, "icons.json"), JSON.stringify(sorted));
writeFileSync(join(gen, "icon-index.json"), JSON.stringify(keys.map((k) => [k, icons[k].t, icons[k].h])));

console.log(`icons: ${keys.length} (simple-icons ${fromSi}, devicon ${fromDi}); skipped ${skipped.length}: ${skipped.join(" ")}`);
