import { esc } from "./svg";

/** Headers for every SVG we serve. The CSP stops scripts even if one slipped in. */
const SVG_HEADERS = {
  "Content-Type": "image/svg+xml; charset=utf-8",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "cross-origin",
};

/** Cache-Control values; GitHub-backed widgets refresh more often than pure ones. */
export const CACHE = {
  /** Output depends only on the URL, so it can live long on the CDN. */
  static: "public, max-age=3600, s-maxage=2592000, stale-while-revalidate=604800",
  github: "public, max-age=1800, s-maxage=14400, stale-while-revalidate=86400",
  error: "public, max-age=60, s-maxage=60",
  none: "no-store",
} as const;

/** An SVG response with the safety headers and the given cache policy. */
export function svgResponse(svg: string, cache: string, status = 200, extra: Record<string, string> = {}) {
  return new Response(svg, { status, headers: { ...SVG_HEADERS, "Cache-Control": cache, ...extra } });
}

/**
 * Errors are drawn as an image, because GitHub shows a broken-image icon for
 * non-200 responses and the user would never see the reason.
 */
export function errorSvg(message: string): string {
  const msg = esc(message.slice(0, 120));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="72" viewBox="0 0 600 72" role="img" aria-label="${msg}"><rect x="0.5" y="0.5" width="599" height="71" rx="10" fill="#161b22" stroke="#f85149"/><text x="20" y="31" font-family="Consolas,monospace" font-size="14" font-weight="700" fill="#f85149">widget error</text><text x="20" y="53" font-family="Consolas,monospace" font-size="13" fill="#e6edf3">${msg}</text></svg>`;
}
