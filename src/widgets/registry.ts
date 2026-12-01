import button from "./button";
import certs from "./certs";
import city from "./city";
import footer from "./footer";
import garden from "./garden";
import header from "./header";
import numbers from "./numbers";
import repo from "./repo";
import section from "./section";
import snake from "./snake";
import stack from "./stack";
import stats from "./stats";
import timeline from "./timeline";
import worldmap from "./worldmap";
import type { WidgetDef } from "./types";

/** Every widget the site can draw, used by the API route and the builder. */
export const WIDGETS = [header, section, numbers, stack, button, footer, stats, snake, garden, worldmap, certs, timeline, city, repo] as unknown as WidgetDef[];

const BY_ID = new Map(WIDGETS.map((w) => [w.id, w]));
/** Look a widget up by its id; undefined if there is none. */
export const getWidget = (id: string) => BY_ID.get(id);
export const WIDGET_IDS = WIDGETS.map((w) => w.id);
