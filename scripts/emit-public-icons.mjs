// Splits src/generated/icons.json into public/icons/<key>.json so the browser
// can load one icon at a time instead of the whole catalogue.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url).pathname;
const icons = JSON.parse(readFileSync(`${root}src/generated/icons.json`, "utf8"));
const out = `${root}public/icons`;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [key, icon] of Object.entries(icons)) {
  if (!/^[a-z0-9._-]+$/.test(key)) throw new Error(`bad icon key: ${key}`);
  writeFileSync(`${out}/${key}.json`, JSON.stringify(icon));
}
console.log(`public/icons: ${Object.keys(icons).length} files`);
