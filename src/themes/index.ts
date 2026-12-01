import { z } from "zod";

/** Colour tokens every widget draws with. Values are 6-digit hex with `#`. */
export type Palette = {
  bg: string; // page-level background of the widget
  panel: string; // raised surfaces: cards, tiles, window chrome
  line: string; // borders and dividers
  text: string; // primary text
  muted: string; // secondary text, still readable (>= 4.5:1 on bg)
  accent: string; // brand colour of the theme
  accent2: string; // second accent for highlights and glows
  ok: string; // status dots, "open to work"
  prompt: string; // terminal user@host
  path: string; // terminal ~ path
};

export type Mode = "light" | "dark";
export type ThemeDef = { id: string; name: string; light: Palette; dark: Palette };

const GITHUB_DARK: Palette = {
  bg: "#0d1117", panel: "#161b22", line: "#30363d", text: "#e6edf3", muted: "#c9d1d9",
  accent: "#58a6ff", accent2: "#bc8cff", ok: "#3fb950", prompt: "#3fb950", path: "#58a6ff",
};
const GITHUB_LIGHT: Palette = {
  bg: "#ffffff", panel: "#f6f8fa", line: "#d0d7de", text: "#1f2328", muted: "#59636e",
  accent: "#0969da", accent2: "#8250df", ok: "#1a7f37", prompt: "#1a7f37", path: "#0969da",
};

export const THEMES: ThemeDef[] = [
  {
    id: "midnight",
    name: "Midnight",
    dark: { ...GITHUB_DARK, bg: "#0b111c", panel: "#0d1117", accent: "#22d3ee", accent2: "#8b5cf6" },
    light: { ...GITHUB_LIGHT, accent: "#0e7490", accent2: "#6d28d9" },
  },
  { id: "github", name: "GitHub", dark: GITHUB_DARK, light: GITHUB_LIGHT },
  {
    id: "dracula",
    name: "Dracula",
    dark: {
      bg: "#282a36", panel: "#21222c", line: "#44475a", text: "#f8f8f2", muted: "#d6d6e6",
      accent: "#bd93f9", accent2: "#ff79c6", ok: "#50fa7b", prompt: "#50fa7b", path: "#8be9fd",
    },
    light: {
      bg: "#fffbeb", panel: "#f5f0dc", line: "#dcd6bd", text: "#1f1f1f", muted: "#55524a",
      accent: "#644ac9", accent2: "#a3144d", ok: "#14710a", prompt: "#14710a", path: "#036a96",
    },
  },
  {
    id: "nord",
    name: "Nord",
    dark: {
      bg: "#2e3440", panel: "#3b4252", line: "#4c566a", text: "#eceff4", muted: "#d8dee9",
      accent: "#88c0d0", accent2: "#b48ead", ok: "#a3be8c", prompt: "#a3be8c", path: "#81a1c1",
    },
    light: {
      bg: "#eceff4", panel: "#e5e9f0", line: "#cfd5df", text: "#2e3440", muted: "#4c566a",
      accent: "#3e6b80", accent2: "#7d5a77", ok: "#4f6b3a", prompt: "#4f6b3a", path: "#3b5a87",
    },
  },
  {
    id: "gruvbox",
    name: "Gruvbox",
    dark: {
      bg: "#282828", panel: "#32302f", line: "#504945", text: "#ebdbb2", muted: "#d5c4a1",
      accent: "#fabd2f", accent2: "#fe8019", ok: "#b8bb26", prompt: "#b8bb26", path: "#83a598",
    },
    light: {
      bg: "#fbf1c7", panel: "#f2e5bc", line: "#d5c4a1", text: "#3c3836", muted: "#504945",
      accent: "#9d6305", accent2: "#af3a03", ok: "#79740e", prompt: "#79740e", path: "#076678",
    },
  },
  {
    id: "paper",
    name: "Paper",
    dark: {
      bg: "#1a1a1a", panel: "#222222", line: "#3a3a3a", text: "#f2f2f2", muted: "#cfcfcf",
      accent: "#f2f2f2", accent2: "#9a9a9a", ok: "#7bc47f", prompt: "#cfcfcf", path: "#f2f2f2",
    },
    light: {
      bg: "#ffffff", panel: "#f4f4f4", line: "#dddddd", text: "#111111", muted: "#4a4a4a",
      accent: "#111111", accent2: "#666666", ok: "#2e7d32", prompt: "#4a4a4a", path: "#111111",
    },
  },
];

export const THEME_IDS = THEMES.map((t) => t.id) as [string, ...string[]];
export const themeId = z.enum(THEME_IDS).default("midnight");
export const mode = z.enum(["light", "dark"]).default("dark");

/** A user-chosen accent overrides the preset's accent in both modes. */
export const hex = z
  .string()
  .regex(/^#?[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour like #22d3ee")
  .transform((v) => (v.startsWith("#") ? v : `#${v}`).toLowerCase());

/** The colours for a theme in light or dark mode, with the user's accent if they set one. */
export function palette(id: string, m: Mode, accent?: string): Palette {
  const def = THEMES.find((t) => t.id === id) ?? THEMES[0];
  const p = def[m];
  return accent ? { ...p, accent } : p;
}

// ---- contrast (WCAG 2.x), used by the export checks

function lum(hexColour: string): number {
  const v = parseInt(hexColour.slice(1), 16);
  const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** WCAG contrast ratio between two hex colours, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** White or near-black, whichever reads better on `bg`. */
export function onColour(bg: string): string {
  return contrast(bg, "#ffffff") >= contrast(bg, "#111111") ? "#ffffff" : "#111111";
}
