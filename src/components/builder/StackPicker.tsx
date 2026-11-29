"use client";
import { useEffect, useMemo, useState } from "react";
import { loadIcons } from "@/icons/client";
import { searchIcons, type IndexRow } from "@/icons/search";
import type { IconMap } from "@/icons/types";
import { onColour } from "@/themes";
import { useDragList } from "./useDragList";

type Item = { icon: string; label: string };
let indexPromise: Promise<IndexRow[]> | null = null;
const loadIndex = () => (indexPromise ??= fetch("/icon-index.json").then((r) => r.json() as Promise<IndexRow[]>));

/** A brand tile as an <img>; the body was sanitised when the catalogue was built. */
function tileSrc(icons: IconMap, key: string, hex: string): string {
  const ic = icons[key];
  const bg = `#${hex}`;
  const glyph = ic ? `<svg x="10" y="10" width="28" height="28" viewBox="${ic.v}"><g fill="${onColour(bg)}">${ic.b}</g></svg>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect x=".5" y=".5" width="47" height="47" rx="11" fill="${bg}" stroke="#94a3b8"/>${glyph}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function StackPicker({ items, onChange, max = 21 }: { items: Item[]; onChange: (next: Item[]) => void; max?: number }) {
  const [index, setIndex] = useState<IndexRow[]>([]);
  const [q, setQ] = useState("");
  const [icons, setIcons] = useState<IconMap>({});
  useEffect(() => {
    loadIndex().then(setIndex);
  }, []);

  const results = useMemo(() => searchIcons(index, q, 16), [index, q]);
  useEffect(() => {
    if (results.length) loadIcons(results.map((r) => r[0])).then((m) => setIcons((old) => ({ ...old, ...m })));
  }, [results]);

  const picked = new Set(items.map((i) => i.icon));
  const toggle = ([key, title]: IndexRow) =>
    onChange(picked.has(key) ? items.filter((i) => i.icon !== key) : items.length < max ? [...items, { icon: key, label: title.slice(0, 14) }] : items);
  const drag = useDragList(items, onChange);
  const move = (i: number, d: -1 | 1) => drag.move(i, i + d);

  return (
    <>
      <p className="m-0 text-[13px] text-[var(--muted)]">Drag the chips to reorder, or use ‹ ›.</p>
      <ol className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Picked, in order">
        {items.map((s, i) => (
          <li key={s.icon} {...drag.item(i)} className={`chip chip-on !gap-1 !pr-1 cursor-grab ${drag.over === i ? "outline-2 outline-dashed outline-[var(--go)]" : ""}`}>
            <span className="inline-flex size-5 items-center justify-center rounded bg-[var(--ink)] text-[11px] text-[var(--leaf)]">{i + 1}</span>
            <span className="px-1">{s.label}</span>
            <button type="button" aria-label={`Move ${s.label} earlier`} disabled={i === 0} className="px-1 disabled:opacity-30" onClick={() => move(i, -1)}>‹</button>
            <button type="button" aria-label={`Move ${s.label} later`} disabled={i === items.length - 1} className="px-1 disabled:opacity-30" onClick={() => move(i, 1)}>›</button>
            <button type="button" aria-label={`Remove ${s.label}`} className="px-1 text-base" onClick={() => onChange(items.filter((_, j) => j !== i))}>×</button>
          </li>
        ))}
      </ol>
      <div>
        <label className="lbl" htmlFor="icon-q">Add from {index.length ? index.length.toLocaleString("en") : "3,676"} icons</label>
        <input id="icon-q" className="in" type="search" autoComplete="off" placeholder="docker, figma, upwork, k8s…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {q && (
        <ul className="m-0 grid list-none grid-cols-4 gap-2 p-0" aria-label="Search results">
          {results.length === 0 && <li className="col-span-4 text-[13px] text-[var(--muted)]">No icon called “{q}”. Try a shorter name.</li>}
          {results.map((r) => (
            <li key={r[0]}>
              <label className="pick !p-1.5 text-center">
                <input type="checkbox" checked={picked.has(r[0])} onChange={() => toggle(r)} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tileSrc(icons, r[0], r[2])} alt="" width={40} height={40} className="mx-auto block" />
                <span className="mt-1 block truncate text-xs font-semibold">{r[1]}</span>
                <span className="tick" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
