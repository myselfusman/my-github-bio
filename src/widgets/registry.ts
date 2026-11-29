import button from "./button";
import footer from "./footer";
import header from "./header";
import numbers from "./numbers";
import section from "./section";
import stack from "./stack";
import type { WidgetDef } from "./types";

export const WIDGETS = [header, section, numbers, stack, button, footer] as unknown as WidgetDef[];

const BY_ID = new Map(WIDGETS.map((w) => [w.id, w]));
export const getWidget = (id: string) => BY_ID.get(id);
export const WIDGET_IDS = WIDGETS.map((w) => w.id);
