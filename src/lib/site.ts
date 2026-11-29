/**
 * Public address of the site. Every snippet and README we generate points here,
 * whatever page the user is on (localhost, a preview deploy, …), so copied
 * links keep working. Set NEXT_PUBLIC_SITE_URL when a custom domain is added.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://my-github-bio.vercel.app").replace(/\/+$/, "");
