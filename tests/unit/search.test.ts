import { describe, expect, it } from "vitest";
import index from "@/generated/icon-index.json";
import { searchIcons, type IndexRow } from "@/icons/search";

const rows = index as IndexRow[];
const keys = (q: string) => searchIcons(rows, q).map((r) => r[0]);

describe("searchIcons", () => {
  it("puts exact names and aliases first", () => {
    expect(keys("docker")[0]).toBe("docker");
    expect(keys("go")[0]).toBe("go");
    expect(keys("k8s")[0]).toBe("kubernetes");
    expect(keys("aws")[0]).toBe("aws");
    expect(keys("Next.js")[0]).toBe("nextdotjs");
  });

  it("finds by prefix and substring, and ignores empty input", () => {
    expect(keys("terra")).toContain("terraform");
    expect(keys("")).toEqual([]);
    expect(searchIcons(rows, "a", 5)).toHaveLength(5);
  });

  it("searches all icons in under 50 ms", () => {
    const t = performance.now();
    for (const q of ["d", "do", "doc", "dock", "docker", "kube", "fig"]) searchIcons(rows, q);
    expect((performance.now() - t) / 7).toBeLessThan(50);
  });
});
