import { XMLValidator } from "fast-xml-parser";
import { describe, expect, it } from "vitest";
import { loadIcons } from "@/icons/server";
import { decodeOptions, encodeOptions, MAX_ENCODED } from "@/lib/encode";
import { esc } from "@/lib/svg";
import { THEMES } from "@/themes";
import { getWidget, WIDGETS } from "@/widgets/registry";
import { parseOptions, renderWidget } from "@/widgets/render";

const EVIL = `"><script>alert(1)</script><svg onload=alert(2)> & ]]> '\u0007`;

function render(widget: string, options: unknown, theme = "midnight", mode: "light" | "dark" = "dark", animate = true) {
  const { def, options: parsed } = parseOptions(widget, options);
  return renderWidget({ widget, options: parsed, theme, mode, animate }, loadIcons(def.icons(parsed)));
}

function wellFormed(svg: string) {
  const r = XMLValidator.validate(svg);
  if (r !== true) throw new Error(JSON.stringify(r.err));
}

/** Put EVIL into every string field the schema accepts, keeping structure valid. */
function poison(value: unknown, key = ""): unknown {
  if (typeof value === "string") {
    // Fields with a strict pattern reject EVIL by design; those are tested separately.
    if (/^(user|host|path|icon|colour|accent|style|look|login|home|countries|repo|colors)$/.test(key)) return value;
    return EVIL.slice(0, 8); // `"><scrip`, short enough for every field
  }
  if (Array.isArray(value)) return value.map((v) => poison(v, key));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, poison(v, k)]));
  return value;
}

describe("every widget", () => {
  for (const w of WIDGETS) {
    describe(w.id, () => {
      const defaults = w.schema.parse({});

      it("renders well-formed SVG in every theme and mode", () => {
        for (const t of THEMES)
          for (const m of ["light", "dark"] as const)
          for (const look of ["terminal", "clean", "bold"]) {
            const svg = render(w.id, { look }, t.id, m);
            wellFormed(svg);
            expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
            expect(svg).toContain('role="img"');
          }
      });

      it.each(["terminal", "clean", "bold"])("escapes hostile text everywhere (%s)", (look) => {
        const svg = render(w.id, { ...(poison(defaults) as object), look });
        wellFormed(svg);
        expect(svg).not.toMatch(/<scri/i);
        expect(svg).not.toContain(`"><scrip`);
        // Live widgets take no free text (only a checked username), so there is nothing to escape.
        if (w.kind === "static") expect(svg).toContain("&quot;&gt;&lt;scrip");
        expect(svg).not.toMatch(/\sonload=/i);
        expect(svg).not.toContain("\u0007");
      });

      it("has a static variant without animation", () => {
        const svg = render(w.id, {}, "midnight", "dark", false);
        expect(svg).not.toMatch(/class="(blink|pulse)"/);
      });

      it("never references external resources", () => {
        const svg = render(w.id, {});
        expect(svg).not.toMatch(/(href|src)=["']https?:/i);
        expect(svg).not.toMatch(/@import|url\(["']?https?:/i);
      });
    });
  }
});

describe("looks and prompts", () => {
  it("drops every prompt line when showPrompt is off", () => {
    for (const id of ["header", "section", "footer"]) {
      const svg = render(id, { look: "terminal", showPrompt: false, user: "usman", host: "devops" });
      expect(svg).not.toContain("usman@devops");
    }
  });

  it("clean and bold looks never draw a prompt", () => {
    for (const w of WIDGETS)
      for (const look of ["clean", "bold"]) expect(render(w.id, { look, user: "usman", host: "devops" })).not.toContain("usman@devops");
  });
});

describe("validation", () => {
  it("rejects bad colours and patterns", () => {
    expect(() => parseOptions("section", { accent: "red;stroke:url(x)" })).toThrow();
    expect(() => parseOptions("section", { path: "<x>" })).toThrow();
    expect(() => parseOptions("header", { user: 'a" onload="x' })).toThrow();
    expect(() => parseOptions("button", { icon: "../../etc/passwd" })).toThrow();
    expect(() => parseOptions("nope", {})).toThrow(/Unknown widget/);
  });

  it("caps lengths", () => {
    expect(() => parseOptions("header", { name: "x".repeat(41) })).toThrow();
    expect(() => parseOptions("numbers", { items: Array(7).fill({ value: "1", label: "a" }) })).toThrow();
  });

  it("resolves icons from both sources", () => {
    const icons = loadIcons(["docker", "aws", "linkedin", "js", "does-not-exist"]);
    expect(Object.keys(icons).sort()).toEqual(["aws", "docker", "javascript", "linkedin"].sort());
    expect(getWidget("stack")).toBeDefined();
  });
});

describe("encoding", () => {
  it("round-trips options", () => {
    const o = { name: "Usman ✓ 你好", chips: ["a", "b"] };
    expect(decodeOptions(encodeOptions(o))).toEqual(o);
  });

  it("rejects junk and oversized input", () => {
    expect(() => decodeOptions("not base64!")).toThrow();
    expect(() => decodeOptions("A".repeat(MAX_ENCODED + 1))).toThrow();
    // ~1 MB of zeros compresses to a few hundred bytes: must not inflate past the cap.
    const bomb = encodeOptions({ x: "0".repeat(1_000_000) });
    expect(bomb.length).toBeLessThan(MAX_ENCODED);
    expect(() => decodeOptions(bomb)).toThrow();
  });

  it("esc handles every special character", () => {
    expect(esc(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});

describe("world map", () => {
  it("takes every country and grows taller instead of cutting names", async () => {
    const { COUNTRY_CODES } = await import("@/widgets/worldmap");
    const few = render("worldmap", { home: "PK", countries: ["US", "GB"] });
    const all = render("worldmap", { home: "PK", countries: COUNTRY_CODES });
    const h = (s: string) => Number(/height="(\d+)"/.exec(s)![1]);
    expect(COUNTRY_CODES.length).toBeGreaterThan(230);
    expect(h(all)).toBeGreaterThan(h(few));
    expect(all).toContain("Zimbabwe");
    expect(all).not.toContain("…");
  });
});
