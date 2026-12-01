import { describe, expect, it } from "vitest";
import { compose } from "@/lib/compose";
import { BLOCKS, EXAMPLE_CONFIG, migrate, type Config } from "@/lib/config";
import { sampleDays } from "@/lib/contrib";
import { renderWidget } from "@/widgets/render";

const allOn = Object.fromEntries(BLOCKS.map((k) => [k, true])) as Config["on"];
const days = sampleDays();

/** Render every block of a config in both modes; any throw or empty SVG fails. */
function renderAll(c: Config) {
  for (const b of compose(c))
    for (const it of b.items)
      for (const mode of ["light", "dark"] as const) {
        const svg = renderWidget({ widget: it.widget, options: it.options, theme: c.theme, mode, days, animate: true }, {});
        expect(svg.startsWith("<svg"), `${it.widget} ${mode}`).toBe(true);
        expect(svg).not.toMatch(/NaN|undefined|\[object Object\]/);
      }
}

describe("every field, at its edges", () => {
  it("renders with every text field empty", () => {
    renderAll(migrate({
      github: "a", name: "", role: "", skills: "", status: "", facts: [], chips: [], chipsCommand: "", footer: "",
      prompt: { show: true, user: "", host: "" }, numbers: [{ value: "", label: "" }], stack: [], learning: [],
      links: [{ icon: "github", label: "", url: "a" }], repos: ["r"],
      map: { title: "", home: "PK", countries: [], labels: true },
      certs: { title: "", items: [{ name: "", issuer: "", year: "", icon: "" }] },
      timeline: { title: "", items: [{ role: "", org: "", from: "", to: "", note: "" }] },
      on: allOn,
    }));
  });

  it("renders with every text field at its input limit", () => {
    const w = (n: number) => "W".repeat(n);
    renderAll(migrate({
      github: "a".repeat(39), name: w(40), role: w(40), skills: w(90), status: w(40),
      facts: [w(36), w(36), w(36)], chips: Array(10).fill(w(18)), chipsCommand: w(40), footer: w(60),
      prompt: { show: true, user: "u".repeat(24), host: "h".repeat(24) },
      numbers: Array(6).fill({ value: w(8), label: w(28) }),
      links: Array(8).fill({ icon: "github", label: w(24), url: "a" }),
      repos: Array(6).fill(0).map((_, i) => `${"r".repeat(99)}${i}`),
      map: { title: w(48), home: "PK", countries: ["US", "GB"], labels: true },
      certs: { title: w(48), items: Array(15).fill({ name: w(60), issuer: w(40), year: w(12), icon: "" }) },
      timeline: { title: w(48), items: Array(10).fill({ role: w(48), org: w(48), from: w(14), to: w(14), note: w(120) }) },
      on: allOn,
    }));
  });

  it("renders the example in every look", () => {
    for (const look of ["terminal", "clean", "bold"] as const) renderAll({ ...EXAMPLE_CONFIG, look });
  });

  it("escapes markup typed into fields", () => {
    const c = migrate({ name: `<script>alert(1)</script>"&'`, on: { header: true } });
    const it = compose(c)[0].items[0];
    const svg = renderWidget({ widget: it.widget, options: it.options, theme: c.theme, mode: "dark" }, {});
    expect(svg).not.toContain("<script>");
  });
});

describe("logic between fields", () => {
  const on = { ...allOn, repos: false, stats: false, activity: false };
  const keys = (c: Config) => compose(c).map((b) => b.key);

  it("puts the stack title right above the stack, wherever it was in the order", () => {
    const c = migrate({ on, stack: [{ icon: "git", label: "Git" }], order: ["about", "header", "footer", "stack"] });
    const k = keys(c);
    expect(k.indexOf("about")).toBe(k.indexOf("stack") - 1);
  });

  it("drops the stack title when the stack is off or empty", () => {
    expect(keys(migrate({ on: { ...on, stack: false } }))).not.toContain("about");
    expect(keys(migrate({ on, stack: [], learning: [] }))).not.toContain("about");
  });

  it("skips blank certificates, jobs, numbers and an empty footer", () => {
    const c = migrate({
      on,
      footer: "  ",
      numbers: [{ value: "", label: "" }],
      certs: { title: "C", items: [{ name: "", issuer: "x", year: "" }] },
      timeline: { title: "T", items: [{ role: "", org: "", from: "2020", to: "", note: "" }] },
    });
    for (const k of ["footer", "numbers", "certs", "timeline"]) expect(keys(c)).not.toContain(k);
  });
});
