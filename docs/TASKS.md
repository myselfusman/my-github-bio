# Implementation plan: my-github-bio v1

Follows [SPEC.md](SPEC.md). Sizes: XS 1 file, S 1–2, M 3–5, L 5–8 (nothing bigger).

**Rules from incremental-implementation:**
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

- [ ] **A1 Redesign the selection screens on the canvas** (M).
  Look, Pick, Builder list, Icon picker and Gallery follow SPEC §2: thumbnails, three selected cues, a focus ring that differs from selection, a tray, and counts.
  *Accept:* the owner approves the canvas.
- [ ] **A2 Write the component contract** (S).
  Write the props, states and keyboard behaviour of `ChoiceCard`, `ChoiceGroup`, `SelectionTray` and `CheckBadge` in `docs/components.md`.
  *Accept:* every state on the canvas maps to a prop.

**Checkpoint A:** the owner signs off on the design.

## Phase B: Foundation for the app UI

- [ ] **B1 Push to GitHub, connect Vercel, deploy the current API** (S, *ask first*).
  *Accept:* `https://my-github-bio.vercel.app/api/w/header` returns an SVG with the security headers, and CI is green on GitHub.
  Done early because the public API URL must be fixed before anyone pastes a snippet.
- [ ] **B2 Design tokens and base layout** (S).
  Tailwind theme from the canvas: colours, IBM Plex, radii and shadows. Add an app shell with header and footer.
  *Accept:* the axe check is clean on an empty page.
- [ ] **B3 Choice components** (M).
  Add `ChoiceCard`, `ChoiceGroup` (radio and checkbox), `CheckBadge` and `SelectionTray`, with keyboard support, reduced motion and press scale.
  *Accept:*
  - Playwright component tests for click, Space, arrow keys and Escape;
  - visual snapshots of the default, hover, focus, selected, and selected+focus states;
  - axe is clean.
- [ ] **B4 Client-side renderer** (S).
  The browser renders widgets with the same `renderWidget` and loads icons on demand. Add a `useWidgetSvg` hook that returns a blob URL.
  *Accept:* the client-rendered SVG is byte-identical to the API's (a unit test proves it).

**Checkpoint B:** CI green, live API on Vercel, owner review.

## Phase C: The guided flow (vertical slice, risk first)

- [ ] **C1 Profile store** (S).
  A versioned config in Zustand with persist, a migration hook and JSON import/export.
  *Accept:* unit tests for round-trip and migration from v1 config.
- [ ] **C2 `/api/gh/[user]` prefill** (M).
  Use GraphQL with a server token for profile, top repositories, languages and topics. Add caching, the `github` rate-limit bucket and an error image or JSON.
  *Accept:* mocked tests for found, not found and rate-limited cases; the token never appears in a response.
- [ ] **C3 Step 1, Import** (M).
  Add the username field. The result card has "from your GitHub" chips that the user can untick.
  *Accept:* the e2e test with a mocked API passes, and the error state matches the canvas.
- [ ] **C4 Step 2, Look** (M).
  Look and theme choice cards with live hover preview, plus an accent picker with a contrast hint.
  *Accept:* keyboard-only run, visual snapshot, axe.
- [ ] **C5 Step 3, Widgets** (M).
  Presets, a thumbnail grid by category with counts, and a tray.
  *Accept:* a preset changes the selection visibly; the tray stays in sync with the grid.

**Checkpoint C:** a new user finishes the 3 steps in under 2 minutes, which the owner tries.

## Phase D: Builder and export

- [ ] **D1 Builder layout and live preview** (L).
  Add the widget list with thumbnails, dnd-kit reordering, hide and delete, and the sanitised GitHub-like preview. Clicking the preview selects the widget.
  *Accept:* e2e reorder by mouse and by keyboard.
- [ ] **D2 Auto-built options panel** (M).
  Build forms from the Zod schemas: text, toggles, lists and colour. Include the terminal prompt section.
  *Accept:* every current widget is editable with no hand-written form.
- [ ] **D3 Icon picker** (M).
  Search, categories (`src/icons/categories.ts`), a grid that loads icons on demand, a tray, and a text-tile fallback.
  *Accept:* search finds an icon by name or alias in under 50 ms over 3,676 icons, and the picker is keyboard-only usable.
- [ ] **D4 README composer and lint** (M).
  Generate `<picture>` pairs, alt text and links (only `https:`, `mailto:` and `wa.me`). The lint has errors and warnings.
  *Accept:* unit tests; the rendered README goes through `rehype-sanitize` without losing anything.
- [ ] **D5 Export** (M).
  Hosted snippet with Copy; the ZIP holds README, `assets/` (light, dark and static versions), `profile.config.json`, `SETUP.md` and the workflow with pinned SHAs.
  *Accept:* the e2e test unzips the file and checks every path; a manual push to a test profile looks the same as the preview.

**Checkpoint D:** end to end on a real GitHub test account, owner review.

## Phase E: Live and story widgets

Each one is a task: renderer, schema, tests, thumbnail and gallery entry.

- [ ] **E1 Stats card** (30-day graph, total and peak) (M).
- [ ] **E2 Streak and languages** (M).
- [ ] **E3 Project card with branch count** (S).
- [ ] **E4 Snake** (M). Hosted renderer, plus the `Platane/snk` workflow for self-hosting.
- [ ] **E5 World map of clients** (M). Natural Earth dots generated at build time.
- [ ] **E6 Certifications and timeline** (M).
- [ ] **E7 Infra city** (L). Seeded generative SVG with no `animateTransform`.

## Phase F: Ship (shipping-and-launch)

- [ ] **F1 Pages:** Home, Gallery, Widget page, Done, Docs, Privacy and Security (M).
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
  - A make-interfaces-feel-better review in `full` mode, ending in Approve.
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
