import { z } from "zod";
import { fit, n, svgDoc, text } from "@/lib/svg";
import { defineWidget } from "../types";
import { str } from "../shared";

const W = 1200;
const H = 170;
const GAP = 23;

export const schema = z.object({
  items: z
    .array(z.object({ value: str(8), label: str(28) }))
    .min(1)
    .max(6)
    .default([
      { value: "5+", label: "Years in production" },
      { value: "100+", label: "Projects shipped" },
      { value: "11", label: "Countries served" },
      { value: "11", label: "Certifications" },
    ]),
});

type Opts = z.output<typeof schema>;
const alt = (o: Opts) => o.items.map((i) => `${i.value} ${i.label}`).join(", ");

export default defineWidget({
  id: "numbers",
  name: "Numbers row",
  description: "Big numbers with short labels: years, projects, clients, countries.",
  category: "intro",
  kind: "static",
  schema,
  icons: () => [],
  alt,
  render(o, { p }) {
    const items = o.items;
    const cw = (W - 2 - GAP * (items.length - 1)) / items.length;
    const body = items
      .map((it, i) => {
        const x = 1 + i * (cw + GAP);
        const cx = x + cw / 2;
        const size = items.length > 4 ? 46 : 58;
        return (
          `<rect x="${n(x)}" y="1" width="${n(cw)}" height="166" rx="14" fill="${p.panel}" stroke="${p.line}" stroke-width="1.5"/>` +
          `<clipPath id="num-c${i}"><rect x="${n(x)}" y="1" width="${n(cw)}" height="166" rx="14"/></clipPath>` +
          `<rect x="${n(x)}" y="1" width="${n(cw)}" height="4" fill="${p.accent}" clip-path="url(#num-c${i})"/>` +
          text(cx, 92, fit(it.value, cw - 24, size), { size, weight: 800, fill: p.text, anchor: "middle" }) +
          text(cx, 132, fit(it.label.toUpperCase(), cw - 24, 15, true), {
            size: 15,
            fill: p.muted,
            font: "mono",
            anchor: "middle",
            extra: 'letter-spacing="1"',
          })
        );
      })
      .join("");
    return svgDoc({ width: W, height: H, label: alt(o), body });
  },
});
