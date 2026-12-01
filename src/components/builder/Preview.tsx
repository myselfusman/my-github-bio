"use client";
import { useEffect, useMemo, useState } from "react";
import { loadIcons } from "@/icons/client";
import type { IconMap } from "@/icons/types";
import { compose, type Item } from "@/lib/compose";
import type { Mode } from "@/themes";
import { widgetUrl } from "@/lib/readme";
import { getWidget } from "@/widgets/registry";
import { parseOptions, renderWidget } from "@/widgets/render";
import { useProfile } from "@/store/profile";
import { SECTION_FOR } from "./Panel";

function iconKeys(items: Item[]): string[] {
  return items.flatMap((it) => {
    try {
      const { def, options } = parseOptions(it.widget, it.options);
      return def.icons(options);
    } catch {
      return [];
    }
  });
}

/** The README as GitHub would show it, in light or dark. Clicking a widget jumps to its settings. */
export function Preview() {
  const cfg = useProfile((s) => s.cfg);
  const justAdded = useProfile((s) => s.justAdded);
  const [mode, setMode] = useState<Mode>("dark");
  const blocks = useMemo(() => compose(cfg), [cfg]);
  const keys = useMemo(() => [...new Set(iconKeys(blocks.flatMap((b) => b.items)))].sort().join(","), [blocks]);
  const [icons, setIcons] = useState<IconMap>({});

  useEffect(() => {
    let live = true;
    loadIcons(keys ? keys.split(",") : []).then((m) => live && setIcons(m));
    return () => {
      live = false;
    };
  }, [keys]);

  const draw = (it: Item) => {
    // Live widgets need GitHub data, so the preview asks this site's API for them.
    if (getWidget(it.widget)?.kind === "dynamic") return { src: widgetUrl("", cfg, it, mode) };
    try {
      const svg = renderWidget({ widget: it.widget, options: it.options, theme: cfg.theme, mode, accent: cfg.accent || undefined, animate: cfg.animate }, icons);
      return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Could not draw this widget" };
    }
  };

  const dark = mode === "dark";
  return (
    <div className="box overflow-hidden">
      <div className="bar" style={{ margin: "-2px -2px 0" }}>
        <span className="min-w-0 truncate">{cfg.github || "you"} / README.md</span>
        <span role="group" aria-label="Preview theme" className="ml-auto flex shrink-0 overflow-hidden rounded-md border border-slate-500">
          {(["dark", "light"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`h-7 px-3 text-xs font-semibold capitalize ${mode === m ? "bg-[var(--leaf)] text-[var(--ink)]" : "text-slate-200"}`}
            >
              {m}
            </button>
          ))}
        </span>
      </div>
      <div className="flex flex-col gap-3 p-5" style={{ background: dark ? "#0d1117" : "#ffffff" }}>
        {blocks.length === 0 && (
          <p className={`rounded-xl border-2 border-dashed p-8 text-center ${dark ? "border-slate-600 text-slate-300" : "border-slate-300 text-slate-600"}`}>
            Switch on a widget on the right and it appears here.
          </p>
        )}
        {blocks.map((b) => (
          <button
            type="button"
            key={b.key}
            aria-label={`Edit ${b.key}`}
            title="Click to edit"
            onClick={() => {
              const el = document.getElementById(SECTION_FOR[b.key]);
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
              el?.focus({ preventScroll: true });
            }}
            className={`relative block w-full cursor-pointer rounded-2xl text-left hover:outline-2 hover:outline-offset-4 hover:outline-dashed hover:outline-slate-500 ${b.inline ? "flex flex-wrap justify-center gap-0.5" : b.grid ? "grid grid-cols-2 gap-3" : ""} ${justAdded === b.key ? "outline-[3px] outline-offset-4 outline-[var(--leaf)] outline" : ""}`}
          >
            {justAdded === b.key && (
              <span className="absolute -top-5 right-2 z-10 rounded-md border-2 border-[var(--ink)] bg-[var(--leaf)] px-2 font-mono text-xs font-semibold">just added</span>
            )}
            {b.items.map((it, i) => {
              const r = draw(it);
              if ("error" in r) return <p key={i} className="rounded-lg border-2 border-red-500 p-3 text-sm text-red-300">{r.error}</p>;
              // eslint-disable-next-line @next/next/no-img-element
              return <img key={i} src={r.src} alt="" className={b.inline ? "h-[46px] w-auto" : "w-full"} />;
            })}
          </button>
        ))}
      </div>
    </div>
  );
}
