/**
 * Public address put into every snippet and README we generate.
 *
 * Nothing is hard-coded: on Vercel it is the project's production address,
 * which Vercel provides at build time (and which becomes the custom domain once
 * one is attached). NEXT_PUBLIC_SITE_URL overrides it if ever needed. Without
 * either (local dev), it is the address the builder is open on.
 */
export function siteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;
  if (env) return (/^https?:\/\//.test(env) ? env : `https://${env}`).replace(/\/+$/, "");
  return typeof window === "undefined" ? "" : window.location.origin;
}
