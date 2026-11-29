import button from "./button";
import footer from "./footer";
import garden from "./garden";
import header from "./header";
import numbers from "./numbers";
import section from "./section";
import snake from "./snake";
import stack from "./stack";
import stats from "./stats";
import worldmap from "./worldmap";
import type { WidgetDef } from "./types";

export const WIDGETS = [header, section, numbers, stack, button, footer, stats, snake, garden, worldmap] as unknown as WidgetDef[];

const BY_ID = new Map(WIDGETS.map((w) => [w.id, w]));
export const getWidget = (id: string) => BY_ID.get(id);
export const WIDGET_IDS = WIDGETS.map((w) => w.id);
