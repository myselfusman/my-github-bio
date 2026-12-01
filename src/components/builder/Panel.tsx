"use client";
import { useMemo, useState, type ReactNode } from "react";
import { sampleDays } from "@/lib/contrib";
import { renderWidget } from "@/widgets/render";
import { linkUrl } from "@/lib/compose";
import { ACTIVITY_STYLES, DEFAULT_CONFIG, EXAMPLE_CONFIG, type ActivityStyle, type BlockKey, type Config } from "@/lib/config";
import type { Imported } from "@/lib/github";
import { THEMES } from "@/themes";
import { LOOKS } from "@/widgets/shared";
import { useProfile } from "@/store/profile";
import { COUNTRY_CODES, countryName } from "@/widgets/worldmap";
import { IconField } from "./IconField";
import { StackPicker } from "./StackPicker";
import { useDragList } from "./useDragList";

const NAMES: Record<BlockKey, [string, string]> = {
  header: ["Header", "Name, role, status line"],
  buttons: ["Contact buttons", "From your links"],
  numbers: ["Numbers row", "Years, projects, countries"],
  stack: ["Tech stack", "Brand icon tiles"],
  stats: ["GitHub stats", "Last 30 days, streaks. Live"],
  activity: ["Contribution graph", "Snake, garden or infra city. Live"],
  repos: ["Project cards", "Your repositories, with branches. Live"],
  map: ["World map", "Countries you have worked with"],
  certs: ["Certifications", "Your certificates as tickets"],
  timeline: ["Experience timeline", "Jobs, dates and what you did"],
  footer: ["Footer", "A closing line"],
};

/** Which panel section edits each widget (used by clicks in the preview). */
export const SECTION_FOR: Record<BlockKey, string> = {
  header: "sec-you", buttons: "sec-links", numbers: "sec-numbers",
  stack: "sec-stack", stats: "sec-widgets", activity: "sec-activity", repos: "sec-repos", map: "sec-map", certs: "sec-certs", timeline: "sec-timeline", footer: "sec-widgets",
};

const list = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A panel card. `show={false}` hides it, e.g. the settings of a widget that is switched off. */
function Section({ id, title, note, show = true, children }: { id: string; title: string; note?: string; show?: boolean; children: ReactNode }) {
  if (!show) return null;
  return (
    <section id={id} className="box scroll-mt-4" tabIndex={-1}>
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

/**
 * True when a field still holds sample text from the starting profile or the
 * example, not something the user typed. Import clears these so the
 * placeholder asks for the real value instead of showing a wrong one.
 */
const isSample = <K extends keyof Config>(key: K, value: Config[K]) =>
  JSON.stringify(value) === JSON.stringify(DEFAULT_CONFIG[key]) || JSON.stringify(value) === JSON.stringify(EXAMPLE_CONFIG[key]);

/** Comma-separated list input that keeps exactly what was typed (commas, spaces) while editing. */
function ListField({ id, label, items, onChange, max, maxItems, maxEach, placeholder }: { id: string; label: string; items: string[]; onChange: (v: string[]) => void; max: number; maxItems: number; maxEach: number; placeholder?: string }) {
  const [draft, setDraft] = useState(items.join(", "));
  const parse = (v: string) => list(v).slice(0, maxItems).map((s) => s.slice(0, maxEach));
  // Follow outside changes (e.g. Import) without fighting the user's typing.
  const [seen, setSeen] = useState(items);
  if (items !== seen && parse(draft).join("\u0000") !== items.join("\u0000")) {
    setSeen(items);
    setDraft(items.join(", "));
  }
  return (
    <div>
      <label className="lbl" htmlFor={id}>{label}</label>
      <input id={id} className="in" value={draft} maxLength={max} placeholder={placeholder} onChange={(e) => { setDraft(e.target.value); setSeen(parse(e.target.value)); onChange(parse(e.target.value)); }} />
    </div>
  );
}

function Switch({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="sw flex-1">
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

const STYLE_INFO: Record<ActivityStyle, [string, string]> = {
  snake: ["Snake", "Eats your days, quietest first"],
  garden: ["Garden", "Plants grow where you committed"],
  city: ["Infra city", "A server tower for every week"],
};

/** Contribution-graph style picker; each card shows that style drawn with a sample year. */
function ActivityPicker({ value, onChange, theme, accent, colors }: { value: ActivityStyle; onChange: (s: ActivityStyle) => void; theme: string; accent: string; colors: "green" | "theme" }) {
  const thumbs = useMemo(() => {
    const days = sampleDays();
    return Object.fromEntries(
      ACTIVITY_STYLES.map((s) => {
        const svg = renderWidget({ widget: s, options: s === "snake" ? { login: "you", colors } : { login: "you" }, theme, mode: "dark", accent: /^#[0-9a-f]{6}$/i.test(accent) ? accent : undefined, animate: false, days }, {});
        return [s, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`];
      }),
    ) as Record<ActivityStyle, string>;
  }, [theme, accent, colors]);
  return (
    <div role="radiogroup" aria-label="Contribution graph style" className="flex flex-col gap-3">
      {ACTIVITY_STYLES.map((s) => (
        <label key={s} className="pick">
          <input type="radio" name="activity" checked={value === s} onChange={() => onChange(s)} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumbs[s]} alt="" className="block w-full rounded-md bg-[#0d1117]" />
          <span className="mt-1.5 flex items-baseline justify-between gap-2 px-1">
            <b className="font-semibold">{STYLE_INFO[s][0]}</b>
            <span className="text-[13px] text-[var(--muted)]">{STYLE_INFO[s][1]}</span>
          </span>
          <Tick />
        </label>
      ))}
    </div>
  );
}

/** The settings panel: one card per part of the profile. Widget cards show only while that widget is on. */
export function Panel() {
  const cfg = useProfile((s) => s.cfg);
  const set = useProfile((s) => s.set);
  const toggle = useProfile((s) => s.toggle);
  const p = (patch: Partial<Config>) => set(patch);
  const onCount = cfg.order.filter((k) => cfg.on[k]).length;
  const theme = THEMES.find((t) => t.id === cfg.theme) ?? THEMES[0];
  const [status, setStatus] = useState<{ busy?: boolean; text?: string; error?: boolean }>({});
  const [repoMsg, setRepoMsg] = useState("");
  const [countryMsg, setCountryMsg] = useState("");
  const rows = cfg.order;
  const order = useDragList(rows, (next) => p({ order: next }));
  const repoOrder = useDragList(cfg.repos, (repos) => p({ repos }));

  /**
   * Fill the builder from a public GitHub profile. Over the example, start from
   * a blank profile so none of the example's data stays behind. Fields GitHub
   * has no value for keep what the user typed, but sample text is cleared so
   * the field shows its placeholder (a wrong "Software Engineer" is worse than
   * an empty "Your role").
   */
  const importFrom = async (login: string) => {
    setStatus({ busy: true });
    try {
      const res = await fetch(`/api/gh/${encodeURIComponent(login)}`);
      const data = (await res.json()) as Imported & { error?: string };
      if (!res.ok) return setStatus({ text: data.error ?? "Import failed.", error: true });
      const base: Config = useProfile.getState().example ? DEFAULT_CONFIG : cfg;
      const keep = <K extends "role" | "skills" | "status" | "facts" | "chips">(key: K, empty: Config[K]) => (isSample(key, base[key]) ? empty : base[key]);
      const facts = keep("facts", []);
      const byIcon = new Map(base.links.map((l) => [l.icon, l]));
      for (const l of data.links) byIcon.set(l.icon, { ...l, label: byIcon.get(l.icon)?.label || l.label });
      set({
        ...base,
        github: data.login,
        name: data.name,
        role: keep("role", ""),
        skills: data.bio || keep("skills", ""),
        status: keep("status", ""),
        facts: data.location ? [data.location, ...facts.filter((f) => f !== data.location)].slice(0, 3) : facts,
        chips: keep("chips", []),
        links: [...byIcon.values()].slice(0, 8),
        stack: data.stack.length ? data.stack : base.stack,
        repos: data.repos.length ? data.repos : base.repos,
        map: { ...base.map, home: COUNTRY_CODES.find((c) => data.location.toLowerCase().includes(countryName(c).toLowerCase())) ?? base.map.home },
        prompt: { ...base.prompt, user: data.login.toLowerCase().replace(/[^\w.-]/g, "").slice(0, 24) },
      });
      // Importing a real profile is a choice to use it, even if it is the example's account.
      useProfile.setState({ example: false });
      setStatus({ text: `Filled from GitHub: name${data.bio ? ", bio" : ""}${data.location ? ", location" : ""}, ${data.links.length} links, ${data.stack.length} stack icons.` });
    } catch {
      setStatus({ text: "Could not reach the server. Check your connection.", error: true });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Section id="sec-you" title="YOU" note={cfg.github ? "from GitHub" : undefined}>
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); importFrom(cfg.github); }}>
          <div className="flex-1">
            <Field id="gh" label="GitHub username" value={cfg.github} max={39} mono placeholder="your-username" onChange={(v) => p({ github: v.replace(/[^A-Za-z0-9-]/g, "") })} />
          </div>
          <button type="submit" className="btn !h-[42px]" disabled={!cfg.github || status.busy}>{status.busy ? "Loading…" : "Import"}</button>
        </form>
        {status.text && <p role="status" className={`m-0 text-[13px] ${status.error ? "text-red-700" : "text-[var(--go)]"}`}>{status.text}</p>}
        <div className="grid grid-cols-2 gap-2.5">
          <Field id="name" label="Name" value={cfg.name} max={40} placeholder="Add your name" onChange={(name) => p({ name })} />
          <Field id="role" label="Role" value={cfg.role} max={40} placeholder="Add your profession" onChange={(role) => p({ role })} />
        </div>
        <Field id="skills" label="Skills line" value={cfg.skills} max={90} placeholder="Add what you work with, e.g. React, Node.js, AWS" onChange={(skills) => p({ skills })} />
        <Field id="status" label="Status line" value={cfg.status} max={40} placeholder="Add your status, e.g. open to remote roles" onChange={(status) => p({ status })} />
        <ListField id="facts" label="Facts (comma separated)" items={cfg.facts} max={110} maxItems={3} maxEach={36} placeholder="Add your city, years of experience" onChange={(facts) => p({ facts })} />
        <ListField id="chips" label="Chips under your name (comma separated)" items={cfg.chips} max={200} maxItems={10} maxEach={18} placeholder="Add a few tools, e.g. docker, nginx" onChange={(chips) => p({ chips })} />
      </Section>

      <Section id="sec-look" title="LOOK" note={cap(cfg.look)}>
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
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <Field id="pu" label="Prompt user" value={cfg.prompt.user} max={24} mono onChange={(v) => p({ prompt: { ...cfg.prompt, user: v.replace(/[^\w.-]/g, "") } })} />
                  <Field id="ph" label="Prompt host" value={cfg.prompt.host} max={24} mono onChange={(v) => p({ prompt: { ...cfg.prompt, host: v.replace(/[^\w.-]/g, "") } })} />
                </div>
                <Field id="cmd" label="Command above the chips" value={cfg.chipsCommand} max={40} mono onChange={(chipsCommand) => p({ chipsCommand })} />
              </>
            )}
          </>
        )}
      </Section>

      <Section id="sec-motion" title="MOTION">
        <Switch label="Blinking cursor and pulse" note="A still version is always included" checked={cfg.animate} onChange={() => p({ animate: !cfg.animate })} />
        <Switch label="Soft glow in corners" checked={cfg.glow} onChange={() => p({ glow: !cfg.glow })} />
      </Section>

      <Section id="sec-colour" title="COLOUR" note={theme.name}>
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

      <Section id="sec-widgets" title="WIDGETS" note={`${onCount} on`}>
        <p className="m-0 text-[13px] text-[var(--muted)]">Switch a widget on and its settings appear below. Drag to change the order on your profile, or use the arrows.</p>
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {rows.map((k, i) => (
            <li key={k} {...order.item(i)} className={`flex items-stretch gap-1.5 ${order.over === i ? "rounded-xl outline-2 outline-dashed outline-[var(--go)]" : ""}`}>
              <span aria-hidden="true" className="flex w-5 cursor-grab items-center justify-center text-slate-400">⋮⋮</span>
              <Switch label={NAMES[k][0]} note={NAMES[k][1]} checked={cfg.on[k]} onChange={() => toggle(k)} />
              <span className="flex flex-col justify-center">
                <button type="button" aria-label={`Move ${NAMES[k][0]} up`} disabled={i === 0} className="min-h-7 min-w-8 px-1 disabled:opacity-30" onClick={() => order.move(i, i - 1)}>▲</button>
                <button type="button" aria-label={`Move ${NAMES[k][0]} down`} disabled={i === rows.length - 1} className="min-h-7 min-w-8 px-1 disabled:opacity-30" onClick={() => order.move(i, i + 1)}>▼</button>
              </span>
            </li>
          ))}
        </ol>
        <Field id="footer" label="Footer text" value={cfg.footer} max={60} onChange={(footer) => p({ footer })} />
      </Section>

      <Section id="sec-activity" show={cfg.on.activity} title="CONTRIBUTION GRAPH" note={STYLE_INFO[cfg.activity][0]}>
        <>
        <p className="m-0 text-[13px] text-[var(--muted)]">Pick a style. The cards use a sample year; your profile uses your real one{cfg.github ? "" : " once you add your GitHub username"}.</p>
        <ActivityPicker value={cfg.activity} onChange={(activity) => p({ activity })} theme={cfg.theme} accent={cfg.accent} colors={cfg.activityColors} />
        {cfg.activity === "snake" && (
          <div role="radiogroup" aria-label="Snake square colours" className="grid grid-cols-2 gap-2">
            {([["green", "GitHub green", "Looks like your real graph"], ["theme", "Match theme", "Uses your theme colour"]] as const).map(([v, label, note]) => (
              <label key={v} className="pick !p-2.5">
                <input type="radio" name="activity-colors" checked={cfg.activityColors === v} onChange={() => p({ activityColors: v })} />
                <span className="flex items-center gap-2 font-semibold">
                  <span aria-hidden="true" className="flex gap-0.5">
                    {(v === "green" ? ["#0e4429", "#006d32", "#26a641", "#39d353"] : [0.38, 0.58, 0.78, 1].map(() => "var(--leaf)")).map((col, i) => (
                      <span key={i} className="size-2.5 rounded-sm" style={{ background: v === "green" ? col : `color-mix(in srgb, ${THEMES.find((t) => t.id === cfg.theme)?.dark.accent ?? "#22d3ee"} ${[38, 58, 78, 100][i]}%, #161b22)` }} />
                    ))}
                  </span>
                  {label}
                </span>
                <span className="block text-[12px] text-[var(--muted)]">{note}</span>
                <Tick />
              </label>
            ))}
          </div>
        )}
        </>
      </Section>

      <Section id="sec-numbers" show={cfg.on.numbers} title="NUMBERS" note={`${cfg.numbers.length}`}>
        {cfg.numbers.map((nItem, i) => (
          <div key={i} className="grid grid-cols-[90px_1fr_auto] items-center gap-2">
            <input aria-label="Number" className="in !h-[38px] text-sm font-semibold" maxLength={8} value={nItem.value} onChange={(e) => p({ numbers: cfg.numbers.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
            <input aria-label="Label" className="in !h-[38px] text-sm" maxLength={28} value={nItem.label} onChange={(e) => p({ numbers: cfg.numbers.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
            <button type="button" aria-label={`Remove ${nItem.label}`} className="px-2 text-lg" onClick={() => p({ numbers: cfg.numbers.filter((_, j) => j !== i) })}>×</button>
          </div>
        ))}
        {cfg.numbers.length < 6 && <button type="button" className="chip self-start" onClick={() => p({ numbers: [...cfg.numbers, { value: "1", label: "New number" }] })}>+ Add a number</button>}
      </Section>

      <Section id="sec-repos" show={cfg.on.repos} title="PROJECTS" note={`${cfg.repos.length}`}>
        <p className="m-0 text-[13px] text-[var(--muted)]">Repository names from github.com/{cfg.github || "your-username"}. Import picks your most-starred ones.</p>
        {cfg.repos.length > 1 && <p className="m-0 text-[13px] text-[var(--muted)]">Drag to change the order of the cards, or use ‹ ›.</p>}
        <ol className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Project cards, in order">
          {cfg.repos.map((r, i) => (
            <li key={r} {...repoOrder.item(i)} className={`chip chip-on !gap-1 !pr-1 cursor-grab ${repoOrder.over === i ? "outline-2 outline-dashed outline-[var(--go)]" : ""}`}>
              <span className="inline-flex size-5 items-center justify-center rounded bg-[var(--ink)] text-[11px] text-[var(--leaf)]">{i + 1}</span>
              <span className="px-1">{r}</span>
              <button type="button" aria-label={`Move ${r} earlier`} disabled={i === 0} className="min-h-7 min-w-7 px-1 disabled:opacity-30" onClick={() => repoOrder.move(i, i - 1)}>‹</button>
              <button type="button" aria-label={`Move ${r} later`} disabled={i === cfg.repos.length - 1} className="min-h-7 min-w-7 px-1 disabled:opacity-30" onClick={() => repoOrder.move(i, i + 1)}>›</button>
              <button type="button" aria-label={`Remove ${r}`} className="px-1 text-base" onClick={() => p({ repos: cfg.repos.filter((x) => x !== r) })}>×</button>
            </li>
          ))}
        </ol>
        <form className="flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("repo") as HTMLInputElement;
          const v = input.value.trim().replace(/\/+$/, "").replace(/^.*\//, "").replace(/\.git$/, "");
          if (!v) return;
          if (!/^[\w.-]{1,100}$/.test(v)) return setRepoMsg("That is not a repository name. Use letters, numbers, - _ or .");
          if (cfg.repos.some((r) => r.toLowerCase() === v.toLowerCase())) return setRepoMsg(`${v} is already on the list.`);
          if (cfg.repos.length >= 6) return setRepoMsg("Six cards is the most. Remove one to add another.");
          p({ repos: [...cfg.repos, v] });
          setRepoMsg("");
          input.value = "";
        }}>
          <label htmlFor="repo" className="sr-only">Add a repository</label>
          <input id="repo" name="repo" className="in font-mono" placeholder="repository-name" autoComplete="off" onChange={() => setRepoMsg("")} />
          <button className="btn !h-[42px]" type="submit">Add</button>
        </form>
        {repoMsg && <p role="alert" className="m-0 text-[13px] text-red-700">{repoMsg}</p>}
      </Section>

      <Section id="sec-map" show={cfg.on.map} title="WORLD MAP" note={`${cfg.map.countries.length} countries`}>
        <Field id="map-title" label="Title" value={cfg.map.title} max={48} onChange={(title) => p({ map: { ...cfg.map, title } })} />
        <div>
          <label className="lbl" htmlFor="map-home">You live in</label>
          <select id="map-home" className="in" value={cfg.map.home} onChange={(e) => p({ map: { ...cfg.map, home: e.target.value } })}>
            {COUNTRY_CODES.map((c) => <option key={c} value={c}>{countryName(c)}</option>)}
          </select>
        </div>
        <Switch label="Show country names" note="Your home country is always named" checked={cfg.map.labels} onChange={() => p({ map: { ...cfg.map, labels: !cfg.map.labels } })} />
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Countries on the map">
          {cfg.map.countries.map((c) => (
            <li key={c} className="chip chip-on">
              {countryName(c)}
              <button type="button" aria-label={`Remove ${countryName(c)}`} className="px-1 text-base" onClick={() => p({ map: { ...cfg.map, countries: cfg.map.countries.filter((x) => x !== c) } })}>×</button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {cfg.map.countries.length > 0 && <button type="button" className="chip" onClick={() => p({ map: { ...cfg.map, countries: [] } })}>Clear all</button>}
        </div>
        <form className="flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem("country") as HTMLInputElement;
          const q = input.value.trim().toLowerCase();
          if (!q) return;
          const hit = COUNTRY_CODES.find((c) => countryName(c).toLowerCase() === q) ?? COUNTRY_CODES.find((c) => countryName(c).toLowerCase().startsWith(q) || c.toLowerCase() === q);
          if (!hit) return setCountryMsg(`No country called “${input.value.trim()}”. Pick one from the list as you type.`);
          if (hit === cfg.map.home) return setCountryMsg(`${countryName(hit)} is already on the map as your home.`);
          if (cfg.map.countries.includes(hit)) return setCountryMsg(`${countryName(hit)} is already on the map.`);
          p({ map: { ...cfg.map, countries: [...cfg.map.countries, hit] } });
          setCountryMsg("");
          input.value = "";
        }}>
          <label htmlFor="country" className="sr-only">Add a country</label>
          <input id="country" name="country" list="country-list" className="in" placeholder="Add a country: Canada, UAE…" autoComplete="off" onChange={() => setCountryMsg("")} />
          <datalist id="country-list">{COUNTRY_CODES.filter((c) => c !== cfg.map.home && !cfg.map.countries.includes(c)).map((c) => <option key={c} value={countryName(c)} />)}</datalist>
          <button className="btn !h-[42px]" type="submit">Add</button>
        </form>
        {countryMsg && <p role="alert" className="m-0 text-[13px] text-red-700">{countryMsg}</p>}
      </Section>

      <Section id="sec-certs" show={cfg.on.certs} title="CERTIFICATIONS" note={`${cfg.certs.items.length}`}>
        <Field id="certs-title" label="Title" value={cfg.certs.title} max={48} onChange={(title) => p({ certs: { ...cfg.certs, title } })} />
        {cfg.certs.items.map((it, i) => {
          const edit = (patch: Partial<typeof it>) => p({ certs: { ...cfg.certs, items: cfg.certs.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) } });
          return (
            <fieldset key={i} className="grid grid-cols-[1fr_90px] gap-2 rounded-lg border-2 border-slate-200 p-2.5">
              <legend className="sr-only">Certificate {i + 1}</legend>
              <input aria-label="Certificate name" className="in !h-[38px] text-sm" maxLength={60} placeholder="Certificate name, e.g. AWS Cloud Practitioner" value={it.name} onChange={(e) => edit({ name: e.target.value })} />
              <input aria-label="Year" className="in !h-[38px] text-sm" maxLength={12} placeholder="Year" value={it.year} onChange={(e) => edit({ year: e.target.value })} />
              <input aria-label="Issuer" className="in col-span-2 !h-[38px] text-sm" maxLength={40} placeholder="Who gave it, e.g. Coursera" value={it.issuer} onChange={(e) => edit({ issuer: e.target.value })} />
              <div className="col-span-2">
                <label className="lbl !mb-1 !text-[12px]" htmlFor={`cert-icon-${i}`}>Logo (optional): the platform or the subject</label>
                <IconField id={`cert-icon-${i}`} value={it.icon ?? ""} onChange={(icon) => edit({ icon })} fallbackNote="The card will show the issuer's initials instead." />
              </div>
              <button type="button" className="col-span-2 justify-self-end text-[13px] font-semibold text-red-700" onClick={() => p({ certs: { ...cfg.certs, items: cfg.certs.items.filter((_, j) => j !== i) } })}>Remove</button>
            </fieldset>
          );
        })}
        {cfg.certs.items.length < 15 && <button type="button" className="chip self-start" onClick={() => p({ certs: { ...cfg.certs, items: [...cfg.certs.items, { name: "", issuer: "", year: "", icon: "" }] } })}>+ Add a certificate</button>}
      </Section>

      <Section id="sec-timeline" show={cfg.on.timeline} title="EXPERIENCE" note={`${cfg.timeline.items.length}`}>
        <Field id="tl-title" label="Title" value={cfg.timeline.title} max={48} onChange={(title) => p({ timeline: { ...cfg.timeline, title } })} />
        {cfg.timeline.items.map((it, i) => {
          const edit = (patch: Partial<typeof it>) => p({ timeline: { ...cfg.timeline, items: cfg.timeline.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) } });
          return (
            <fieldset key={i} className="grid grid-cols-2 gap-2 rounded-lg border-2 border-slate-200 p-2.5">
              <legend className="sr-only">Job {i + 1}</legend>
              <input aria-label="Role" className="in !h-[38px] text-sm" maxLength={48} placeholder="Role" value={it.role} onChange={(e) => edit({ role: e.target.value })} />
              <input aria-label="Company" className="in !h-[38px] text-sm" maxLength={48} placeholder="Company" value={it.org} onChange={(e) => edit({ org: e.target.value })} />
              <input aria-label="From" className="in !h-[38px] text-sm" maxLength={14} placeholder="From, e.g. 2022" value={it.from} onChange={(e) => edit({ from: e.target.value })} />
              <input aria-label="To" className="in !h-[38px] text-sm" maxLength={14} placeholder="To, or Present" value={it.to} onChange={(e) => edit({ to: e.target.value })} />
              <input aria-label="What you did" className="in col-span-2 !h-[38px] text-sm" maxLength={120} placeholder="One line about what you did" value={it.note} onChange={(e) => edit({ note: e.target.value })} />
              <button type="button" className="col-span-2 justify-self-end text-[13px] font-semibold text-red-700" onClick={() => p({ timeline: { ...cfg.timeline, items: cfg.timeline.items.filter((_, j) => j !== i) } })}>Remove</button>
            </fieldset>
          );
        })}
        {cfg.timeline.items.length < 10 && <button type="button" className="chip self-start" onClick={() => p({ timeline: { ...cfg.timeline, items: [...cfg.timeline.items, { role: "", org: "", from: "", to: "", note: "" }] } })}>+ Add a job</button>}
      </Section>

      <Section id="sec-stack" show={cfg.on.stack} title="TECH STACK" note={`${cfg.stack.length + cfg.learning.length} picked`}>
        <>
          <h3 className="m-0 text-sm font-bold">Using now</h3>
          <StackPicker id="icon-q" items={cfg.stack} taken={cfg.learning.map((i) => i.icon)} onChange={(stack) => p({ stack })} />
          <h3 className="m-0 mt-2 text-sm font-bold">Learning next <span className="font-normal text-[var(--muted)]">(optional, shown dimmer)</span></h3>
          <StackPicker id="learn-q" items={cfg.learning} max={14} taken={cfg.stack.map((i) => i.icon)} placeholder="kubernetes, terraform, rust…" onChange={(learning) => p({ learning })} />
        </>
      </Section>

      <Section id="sec-links" show={cfg.on.buttons} title="LINKS" note={`${cfg.links.filter((l) => linkUrl(l.icon, l.url)).length}`}>
        <p className="m-0 text-[13px] text-[var(--muted)]">A username or @handle is enough for LinkedIn, GitHub, X, Instagram and YouTube. A phone number works for WhatsApp.</p>
        {cfg.links.map((l, i) => {
          const ok = linkUrl(l.icon, l.url);
          const problem = !l.url ? "" : !ok ? "Not a valid link" : !l.label.trim() ? "Add a button label, or the button is skipped" : "";
          return (
            <div key={i} className="grid grid-cols-[110px_1fr_auto] items-center gap-2">
              <input aria-label="Button label" className="in !h-[38px] text-sm" maxLength={24} value={l.label} onChange={(e) => p({ links: cfg.links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
              <div className="relative">
                <input aria-label={`${l.label}: username or link`} title={ok ?? undefined} className="in !h-[38px] pr-7 text-sm" maxLength={200} placeholder="username or link" value={l.url} onChange={(e) => p({ links: cfg.links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
                {l.url && <span aria-label={problem || "Valid link"} title={problem || undefined} className={`absolute top-2 right-2 text-sm font-bold ${problem ? "text-red-600" : "text-[var(--go)]"}`}>{problem ? "!" : "✓"}</span>}
              </div>
              <button type="button" aria-label={`Remove ${l.label}`} className="px-2 text-lg" onClick={() => p({ links: cfg.links.filter((_, j) => j !== i) })}>×</button>
            </div>
          );
        })}
        {cfg.links.length < 8 && (
          <div className="flex flex-wrap gap-2">
            {[["linkedin", "LinkedIn"], ["gmail", "Email"], ["github", "GitHub"], ["x", "X"], ["googlechrome", "Portfolio"], ["whatsapp", "WhatsApp"], ["instagram", "Instagram"], ["youtube", "YouTube"], ["devdotto", "Dev.to"]]
              .filter(([icon]) => !cfg.links.some((l) => l.icon === icon))
              .map(([icon, label]) => (
                <button key={icon} type="button" className="chip" onClick={() => p({ links: [...cfg.links, { icon, label, url: "" }] })}>+ {label}</button>
              ))}
          </div>
        )}
      </Section>

    </div>
  );
}
