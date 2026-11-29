"use client";
import { iconKey, type Icon, type IconMap } from "./types";

const cache = new Map<string, Promise<Icon | null>>();

function fetchIcon(key: string): Promise<Icon | null> {
  let p = cache.get(key);
  if (!p) {
    p = fetch(`/icons/${key}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Icon>) : null))
      .catch(() => null);
    cache.set(key, p);
  }
  return p;
}

/** Browser-side twin of `loadIcons`: fetches only the icons in use. */
export async function loadIcons(keys: Iterable<string>): Promise<IconMap> {
  const wanted = [...new Set([...keys].map(iconKey).filter((k): k is string => !!k))];
  const got = await Promise.all(wanted.map(fetchIcon));
  const out: IconMap = {};
  wanted.forEach((k, i) => {
    const icon = got[i];
    if (icon) out[k] = icon;
  });
  return out;
}
