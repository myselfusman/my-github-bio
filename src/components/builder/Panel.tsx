"use client";
import { useState, type ReactNode } from "react";
import type { Imported } from "@/lib/github";
import { BLOCKS, type BlockKey, type Config } from "@/lib/config";
import { THEMES } from "@/themes";
import { LOOKS } from "@/widgets/shared";
import { useProfile } from "@/store/profile";

const NAMES: Record<BlockKey, [string, string]> = {
  header: ["Header", "Name, role, status line"],
  buttons: ["Contact buttons", "From your links"],
  numbers: ["Numbers row", "Years, projects, countries"],
  about: ["Section header", "A title above your stack"],
  stack: ["Tech stack", "Brand icon tiles"],
  footer: ["Footer", "A closing line"],
};

const list = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="box">
      <h2 className="bar" style={{ marginTop: -2 }}>
        {title}
        {note && <b>{note}</b>}
      </h2>
      <div className="sec">{children}</div>
    </section>
  );
}

function Field({ id, label, value, onChange, max, mono, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; max: number; mono?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="lbl" htmlFor={id}>{label}</label>
      <input id={id} className={`in ${mono ? "font-mono" : ""}`} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Switch({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="sw">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>
        <b className="font-semibold">{label}</b>
        {note && <><br /><span className="text-[13px] text-[var(--muted)]">{note}</span></>}
      </span>
      <span className="tog" aria-hidden="true" />
    </label>
  );
}

const Tick = () => (
  <span className="tick" aria-hidden="true">
    <svg width="12" height="12" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </span>
);

export function Panel() {
  const cfg = useProfile((s) => s.cfg);
  const set = useProfile((s) => s.set);
  const toggle = useProfile((s) => s.toggle);
  const p = (patch: Partial<Config>) => set(patch);
  const onCount = BLOCKS.filter((k) => cfg.on[k]).length;
  const theme = THEMES.find((t) => t.id === cfg.theme) ?? THEMES[0];
  const [status, setStatus] = useState<{ busy?: boolean; text?: string; error?: boolean }>({});

  // Fill the builder from a public GitHub profile. Fields GitHub has no value for keep what the user typed.
  const importFrom = async (login: string) => {
    setStatus({ busy: true });
    try {
      const res = await fetch(`/api/gh/${encodeURIComponent(login)}`);
      const data = (await res.json()) as Imported & { error?: string };
      if (!res.ok) return setStatus({ text: data.error ?? "Import failed.", error: true });
      const byIcon = new Map(cfg.links.map((l) => [l.icon, l]));
      for (const l of data.links) byIcon.set(l.icon, { ...l, label: byIcon.get(l.icon)?.label || l.label });
      p({
        github: data.login,
        name: data.name,
        skills: data.bio || cfg.skills,
        facts: data.location ? [data.location, ...cfg.facts.filter((f) => f !== data.location)].slice(0, 3) : cfg.facts,
        links: [...byIcon.values()].slice(0, 8),
        stack: data.stack.length ? data.stack : cfg.stack,
        prompt: { ...cfg.prompt, user: data.login.toLowerCase().replace(/[^\w.-]/g, "").slice(0, 24) },
      });
      setStatus({ text: `Filled from GitHub: name${data.bio ? ", bio" : ""}${data.location ? ", location" : ""}, ${data.links.length} links, ${data.stack.length} stack icons.` });
    } catch {
      setStatus({ text: "Could not reach the server. Check your connection.", error: true });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Section title="YOU" note={cfg.github ? "from GitHub" : undefined}>
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); importFrom(cfg.github); }}>
          <div className="flex-1">
            <Field id="gh" label="GitHub username" value={cfg.github} max={39} mono placeholder="octocat" onChange={(v) => p({ github: v.replace(/[^A-Za-z0-9-]/g, "") })} />
          </div>
          <button type="submit" className="btn !h-[42px]" disabled={!cfg.github || status.busy}>{status.busy ? "Loading…" : "Import"}</button>
        </form>
        {status.text && <p role="status" className={`m-0 text-[13px] ${status.error ? "text-red-700" : "text-[var(--go)]"}`}>{status.text}</p>}
        <div className="grid grid-cols-2 gap-2.5">
          <Field id="name" label="Name" value={cfg.name} max={40} onChange={(name) => p({ name })} />
          <Field id="role" label="Role" value={cfg.role} max={40} onChange={(role) => p({ role })} />
        </div>
        <Field id="skills" label="Skills line" value={cfg.skills} max={90} onChange={(skills) => p({ skills })} />
        <Field id="status" label="Status line" value={cfg.status} max={40} onChange={(status) => p({ status })} />
        <Field id="facts" label="Facts (comma separated)" value={cfg.facts.join(", ")} max={110} onChange={(v) => p({ facts: list(v).slice(0, 3) })} />
      </Section>

      <Section title="LOOK" note={cap(cfg.look)}>
        <div role="radiogroup" aria-label="Look" className="grid grid-cols-3 gap-3">
          {LOOKS.map((l) => (
            <label key={l} className="pick text-center">
              <input type="radio" name="look" checked={cfg.look === l} onChange={() => p({ look: l })} />
              <span className="block py-2 font-semibold">{cap(l)}</span>
              <Tick />
            </label>
          ))}
        </div>
        {cfg.look === "terminal" && (
          <>
            <Switch label="Prompt lines" note={`${cfg.prompt.user}@${cfg.prompt.host}:~$`} checked={cfg.prompt.show} onChange={() => p({ prompt: { ...cfg.prompt, show: !cfg.prompt.show } })} />
            {cfg.prompt.show && (
              <div className="grid grid-cols-2 gap-2.5">
                <Field id="pu" label="Prompt user" value={cfg.prompt.user} max={24} mono onChange={(v) => p({ prompt: { ...cfg.prompt, user: v.replace(/[^\w.-]/g, "") } })} />
                <Field id="ph" label="Prompt host" value={cfg.prompt.host} max={24} mono onChange={(v) => p({ prompt: { ...cfg.prompt, host: v.replace(/[^\w.-]/g, "") } })} />
              </div>
            )}
          </>
        )}
      </Section>

      <Section title="COLOUR" note={theme.name}>
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-6 gap-2">
          {THEMES.map((t) => (
            <label key={t.id} className="pick" title={t.name} style={{ padding: 4 }}>
              <input type="radio" name="theme" aria-label={t.name} checked={cfg.theme === t.id} onChange={() => p({ theme: t.id })} />
              <span className="block h-10 rounded-md" style={{ background: `linear-gradient(135deg, ${t.dark.bg} 55%, ${t.dark.accent} 55%)` }} />
              <Tick />
            </label>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <label className="lbl !m-0" htmlFor="accent">Own accent #</label>
          <input id="accent" className="in w-32 font-mono" maxLength={6} placeholder="theme" value={cfg.accent.replace("#", "")}
            onChange={(e) => { const v = e.target.value.replace(/[^0-9a-fA-F]/g, ""); p({ accent: v.length === 6 ? `#${v}` : v }); }} />
          {/^#[0-9a-fA-F]{6}$/.test(cfg.accent) && <span className="size-9 rounded-lg border-2 border-[var(--ink)]" style={{ background: cfg.accent }} />}
        </div>
      </Section>

      <Section title="WIDGETS" note={`${onCount} on`}>
        {BLOCKS.map((k) => <Switch key={k} label={NAMES[k][0]} note={NAMES[k][1]} checked={cfg.on[k]} onChange={() => toggle(k)} />)}
        <p className="m-0 text-[13px] text-[var(--muted)]">Coming next: GitHub stats, snake, world map, infra city.</p>
      </Section>

      <Section title="TECH STACK" note={`${cfg.stack.length} picked`}>
        <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
          {cfg.stack.map((s, i) => (
            <li key={s.icon + i} className="chip chip-on">
              <span className="inline-flex size-5 items-center justify-center rounded bg-[var(--ink)] text-[11px] text-[var(--leaf)]">{i + 1}</span>
              {s.label}
              <button type="button" aria-label={`Remove ${s.label}`} className="px-1 text-base" onClick={() => p({ stack: cfg.stack.filter((_, j) => j !== i) })}>×</button>
            </li>
          ))}
        </ol>
        <form className="flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("icon") as HTMLInputElement;
          const key = input.value.trim().toLowerCase();
          if (key && cfg.stack.length < 21) p({ stack: [...cfg.stack, { icon: key, label: cap(key).slice(0, 14) }] });
          input.value = "";
        }}>
          <label htmlFor="icon" className="sr-only">Add an icon</label>
          <input id="icon" name="icon" className="in" maxLength={40} placeholder="docker, aws, figma…" />
          <button className="btn !h-[42px]" type="submit">Add</button>
        </form>
      </Section>

      <Section title="LINKS" note={`${cfg.links.filter((l) => l.url).length}`}>
        {cfg.links.map((l, i) => (
          <div key={i} className="grid grid-cols-[110px_1fr_auto] items-center gap-2">
            <input aria-label="Button label" className="in !h-[38px] text-sm" maxLength={24} value={l.label} onChange={(e) => p({ links: cfg.links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
            <input aria-label={`${l.label} link`} className="in !h-[38px] text-sm" maxLength={200} placeholder="https://… or you@mail.com" value={l.url} onChange={(e) => p({ links: cfg.links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
            <button type="button" aria-label={`Remove ${l.label}`} className="px-2 text-lg" onClick={() => p({ links: cfg.links.filter((_, j) => j !== i) })}>×</button>
          </div>
        ))}
        {cfg.links.length < 8 && (
          <div className="flex flex-wrap gap-2">
            {[["github", "GitHub"], ["x", "X"], ["googlechrome", "Portfolio"], ["whatsapp", "WhatsApp"], ["youtube", "YouTube"], ["devdotto", "Dev.to"]].map(([icon, label]) => (
              <button key={icon} type="button" className="chip" onClick={() => p({ links: [...cfg.links, { icon, label, url: "" }] })}>+ {label}</button>
            ))}
          </div>
        )}
      </Section>

      <Section title="MOTION">
        <Switch label="Blinking cursor and pulse" note="A still version is always included" checked={cfg.animate} onChange={() => p({ animate: !cfg.animate })} />
        <Switch label="Soft glow in corners" checked={cfg.glow} onChange={() => p({ glow: !cfg.glow })} />
      </Section>
    </div>
  );
}
