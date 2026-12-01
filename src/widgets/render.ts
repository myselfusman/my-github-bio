import type { IconMap } from "@/icons/types";
import { palette, type Mode } from "@/themes";
import { getWidget } from "./registry";

export type RenderInput = {
  widget: string;
  options: unknown;
  theme: string;
  mode: Mode;
  accent?: string;
  animate?: boolean;
  days?: import("@/lib/contrib").Day[];
  repo?: import("@/lib/repo").RepoData;
};

/** Bad widget options; the message is shown to the user inside the error image. */
export class WidgetError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

/** Validate options for a widget. Throws WidgetError with a readable message. */
export function parseOptions(widget: string, options: unknown) {
  const def = getWidget(widget);
  if (!def) throw new WidgetError(`Unknown widget "${widget}"`, 404);
  const parsed = def.schema.safeParse(options ?? {});
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new WidgetError(`${issue.path.join(".") || "options"}: ${issue.message}`);
  }
  return { def, options: parsed.data };
}

/** Same call in the browser and on the server; only the icon source differs. */
export function renderWidget(input: RenderInput, icons: IconMap): string {
  const { def, options } = parseOptions(input.widget, input.options);
  return def.render(options, {
    mode: input.mode,
    p: palette(input.theme, input.mode, input.accent),
    icons,
    animate: input.animate ?? true,
    days: input.days,
    repo: input.repo,
  });
}
