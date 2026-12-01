"use client";
import { useEffect, useRef, useState } from "react";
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

/** The whole builder page: live preview with Copy and Download on the left, the settings panel on the right. */
export function Builder() {
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState("");
  const cfg = useProfile((s) => s.cfg);
  const example = useProfile((s) => s.example);
  const reset = useProfile((s) => s.reset);
  const dialog = useRef<HTMLDialogElement>(null);

  // Read the saved profile only in the browser, after the first paint, so the
  // server and client render the same HTML.
  useEffect(() => {
    Promise.resolve(useProfile.persist.rehydrate()).then(() => setReady(true));
  }, []);

  const flash = (text: string) => {
    setNote(text);
    setTimeout(() => setNote(""), 3000);
  };

  // The example is someone else's profile: nudge people to add their own before taking it.
  const blocked = () => {
    if (!example) return false;
    dialog.current?.showModal();
    return true;
  };

  const startMine = (clear: boolean) => {
    dialog.current?.close();
    if (clear) reset();
    const you = document.getElementById("sec-you");
    you?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("gh")?.focus({ preventScroll: true });
  };

  const copy = async () => {
    if (blocked()) return;
    await navigator.clipboard.writeText(readme(cfg, siteUrl(), altFor));
    flash("Copied. Paste it into README.md.");
  };

  const download = async () => {
    if (blocked()) return;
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
    <div className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-7 px-4 pb-12 sm:px-8">
      <section aria-label="Your README, live" className="flex min-w-0 flex-[999_1_640px] flex-col gap-3.5 min-[1132px]:sticky min-[1132px]:top-4">
        {ready ? <Preview /> : <div className="box h-[520px]" aria-busy="true" />}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-go flex-[2]" onClick={copy} disabled={!ready || count === 0}>Copy README</button>
          <button type="button" className="btn flex-1" onClick={download} disabled={!ready || count === 0}>Download ZIP</button>
        </div>
        <p className="m-0 text-sm text-[var(--muted)]" role="status">
          {note || `${count} widgets, light and dark. Copy keeps the images on this site; the ZIP puts them in your own repository.`}
        </p>
        {ready && example && (
          <p role="note" className="m-0 rounded-lg border-2 border-rose-300 bg-rose-50 p-3 text-sm text-rose-900">
            You are looking at an example profile. Put in your GitHub username and press Import, or type your own name, to make it yours.
          </p>
        )}
        {warnings.length > 0 && !example && (
          <ul className="m-0 list-none rounded-lg border-2 border-amber-600 bg-amber-50 p-3 text-sm text-amber-900">
            {warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        )}
      </section>
      <dialog ref={dialog} aria-labelledby="ex-title" className="m-auto max-w-[440px] rounded-2xl border-2 border-[var(--ink)] p-0 shadow-[6px_6px_0_var(--ink)] backdrop:bg-black/50">
        <div className="flex flex-col gap-3 p-6">
          <h2 id="ex-title" className="m-0 font-display text-xl font-bold">This is just an example</h2>
          <p className="m-0 text-[15px] text-[var(--muted)]">
            It shows what My GitHub Bio can do, using someone else&apos;s profile. Add your own info first, then copy or download your README.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn btn-go flex-1" onClick={() => startMine(true)}>Start with my info</button>
            <button type="button" className="btn flex-1" onClick={() => startMine(false)}>Edit this example</button>
          </div>
          <button type="button" className="self-center text-sm text-[var(--muted)] underline" onClick={() => dialog.current?.close()}>Keep looking</button>
        </div>
      </dialog>
      <aside aria-label="Build your profile" className="min-w-0 flex-[1_1_400px] min-[1132px]:max-w-[470px]">
        {ready ? <Panel /> : <div className="box h-[600px]" aria-busy="true" />}
      </aside>
    </div>
  );
}
