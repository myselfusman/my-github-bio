import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/site";

const sans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["500", "600"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["500", "700"] });

const description =
  "Build a GitHub profile README in minutes. Pick widgets, fill in your details or import them from GitHub, and copy a profile that looks right in light and dark. Free, open source, no sign-in.";

export const metadata: Metadata = {
  // Absolute URLs for the share image; Vercel's production address, or localhost in dev.
  metadataBase: new URL(siteUrl() || "http://localhost:3000"),
  title: "My GitHub Bio: make your GitHub profile README in minutes",
  description,
  applicationName: "My GitHub Bio",
  keywords: ["GitHub profile README", "README generator", "GitHub stats", "contribution snake", "developer portfolio"],
  openGraph: {
    type: "website",
    title: "My GitHub Bio",
    description,
    siteName: "My GitHub Bio",
  },
  twitter: { card: "summary_large_image", title: "My GitHub Bio", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${grotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}
