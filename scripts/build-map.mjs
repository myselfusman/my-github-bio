// Builds the world map data from Natural Earth (public domain).
//
//   node scripts/build-map.mjs <ne_50m_admin_0_countries.geojson>
//
// Reads data/geo/ne_110m_land.geojson for the land dots. Writes
// src/generated/world.json: { w, h, step, dots: [[x, y]...], countries: { CC: [name, x, y] } }
// in map pixels (equirectangular, latitude 80 to -58, no Antarctica).
import { readFileSync, writeFileSync } from "node:fs";

const W = 1160, H = 520, STEP = 10, TOP = 80, BOT = -58;
const px = (lon, lat) => [Math.round(((lon + 180) / 360) * W), Math.round(((TOP - lat) / (TOP - BOT)) * H)];
const root = new URL("..", import.meta.url).pathname;

const inside = (lon, lat, ring) => {
  let ok = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) ok = !ok;
  }
  return ok;
};

const land = JSON.parse(readFileSync(`${root}data/geo/ne_110m_land.geojson`, "utf8"));
const rings = land.features.flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map((p) => p[0])));
const boxes = rings.map((r) => {
  const xs = r.map((c) => c[0]), ys = r.map((c) => c[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), r];
});
const dots = [];
for (let y = STEP / 2; y < H; y += STEP)
  for (let x = STEP / 2; x < W; x += STEP) {
    const lon = (x / W) * 360 - 180, lat = TOP - (y / H) * (TOP - BOT);
    if (boxes.some(([a, b, c, d, r]) => lon >= a && lon <= b && lat >= c && lat <= d && inside(lon, lat, r))) dots.push([x, y]);
  }

const src = JSON.parse(readFileSync(process.argv[2], "utf8"));
// Some codes appear twice (e.g. AU for Australia and the Ashmore and Cartier
// Islands); keep the feature with the most people.
const countries = {};
const pop = {};
for (const f of src.features) {
  const p = f.properties;
  const code = p.ISO_A2_EH && p.ISO_A2_EH !== "-99" ? p.ISO_A2_EH : p.ISO_A2;
  if (!code || code === "-99" || !/^[A-Z]{2}$/.test(code) || p.LABEL_Y < BOT) continue;
  if ((pop[code] ?? -1) >= (p.POP_EST ?? 0)) continue;
  pop[code] = p.POP_EST ?? 0;
  countries[code] = [p.NAME, ...px(p.LABEL_X, p.LABEL_Y)];
}
writeFileSync(`${root}src/generated/world.json`, JSON.stringify({ w: W, h: H, step: STEP, dots, countries }));
console.log(`world.json: ${dots.length} dots, ${Object.keys(countries).length} countries`);
