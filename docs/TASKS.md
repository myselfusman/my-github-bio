# Implementation plan: my-github-bio v1

Follows [SPEC.md](SPEC.md). Sizes: XS 1 file, S 1–2, M 3–5, L 5–8 (nothing bigger).

**Rules:**
- Each task is a thin vertical slice.
- `pnpm check` must pass after every task.
- One commit per task.
- Riskiest work goes first.

**Already done** (commits `dce5db2`, `85afbdd`):
- Next.js scaffold and security headers.
- 6 widgets in 3 looks, 6 themes, light and dark, plus static variants.
- 3,676 icons.
- `/api/w/[id]` with caching and rate limiting.
- 44 unit tests and CI.

## Phase A: Design the selection system (no app code)

- [x] **A1 Redesign the selection screens on the canvas** (M). Done; the one-page builder design replaced the step screens.
  Look, Pick, Builder list, Icon picker and Gallery follow SPEC §2: thumbnails, three selected cues, a focus ring that differs from selection, a tray, and counts.
  *Accept:* the owner approves the canvas.
- [x] ~~**A2 Write the component contract** (S).~~ Dropped: selection is plain CSS (`.pick`, `.sw` in globals.css) on real inputs, so there is no component API to document.
  Write the props, states and keyboard behaviour of `ChoiceCard`, `ChoiceGroup`, `SelectionTray` and `CheckBadge` in `docs/components.md`.
  *Accept:* every state on the canvas maps to a prop.

**Checkpoint A:** the owner signs off on the design.

## Phase B: Foundation for the app UI

- [x] **B1 Push to GitHub, connect Vercel, deploy the current API** (S, *ask first*).
  *Accept:* `https://my-github-bio.vercel.app/api/w/header` returns an SVG with the security headers, and CI is green on GitHub.
  Done early because the public API URL must be fixed before anyone pastes a snippet.
- [x] **B2 Design tokens and base layout** (S).
  Tailwind theme from the canvas: colours, IBM Plex, radii and shadows. Add an app shell with header and footer.
  *Accept:* the axe check is clean on an empty page.
- [x] **B3 Choice components** (M). Done as CSS choice cards and switches with a separate focus ring; the Playwright and axe checks move to F3.
  Add `ChoiceCard`, `ChoiceGroup` (radio and checkbox), `CheckBadge` and `SelectionTray`, with keyboard support, reduced motion and press scale.
  *Accept:*
  - Playwright component tests for click, Space, arrow keys and Escape;
  - visual snapshots of the default, hover, focus, selected, and selected+focus states;
  - axe is clean.
- [x] **B4 Client-side renderer** (S). The preview renders in the browser; live widgets load from the API.
  The browser renders widgets with the same `renderWidget` and loads icons on demand. Add a `useWidgetSvg` hook that returns a blob URL.
  *Accept:* the client-rendered SVG is byte-identical to the API's (a unit test proves it).

**Checkpoint B:** CI green, live API on Vercel, owner review.

## Phase C: The one-page builder (vertical slice, risk first)

- [x] **C1 Profile store** (S).
  Versioned config in Zustand with persist, and a `compose()` function that turns the config into widget render specs.
  *Accept:* unit tests.
- [x] **C2 Builder page with live, sticky preview** (M).
  The right-hand sections are You, Look, Colour, Widgets, Links and Motion. The preview renders in the browser with the same engine as the API.
  *Accept:* toggling a widget shows or hides it at once; the build is green.
- [x] **C3 Copy README** (S).
  Hosted `<picture>` snippets from the config, with safe links only.
  *Accept:* unit test; the copied markdown renders.
- [x] **C4 `/api/gh/[user]` import** (M).
  Read profile, links and top languages; cache the result and rate-limit it.
  *Accept:* found, not-found and limited cases, and the token never leaks.
- [x] **C5 Tech stack section** (M).
  Icon search over the public index, numbered chips and reordering.
  *Accept:* search over 3,676 icons runs under 50 ms.

**Checkpoint C:** the owner builds their own profile end to end.

## Phase D: Builder and export

- [x] **D1 Builder layout and live preview** (L).
  Add the widget list with thumbnails, dnd-kit reordering, hide and delete, and the sanitised GitHub-like preview. Clicking the preview selects the widget.
  *Accept:* e2e reorder by mouse and by keyboard.
- [x] ~~**D2 Auto-built options panel** (M).~~ Dropped: hand-built sections read better than generated forms.
  Build forms from the Zod schemas: text, toggles, lists and colour. Include the terminal prompt section.
  *Accept:* every current widget is editable with no hand-written form.
- [x] **D3 Icon picker** (done in C5) (M).
  Search, categories (`src/icons/categories.ts`), a grid that loads icons on demand, a tray, and a text-tile fallback.
  *Accept:* search finds an icon by name or alias in under 50 ms over 3,676 icons, and the picker is keyboard-only usable.
- [x] **D4 README composer and lint** (M). `readme.ts`, `safeUrl`/`linkUrl` and `checks()`.
  Generate `<picture>` pairs, alt text and links (only `https:`, `mailto:` and `wa.me`). The lint has errors and warnings.
  *Accept:* unit tests; the rendered README goes through `rehype-sanitize` without losing anything.
- [x] **D5 Export** (M).
  Hosted snippet with Copy; the ZIP holds README, `assets/` (light, dark and static versions), `profile.config.json`, `SETUP.md` and the workflow with pinned SHAs.
  *Accept:* the e2e test unzips the file and checks every path; a manual push to a test profile looks the same as the preview.

**Checkpoint D:** end to end on a real GitHub test account, owner review.

## Phase E: Live and story widgets

Each one is a task: renderer, schema, tests, thumbnail and gallery entry.

- [x] **E1 Stats card** (30-day graph, total and peak) (M).
- [ ] **E2 Streak and languages** (M). Streaks are in the stats card; a top-languages widget is still to do.
- [x] **E3 Project card with branch count** (S).
- [x] **E4 Snake and every live widget, self-hosted**: the ZIP carries a workflow that refreshes them in the user's own repository (M). Hosted renderer, plus the `Platane/snk` workflow for self-hosting.
- [x] **E5 World map of clients** (M). Natural Earth dots generated at build time.
- [x] **E6 Certifications and timeline** (M).
- [x] **E7 Infra city** (L). Seeded generative SVG with no `animateTransform`.

## Phase F: Ship

- [ ] **F1 Landing page `/about`** (designed first on the canvas), plus Gallery, Widget page, Docs, Privacy and Security (M).
- [ ] **F2 Hardening pass** (S).
  - Security checklist.
  - `pnpm audit`.
  - Headers verified on production.
  - Upstash connected.
- [ ] **F3 Quality pass** (S).
  - Lighthouse 95+.
  - axe clean.
  - Cross-browser e2e.
  - 390px screens.
  - A full UI polish review with no open findings.
- [ ] **F4 Repository README for stars** (S).
  A GIF of the builder, a live demo button, the widget gallery, a contribution guide and good-first-issues.
- [ ] **F5 Launch** (owner): Show HN, Reddit, dev.to, Product Hunt, LinkedIn, and awesome-lists PRs.

**Checkpoint F:** the owner gives the go for public launch.

## Risks

| Risk | Mitigation |
|---|---|
| GitHub Camo breaks an animation | Static variants always exist; the lint warns about risky animation; manual GitHub test in D5 |
| GitHub API rate limit | CDN caching, the `github` bucket, and a self-hosted workflow that does not depend on us |
| Public API URL changes after launch | B1 fixes the URL format early; the format is versioned behind a "never change" boundary |
| Scope creep: too many widgets | Phase E is one widget per task, after the flow works end to end |
