"use client";
import { useEffect, useState } from "react";
import { compose } from "@/lib/compose";
import { readme } from "@/lib/readme";
import { SITE_URL } from "@/lib/site";
import { getWidget } from "@/widgets/registry";
import { useProfile } from "@/store/profile";
import { Panel } from "./Panel";
import { Preview } from "./Preview";

export function Builder() {
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const cfg = useProfile((s) => s.cfg);

  // Read the saved profile only in the browser, after the first paint, so the
  // server and client render the same HTML.
  useEffect(() => {
    Promise.resolve(useProfile.persist.rehydrate()).then(() => setReady(true));
  }, []);

  const copy = async () => {
    const md = readme(cfg, SITE_URL, (it) => {
      const def = getWidget(it.widget);
      try {
        return def ? def.alt(def.schema.parse(it.options)) : it.widget;
      } catch {
        return it.widget;
      }
    });
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const count = compose(cfg).length;
  return (
    <div className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-7 px-8 pb-12">
      <section aria-label="Your README, live" className="flex min-w-0 flex-[999_1_640px] flex-col gap-3.5 lg:sticky lg:top-4">
        {ready ? <Preview /> : <div className="box h-[520px]" aria-busy="true" />}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-go flex-[2]" onClick={copy} disabled={!ready || count === 0}>
            {copied ? "Copied. Paste it into README.md" : "Copy README"}
          </button>
          <button type="button" className="btn flex-1" disabled title="Coming soon">Download ZIP</button>
        </div>
        <p className="m-0 text-sm text-[var(--muted)]" role="status">
          {count} widgets, light and dark. Paste into the README.md of the repository named after your username.
        </p>
      </section>
      <aside aria-label="Build your profile" className="flex-[1_1_400px] max-w-[470px]">
        {ready ? <Panel /> : <div className="box h-[600px]" aria-busy="true" />}
      </aside>
    </div>
  );
}
