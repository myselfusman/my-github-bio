import { unzipSync, strFromU8 } from "fflate";
import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, migrate } from "@/lib/config";
import { checks, profileFiles, zipFiles } from "@/lib/zip";

const cfg = migrate({ github: "octo", links: [{ icon: "github", label: "GitHub", url: "https://github.com/octo" }] });
const files = profileFiles(cfg, (it, mode) => `<svg data-w="${it.widget}" data-m="${mode}"/>`, (it) => it.widget);

describe("profile ZIP", () => {
  it("has README, config, setup and both modes of every widget", () => {
    expect(Object.keys(files)).toEqual(expect.arrayContaining(["README.md", "profile.config.json", "SETUP.md", "assets/header-1-light.svg", "assets/header-1-dark.svg", "assets/buttons-1-dark.svg"]));
    expect(JSON.parse(files["profile.config.json"]).github).toBe("octo");
    expect(files["SETUP.md"]).toContain("named exactly `octo`");
  });

  it("README points only at files that are in the ZIP", () => {
    const refs = [...files["README.md"].matchAll(/(?:src|srcset)="\.\/([^"]+)"/g)].map((m) => m[1]);
    expect(refs.length).toBeGreaterThan(4);
    for (const r of refs) expect(files[r]).toBeDefined();
  });

  it("round-trips through zip", () => {
    const back = unzipSync(zipFiles(files));
    expect(strFromU8(back["README.md"])).toBe(files["README.md"]);
  });
});

describe("checks", () => {
  it("flags buttons without links and an empty stack", () => {
    const msgs = checks({ ...DEFAULT_CONFIG, stack: [] });
    expect(msgs.join(" ")).toMatch(/Contact buttons/);
    expect(msgs.join(" ")).toMatch(/Tech stack/);
    expect(checks(cfg).length).toBe(0);
  });
});

describe("profile ZIP with the real renderer", () => {
  it("every SVG in the ZIP is well-formed", async () => {
    const { XMLValidator } = await import("fast-xml-parser");
    const { loadIcons } = await import("@/icons/server");
    const { parseOptions, renderWidget } = await import("@/widgets/render");
    const full = migrate({ ...cfg, on: { header: true, buttons: true, numbers: true, about: true, stack: true, repos: false, map: false, certs: false, timeline: false, stats: false, snake: false, garden: false, city: false, footer: true } });
    const real = profileFiles(
      full,
      (it, mode) => {
        const { def, options } = parseOptions(it.widget, it.options);
        return renderWidget({ widget: it.widget, options, theme: full.theme, mode }, loadIcons(def.icons(options)));
      },
      (it) => it.widget,
    );
    const svgs = Object.entries(real).filter(([k]) => k.endsWith(".svg"));
    expect(svgs.length).toBe(12);
    for (const [, svg] of svgs) expect(XMLValidator.validate(svg)).toBe(true);
  });
});

describe("self-hosted live widgets", () => {
  const live = migrate({ github: "octo", repos: ["demo"], on: { ...DEFAULT_CONFIG.on, stats: true, snake: true, repos: true } });
  const out = profileFiles(live, (it) => `<svg data-w="${it.widget}"/>`, (it) => it.widget, "https://my-github-bio.vercel.app");

  it("adds a workflow whose files match the README images", async () => {
    const { parse } = await import("yaml");
    const wf = parse(out[".github/workflows/my-github-bio.yml"]);
    expect(wf.permissions).toEqual({ contents: "write" });
    const script: string = wf.jobs.refresh.steps[0].run;
    const listed = [...script.matchAll(/^(\S+\.svg) (https:\/\/my-github-bio\.vercel\.app\/api\/w\/\S+)$/gm)].map((m) => m[1]);
    const used = [...out["README.md"].matchAll(/raw\.githubusercontent\.com\/octo\/octo\/output\/([^"]+)"/g)].map((m) => m[1]);
    expect(listed.length).toBe(6); // stats, snake and one repo card, each in light and dark
    expect(new Set(used)).toEqual(new Set(listed));
  });

  it("keeps static widgets as files and only uses pinned-free shell (no third-party actions)", () => {
    expect(out["assets/header-1-dark.svg"]).toBeDefined();
    expect(out[".github/workflows/my-github-bio.yml"]).not.toMatch(/uses:/);
    expect(out["SETUP.md"]).toContain("Read and write");
  });

  it("has no workflow when there is nothing live", () => {
    expect(files[".github/workflows/my-github-bio.yml"]).toBeUndefined();
  });
});
