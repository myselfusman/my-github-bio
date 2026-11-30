import type { z } from "zod";
import type { IconMap } from "@/icons/types";
import type { Mode, Palette } from "@/themes";

export type RenderCtx = {
  mode: Mode;
  p: Palette;
  icons: IconMap;
  /** false renders the static (reduced-motion) variant. */
  animate: boolean;
  /** GitHub data for dynamic widgets (contribution days). */
  days?: import("@/lib/contrib").Day[];
  /** Repository facts for the repo card. */
  repo?: import("@/lib/repo").RepoData;
};

export type WidgetCategory = "intro" | "skills" | "contact" | "stats" | "story" | "layout";

export interface WidgetDef<S extends z.ZodType = z.ZodType> {
  id: string;
  name: string;
  description: string;
  category: WidgetCategory;
  /** static widgets need no GitHub data; dynamic ones fetch it server-side. */
  kind: "static" | "dynamic";
  /** What a dynamic widget reads from GitHub (default: the contribution graph). */
  source?: "contributions" | "repo";
  schema: S;
  /** Icon keys the options refer to, so callers can load just those. */
  icons(o: z.output<S>): string[];
  /** Short accessible description used for alt text and aria-label. */
  alt(o: z.output<S>): string;
  /** Pure function: same input, same SVG. Runs in the browser and on the server. */
  render(o: z.output<S>, ctx: RenderCtx): string;
}

/** Helper that keeps the schema's type flowing into render(). */
export const defineWidget = <S extends z.ZodType>(w: WidgetDef<S>) => w;
