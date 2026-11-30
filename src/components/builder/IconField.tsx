"use client";
import { useEffect, useMemo, useState } from "react";
import { loadIcons } from "@/icons/client";
import { loadIndex } from "@/icons/index-client";
import { searchIcons, type IndexRow } from "@/icons/search";
import type { IconMap } from "@/icons/types";
import { tileSrc } from "./StackPicker";

/**
 * One icon, picked by typing: suggestions appear as you type, the chosen icon is
 * shown next to the box, and anything we don't have falls back to initials.
 */
export function IconField({ id, value, onChange, fallbackNote }: { id: string; value: string; onChange: (key: string) => void; fallbackNote: string }) {
  const [index, setIndex] = useState<IndexRow[]>([]);
  const [q, setQ] = useState(value);
  const [open, setOpen] = useState(false);
  const [icons, setIcons] = useState<IconMap>({});
  useEffect(() => {
    loadIndex().then(setIndex);
  }, []);
  const results = useMemo(() => (open ? searchIcons(index, q, 6) : []), [index, q, open]);
  const chosen = index.find((r) => r[0] === value);
  useEffect(() => {
    const keys = [...results.map((r) => r[0]), ...(chosen ? [chosen[0]] : [])];
    if (keys.length) loadIcons(keys).then((m) => setIcons((old) => ({ ...old, ...m })));
  }, [results, chosen]);

  const pick = (row: IndexRow) => {
    onChange(row[0]);
    setQ(row[1]);
    setOpen(false);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        {chosen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tileSrc(icons, chosen[0], chosen[2])} alt={chosen[1]} width={36} height={36} />
        ) : (
          <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-[11px] text-slate-500">Aa</span>
        )}
        <input
          id={id}
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          className="in !h-[38px] text-sm"
          placeholder="Search: coursera, aws, python…"
          value={q}
          autoComplete="off"
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            if (!e.target.value) onChange("");
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) {
              e.preventDefault();
              pick(results[0]);
            }
          }}
        />
      </div>
      {results.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute right-0 left-11 z-10 m-0 mt-1 list-none rounded-lg border-2 border-[var(--ink)] bg-white p-1 shadow-lg">
          {results.map((r) => (
            <li key={r[0]} role="option" aria-selected={r[0] === value}>
              <button type="button" className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-100" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(r)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tileSrc(icons, r[0], r[2])} alt="" width={22} height={22} />
                {r[1]}
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && q && index.length > 0 && results.length === 0 && <p className="m-0 mt-1 text-[12px] text-[var(--muted)]">Not in our list. {fallbackNote}</p>}
    </div>
  );
}
