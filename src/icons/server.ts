import "server-only";
import catalogue from "@/generated/icons.json";
import { iconKey, type Icon, type IconMap } from "./types";

const ALL = catalogue as unknown as IconMap;

/** Resolve the icons a widget needs. Unknown keys are simply left out. */
export function loadIcons(keys: Iterable<string>): IconMap {
  const out: IconMap = {};
  for (const raw of keys) {
    const key = iconKey(raw);
    const icon: Icon | undefined = key ? ALL[key] : undefined;
    if (key && icon) out[key] = icon;
  }
  return out;
}

/** True if the catalogue has this exact key. */
export const hasIcon = (key: string) => key in ALL;
