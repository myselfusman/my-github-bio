import type { NextConfig } from "next";

/** Headers for every response; the CSP itself is set per request in src/proxy.ts. */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  // No cacheComponents/partial prerendering: pages render per request so every
  // script gets the CSP nonce from src/proxy.ts (a static shell would not).
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // One file per icon; the content only changes when the catalogue is rebuilt.
      { source: "/icons/:key", headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800" }] },
    ];
  },
};

export default nextConfig;
