"use client";
import { useEffect, useState } from "react";
import { loadIcons } from "@/icons/client";
import { compose, type Item } from "@/lib/compose";
import { readme } from "@/lib/readme";
import { siteUrl } from "@/lib/site";
import { checks, profileFiles, zipFiles } from "@/lib/zip";
import { getWidget } from "@/widgets/registry";
import { parseOptions, renderWidget } from "@/widgets/render";
import { useProfile } from "@/store/profile";
import { Panel } from "./Panel";
import { Preview } from "./Preview";

function altFor(it: Item): string {
  const def = getWidget(it.widget);
  try {
    return def ? def.alt(def.schema.parse(it.options)) : it.widget;
  } catch {
    return it.widget;
  }
}

export function Builder() {
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState("");
  const cfg = useProfile((s) => s.cfg);
  const reset = useProfile((s) => s.reset);

  // Read the saved profile only in the browser, after the first paint, so the
  // server and client render the same HTML.
  useEffect(() => {
    Promise.resolve(useProfile.persist.rehydrate()).then(() => setReady(true));
  }, []);

  const flash = (text: string) => {
    setNote(text);
    setTimeout(() => setNote(""), 3000);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(readme(cfg, siteUrl(), altFor));
    flash("Copied. Paste it into README.md.");
  };

  const download = async () => {
    const items = compose(cfg).flatMap((b) => b.items).filter((it) => getWidget(it.widget)?.kind !== "dynamic");
    const keys = items.flatMap((it) => {
      const { def, options } = parseOptions(it.widget, it.options);
      return def.icons(options);
    });
    const icons = await loadIcons(keys);
    const draw = (it: Item, mode: "light" | "dark") =>
      renderWidget({ widget: it.widget, options: it.options, theme: cfg.theme, mode, accent: cfg.accent || undefined, animate: cfg.animate }, icons);
    const zip = zipFiles(profileFiles(cfg, draw, altFor, siteUrl()));
    const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: "application/zip" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${cfg.github || "my-github-bio"}-profile.zip` });
    a.click();
    URL.revokeObjectURL(url);
    flash("Downloaded. Open SETUP.md inside the ZIP for the next steps.");
  };

  const count = compose(cfg).length;
  const warnings = ready ? checks(cfg) : [];
  return (
    <div className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-7 px-8 pb-12">
      <section aria-label="Your README, live" className="flex min-w-0 flex-[999_1_640px] flex-col gap-3.5 lg:sticky lg:top-4">
        {ready ? <Preview /> : <div className="box h-[520px]" aria-busy="true" />}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-go flex-[2]" onClick={copy} disabled={!ready || count === 0}>Copy README</button>
          <button type="button" className="btn flex-1" onClick={download} disabled={!ready || count === 0}>Download ZIP</button>
        </div>
        <button
          type="button"
          className="self-start text-sm font-semibold text-red-700 underline-offset-2 hover:underline"
          onClick={() => {
            if (window.confirm("Start over? Everything you have filled in will be cleared.")) {
              reset();
              flash("Cleared. Start again from the You section.");
            }
          }}
        >
          Start over
        </button>
        <p className="m-0 text-sm text-[var(--muted)]" role="status">
          {note || `${count} widgets, light and dark. Copy keeps the images on this site; the ZIP puts them in your own repository.`}
        </p>
        {warnings.length > 0 && (
          <ul className="m-0 list-none rounded-lg border-2 border-amber-600 bg-amber-50 p-3 text-sm text-amber-900">
            {warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        )}
      </section>
      <aside aria-label="Build your profile" className="flex-[1_1_400px] max-w-[470px]">
        {ready ? <Panel /> : <div className="box h-[600px]" aria-busy="true" />}
      </aside>
    </div>
  );
}
