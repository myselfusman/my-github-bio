import type { NextRequest } from "next/server";
import { loadIcons } from "@/icons/server";
import { decodeOptions } from "@/lib/encode";
import { CACHE, errorSvg, svgResponse } from "@/lib/http";
import { clientIp, limit } from "@/lib/ratelimit";
import { hex, mode as modeSchema, themeId } from "@/themes";
import { parseOptions, renderWidget, WidgetError } from "@/widgets/render";

export const maxDuration = 10;

/**
 * GET /api/w/<widget>?o=<encoded options>&theme=midnight&mode=dark&accent=22d3ee&static=1
 *
 * Only these five query keys are read; anything else is ignored. The response
 * depends on nothing but the URL, so the CDN can cache it for a long time.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/w/[id]">) {
  const { id } = await ctx.params;
  const q = req.nextUrl.searchParams;

  const rl = await limit("widget", clientIp(req.headers));
  if (!rl.ok) {
    return svgResponse(errorSvg("Too many requests. Try again in a minute."), CACHE.none, 429, {
      "Retry-After": String(Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000))),
    });
  }

  try {
    const theme = themeId.safeParse(q.get("theme") ?? undefined);
    const mode = modeSchema.safeParse(q.get("mode") ?? undefined);
    if (!theme.success) throw new WidgetError("Unknown theme");
    if (!mode.success) throw new WidgetError("mode must be light or dark");
    const accentRaw = q.get("accent");
    const accent = accentRaw ? hex.safeParse(accentRaw) : null;
    if (accent && !accent.success) throw new WidgetError("accent must be a 6-digit hex colour");

    let raw: unknown;
    try {
      raw = decodeOptions(q.get("o") ?? "");
    } catch {
      throw new WidgetError("Options could not be read. Copy the snippet again from the builder.");
    }

    const { def, options } = parseOptions(id, raw);
    const icons = loadIcons(def.icons(options));
    const svg = renderWidget(
      { widget: id, options, theme: theme.data, mode: mode.data, accent: accent?.data, animate: q.get("static") !== "1" },
      icons,
    );
    return svgResponse(svg, CACHE.static);
  } catch (e) {
    const message = e instanceof WidgetError ? e.message : "Something went wrong while drawing this widget.";
    if (!(e instanceof WidgetError)) console.error("widget render failed", id, e);
    return svgResponse(errorSvg(message), CACHE.error);
  }
}
