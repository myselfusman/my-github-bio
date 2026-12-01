import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";

/** Largest encoded option string we accept, before and after inflating. */
export const MAX_ENCODED = 6000;
/** Largest option JSON we accept after inflating, so a tiny URL cannot expand into a huge payload. */
export const MAX_JSON = 40_000;

function toB64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Options → short URL-safe string (deflate + base64url). */
export function encodeOptions(options: unknown): string {
  return toB64Url(deflateSync(strToU8(JSON.stringify(options)), { level: 9 }));
}

/** URL string → options. Throws on anything malformed or oversized. */
export function decodeOptions(s: string): unknown {
  if (s.length > MAX_ENCODED || !/^[A-Za-z0-9_-]*$/.test(s)) throw new Error("Bad options string");
  if (!s) return {};
  // Cap the inflated size so a tiny "zip bomb" cannot eat memory.
  const raw = inflateSync(fromB64Url(s), { out: new Uint8Array(MAX_JSON) });
  const json = strFromU8(raw);
  if (json.length >= MAX_JSON) throw new Error("Options too large");
  return JSON.parse(json);
}
