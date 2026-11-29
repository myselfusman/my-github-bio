# Spec: My GitHub Bio (my-github-bio), v2.1

Status: **draft, waiting for the owner's approval.** Supersedes `docs/archive/PLAN-v1.md`.
Background research: [RESEARCH.md](RESEARCH.md). UI mockup: the "my-github-bio: UI/UX" design canvas.

Made with these project skills (`.claude/skills/`): spec-driven-development, planning-and-task-breakdown,
incremental-implementation, frontend-ui-engineering, make-interfaces-feel-better, frontend-design,
accessibility-engineering, accessibility-testing, visual-testing, playwright-automation,
security-and-hardening, shipping-and-launch.

## 1. Objective

**What:** a website where anyone builds a GitHub profile README from widgets, then downloads a ZIP
for their `username/username` repository or copies one widget's snippet.

**Who:**
- Developers who want a profile that looks good without writing SVG.
- Non-terminal people too (designers, students, freelancers): every widget has Terminal, Clean and Bold looks.

**Why it wins:** every widget is offered both hosted and self-hosted. All widgets share one theme, in light and dark. Nothing needs a login, and the user can see what they are choosing before they choose it.

**Success looks like:**
- A new visitor goes from home page to a downloaded ZIP in under 5 minutes, without reading docs.
- Every choice shows its result before it is committed.
- The README in the ZIP renders on GitHub exactly as the preview did, in light and dark.
- Lighthouse 95+ (performance, accessibility, best practices) on Home and Builder; no axe "serious" or "critical" issue.
- Stars: [OWNER'S TARGET, e.g. 500 in 3 months]. This needs the launch plan in TASKS.md, not only code.

## 2. The selection system (owner's request: "jo select karna ho wo nazar bhi aaye")

Rules for every place where the user picks something: look, theme, preset, widget, icon or snippet format.

1. **Show the result, not a name.** Each option shows a real render from the widget engine:
   - looks: a header in that look;
   - themes: a mini README in that palette;
   - presets: a 3-widget stack;
   - widgets: their own thumbnail;
   - icons: the tile itself.
   No option is only a word or a colour dot.
2. **Preview on hover and focus, commit on click.** Hovering or focusing an option swaps the live preview. Leaving puts it back. A click or Enter keeps the choice. There is no surprise and no undo hunting.
3. **Selected means three cues, never colour alone.** WCAG 1.4.1. The three cues:
   - a 2px accent ring;
   - a check badge in the top-right corner, with the same icon everywhere;
   - a tinted surface.
   Single-choice groups also say "Selected" in text for screen readers (`aria-checked` / `aria-pressed`).
4. **Selected is not the same as focused.** The focus ring is a separate 2px offset outline, so a keyboard user can tell "where I am" from "what I picked".
5. **A tray shows what is picked.**
   - In multi-select steps (widgets, icons), a sticky bar shows each picked item as a small thumbnail chip with ×, a count with `tabular-nums`, and the next action.
   - Removing an item there unticks it in the grid.
6. **Counts on everything.** Category tabs show "Skills 3/12". Steps show "10 widgets". Buttons say what they will do: "Add 2 icons", "Download 9 files".
7. **Choice cards, not checkboxes.** Each card is one `<label>` around a real `<input type=checkbox|radio>`, with a 44px minimum hit area. Arrow keys move inside radio groups, and Space toggles.
8. **Motion is feedback only.**
   - Press scales to 0.96. Hover lifts by 2px with a shadow.
   - The check badge animates opacity, scale and blur, from 0.25 to 1, in 150 ms.
   - Never `transition: all`. Nothing animates under `prefers-reduced-motion`.
   - The static cues in rule 3 always carry the meaning on their own.
9. **Defaults are visible and smart.** Import pre-selects from real data, for example the stack found in the user's repositories. Pre-selected items carry a "from your GitHub" hint, so the user knows why they are ticked.

Polish rules from make-interfaces-feel-better, applied everywhere:
- Concentric radii: outer radius = inner radius + padding.
- Shadows for elevation, borders for structure and state.
- `text-wrap: balance` on headings.
- Image outlines at `oklch(0 0 0 / .1)` in light and `oklch(1 0 0 / .1)` in dark.
- Icon stroke matches the weight of the text beside it.
- One SVG per icon, coloured with `currentColor`.

## 3. Screens (v2: one-page builder)

The home page **is** the builder, as on CodeTrainer. Design: page "New: one-page builder" on the canvas.

| Screen | Job | Primary action |
|---|---|---|
| Builder `/` | **Left:** the README preview, sticky while the right side scrolls. Widgets appear in it as they are switched on, and the newest is marked "just added". **Right:** stacked sections, each with a dark bar that shows its current answer ("LOOK Terminal"): You, Look, Colour, Widgets, Tech stack, Links, Motion. | Copy README / Download ZIP |
| First visit | Empty dashed canvas, and only the username field open; the other sections are dimmed until there is data | Build my profile |
| Icon search | Inline inside the Tech stack section: search, category chips, numbered picked chips | (inline) |
| Export | Copy README (hosted links) or ZIP (files in your repository) | Copy / Download |
| Widget page `/w/[id]` | One widget, customise and copy (later) | Copy snippet |
| Landing page `/about` | Marketing page (later, task F1) | Build my profile |

Visual identity: a contribution-graph motif.
- Dotted green ground.
- Logo: a 3×3 grid of green squares.
- Panels: 2px ink border with a hard 4px shadow.
- Section bars: ink with a green square.
- Primary colour: green `#1a7f37`.
- Fonts: Space Grotesk for titles, IBM Plex Sans for text, IBM Plex Mono for labels.

## 4. Tech stack

Already in the repository and working:
- **App:** Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript strict, Tailwind 4.
- **Validation:** Zod 4.
- **State:** Zustand with `persist`.
- **ZIP and URL options:** fflate.
- **Rate limiting:** Upstash (when configured).
- **Hosting:** Vercel.

To add:
- shadcn/ui (Radix) for accessible primitives: dialog, tabs, radio group, toggle group and tooltip.
- dnd-kit for keyboard-accessible reordering.
- `unified`, `remark-gfm`, `rehype-raw` and `rehype-sanitize` with GitHub's schema, for the preview.
- Playwright and `@axe-core/playwright` for tests.

## 5. Commands

```bash
pnpm install
pnpm dev                      # http://localhost:3000
pnpm typecheck                # next typegen && tsc --noEmit
pnpm lint
pnpm test                     # vitest: renderers, escaping, encoding
pnpm test:e2e                 # playwright: flows, a11y, visual (to add)
pnpm build
pnpm check                    # all of the above except e2e
node scripts/build-icons.mjs <devicon dir>   # rebuild the icon catalogue
```

## 6. Project structure

```
src/app/            routes: / , /build/[step], /builder, /widgets, /widgets/[id], /api/w/[id], /api/gh/[user]
src/widgets/<id>/   schema + render (+ markdown, import later); registry.ts; render.ts; shared.ts
src/themes/         palettes, contrast
src/icons/          types, server loader, client loader; categories.ts (to add)
src/lib/            svg, encode, http, ratelimit, readme, workflow, zip, lint, config
src/components/     ui/ (shadcn), choice/ (ChoiceCard, ChoiceGroup, SelectionTray, CheckBadge), builder/, flows/
src/store/          profile.ts (versioned config)
tests/unit, tests/e2e, tests/visual
docs/               SPEC.md, TASKS.md, RESEARCH.md, archive/
```

## 7. Code style

- Widgets are pure functions: `(options, ctx) → SVG string`. They do no I/O and are deterministic.
- User text goes through `esc()` and nothing else. Colours go through `colour`/`hex`. Every schema caps its lengths.
- Components are small. A selection UI is always built from `ChoiceCard`, `ChoiceGroup` and `SelectionTray`; nobody hand-rolls a picker.
- Comments explain why, not what. No `transition: all`. No new styling system: Tailwind only.

## 8. Testing strategy (accessibility-testing, visual-testing, playwright-automation)

| Level | Tool | What | When |
|---|---|---|---|
| Unit | Vitest | Every widget × look × theme × mode renders valid XML; hostile text is escaped; limits; encoding round-trip; prompt toggle | every commit (exists: 44 tests) |
| Visual | Playwright screenshots of rendered SVGs, plus key screens at 1440 and 390 | Catch layout regressions in widgets and in selection states (selected, focused, hover) | every PR |
| E2E | Playwright | Home → Import (mocked GitHub) → Look → Pick → Builder → Export: ZIP contains README + assets + workflow; Copy puts a `<picture>` snippet on the clipboard | every PR |
| Accessibility | `@axe-core/playwright` on every screen, plus a keyboard-only walk through the selection flows | No serious or critical issue; every picker usable with Tab, arrows, Space, Enter and Escape | every PR |
| Cross-browser | Playwright Chromium, Firefox, WebKit | Flows above | before release |
| Rendering on GitHub | Manual: push the ZIP to a test profile repository and compare it with the preview | Camo, `<picture>`, animations | before release |

## 9. Boundaries

- **Always:**
  - escape user text;
  - validate every input with Zod;
  - keep tokens server-side;
  - pin the actions in generated workflows;
  - run `pnpm check` before committing;
  - work in thin vertical slices and commit each one.
- **Ask first:**
  - pushing to GitHub;
  - creating or changing the Vercel project or its environment variables;
  - adding a paid service;
  - adding an external font or script to the site;
  - changing the public API URL format (`/api/w/...`), because live READMEs depend on it.
- **Never:**
  - OAuth or write access to user repositories in v1;
  - storing user profiles on a server;
  - copying GPL or AGPL code;
  - recreating another product's widget design (for example Pokémon or Pac-Man);
  - icons or labels as the only selection cue.

## 10. Out of scope for v1

- Accounts and saved profiles on a server.
- Publishing straight to GitHub.
- An AI bio writer.
- A Pro tier.
- WebMCP.
- Spotify and WakaTime widgets.
- Translations of the interface. English UI first; the code is ready for i18n.

## 11. Open questions for the owner

1. **Stars target and launch date.** These decide how much of the launch tasks in TASKS.md happen before v1.
2. **The "Made with my-github-bio" line in generated READMEs.** Recommended: on by default, removable with one click.
3. **Upstash now or later.** Rate limiting already falls back to in-memory. The recommendation is to add Upstash before launch.
4. **Avatar in widgets.** Inline the user's GitHub avatar? It makes SVGs larger and needs a server fetch. The recommendation is optional and off by default.
