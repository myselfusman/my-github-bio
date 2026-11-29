# Plan v1 (superseded by ../SPEC.md and ../TASKS.md)

Working name: **TBD** (see "Open decisions"). Read [RESEARCH.md](RESEARCH.md) first.

## 1. What it is

A web app where someone:

1. enters their GitHub username, and we pre-fill name, bio, location, website and top languages from the public API;
2. picks an archetype or template (DevOps, Frontend, Student, Freelancer, Minimal);
3. turns widgets on or off, reorders them, and fills in their info;
4. picks one theme, which every widget follows;
5. sees a preview that matches GitHub's real rendering;
6. leaves with either:
   - **one widget:** a Copy button for Markdown or HTML, or a download of the SVG;
   - **a full profile:** `profile.zip`, ready to push to `username/username`.

## 2. Unique features we commit to

| # | Feature | Why it matters |
|---|---|---|
| U1 | **Two delivery modes for every widget.** *Hosted:* an image URL from our API on Vercel. *Self-hosted:* the SVG files plus a GitHub Actions workflow that regenerates them in the user's own repo, on an `output` branch | The profile keeps working even if our server is down or rate-limited |
| U2 | **The ZIP is a whole repo:** `README.md`, `assets/*.svg`, `.github/workflows/profile.yml`, `profile.config.json`, `SETUP.md` | Nothing is left to hand-wire |
| U3 | **No sign-in and no write access.** v1 has no OAuth at all | Safest possible model; nothing to leak |
| U4 | **One theme engine.** A seed colour, or a preset (Midnight, Dracula, Nord, Gruvbox, GitHub, Paper), produces tokens every widget uses. Light and dark pairs are made automatically as `<picture>` | Everything matches |
| U5 | **GitHub-safe lint.** It warns about anything GitHub strips or Camo breaks, missing `alt` text, oversized images, and too many external hosts | No "it looked fine in the preview" surprises |
| U6 | **Story widgets** beyond stats: world map of clients and countries, experience timeline, certification cards, terminal section panels, project cards with branch count | Profiles from the owner's own README, turned into widgets |
| U7 | **Save, share, remix.** localStorage autosave, versioned JSON config import and export, share link (config in the URL hash, never sent to a server), "make one like this" from any config | Comes back later and edits instead of starting over |
| U8 | **Same renderer everywhere.** Pure TypeScript functions turn `(options, theme, data)` into SVG. They run in the browser for preview, in the API for hosted mode, and in the Action for self-hosted mode | Preview is exact; one code path to test |
| U9 | **Accessibility built in.** `role="img"` and `aria-label` on every SVG, contrast checked against the theme. Every animated widget also exports a **static variant**, so the ZIP has dark/light × animated/static | Rare among these tools |
| U10 | **Export check with two levels.** *Errors* block export (bad URL, missing username). *Warnings* only advise (low contrast, Camo-risky animation) | From TFQ0 |
| U11 | **"Infra city"**, an original generative widget for a DevOps audience. A small isometric server rack or skyline that grows with activity: commits light windows, PRs add buildings, stars become antenna lights, repos become racks. Each signal is normalised to 0–1, and seeded so the same user always gets the same city | Idea from github-island's signal → scene mapping; the art is our own |
| U13 | **Import an existing README.** Paste markdown, or give a username to fetch `username/username`'s README. Known widgets become editable blocks; anything else is kept as a raw markdown block | From maurodesouza; nobody loses their current profile |
| U12 | **Agent access (v2).** WebMCP tools let an AI agent read and stage the same config | From TFQ0 |

## 3. Widget catalogue (v1)

**Static.** Rendered in the browser, no data needed, shipped as files:

- `header`: terminal hero (prompt, name, role, chips, status), plus minimal and banner variants
- `typing`: multi-line typing SVG, using SMIL only
- `section`: terminal-window section header (`~/about`, etc.)
- `buttons`: social and contact pill buttons (LinkedIn, Email, X, Portfolio, Resume, WhatsApp, YouTube, Dev.to…)
- `stack`: icon tile grid grouped by category, with labels and a "learning next" row
- `numbers`: stat row (years, projects, countries…)
- `worldmap`: dotted world map with a home pin, arcs to client countries and a counter
- `timeline`: experience timeline
- `certs`: featured certificates plus ticket cards
- `project`: project card (static version)
- `divider`, `footer`

**Dynamic.** Needs GitHub data, so it is either hosted or made by the Action:

- `stats`: totals plus a 30-day commit graph, with a total and a peak
- `streak`: current and longest streak
- `languages`: top languages
- `repo`: pinned repo card with live stars, language, default branch and branch count
- `snake`: contribution snake animation, light and dark. **Hosted:** our own renderer, written from scratch, draws the snake from the contribution calendar we get through GraphQL. It is cached for 6 h, so a single widget can simply be copied. **Self-hosted:** the generated workflow runs `Platane/snk` (MIT), pinned by SHA, and writes to the `output` branch

v2 ideas: Spotify now playing, recent activity (Action), blog posts from RSS (Action), WakaTime, LeetCode, an AI bio writer, an "Open to work" badge, a visitor counter.

## 4. Tech stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 (App Router) + TypeScript (strict) | Vercel-native; API routes and UI in one repo |
| UI | Tailwind CSS v4 + shadcn/ui (Radix) + lucide | Accessible primitives, owned code |
| State | Zustand + `persist` (localStorage) | Simple; supports autosave |
| Validation | Zod: one schema per widget, shared by client, API and Action | Single source of truth; also drives auto-built option forms |
| Drag to reorder | dnd-kit | Keyboard accessible |
| Preview | `unified` + `remark-gfm` + `rehype-raw` + `rehype-sanitize` (GitHub schema) | Same sanitising rules as GitHub; never raw `innerHTML` |
| ZIP | `fflate` | Small and fast, runs in the browser |
| GitHub data | GraphQL API, server-side fine-grained PAT (no permissions; public read only) | Fewer calls than REST |
| Cache / rate limit | `Cache-Control: s-maxage=14400, stale-while-revalidate=86400` on Vercel's CDN, plus Upstash Redis rate limiting (optional, free tier) | Protects the token's 5 000 requests per hour |
| Icons | simple-icons (CC0), skill-icons (MIT), our own tiles | Licences allow it; brand logos stay their owners' trademarks |
| Map | Natural Earth land (public domain), turned into a dot grid at build time | No runtime geo maths |
| Tests | Vitest (renderer snapshots, escaping fuzz), Playwright (builder flow, ZIP contents) | — |
| Lint / format | ESLint + Prettier, `tsc --noEmit` | — |
| Package manager | pnpm | Installed already |

**SVG rules learned from the owner's profile:** use system font stacks, or Base64-embedded subset fonts only. Never use external `<image>` or `@import`; the avatar is inlined as a data URI fetched server-side from `avatars.githubusercontent.com` only. SMIL and CSS keyframes work. Avoid `animateTransform` and `stroke-dashoffset`. Prefix every `id` per widget so nested SVGs do not clash. Never put `width` or `height` twice on one element.

## 5. Architecture

```
Browser (builder) ───── same renderers ─────┐
  │ config (Zustand, localStorage)          │
  │ preview: renderers → SVG → sanitised MD │
  │ export: fflate ZIP / Copy               │
  ▼                                          │
Vercel                                       │
  /api/w/[widget]?…   → validate (Zod) → GitHub GraphQL (cached) → render → SVG
  /api/prefill/[user] → public profile + top languages (cached)
                                             │
User's repo (self-hosted mode)               │
  .github/workflows/profile.yml ── runs `npx <our-cli> render profile.config.json`
                                └─ pushes SVGs to the `output` branch
```

The CLI is the same `src/widgets` code, published as an npm package in phase 3. Until then, the workflow `curl`s our hosted API and keeps the last good file as a fallback.

## 6. Folder structure

```
github_profile_generator/
├─ app/
│  ├─ page.tsx                 landing: live demo, not a sales page
│  ├─ builder/page.tsx         the full-profile builder
│  ├─ widgets/page.tsx         gallery: every widget × theme, for your username
│  ├─ widgets/[id]/page.tsx    single widget: options → Copy / Download
│  ├─ api/w/[widget]/route.ts  hosted SVG endpoint
│  ├─ api/prefill/[user]/route.ts
│  └─ layout.tsx, globals.css, not-found.tsx
├─ src/
│  ├─ widgets/
│  │  ├─ registry.ts           id → { meta, schema, render, kind: static|dynamic }
│  │  └─ <id>/{meta.ts, schema.ts, render.ts (SVG), markdown.ts (snippet), import.ts (optional), panel.tsx (options UI, if not auto-built), render.test.ts}
│  ├─ themes/{presets.ts, tokens.ts, from-seed.ts, contrast.ts}
│  ├─ lib/
│  │  ├─ svg.ts                esc(), attr(), id prefixing, frame helpers
│  │  ├─ github.ts             GraphQL client, timeouts, typed queries
│  │  ├─ http.ts               SVG response + security headers + cache headers
│  │  ├─ ratelimit.ts
│  │  ├─ readme.ts             config → README.md (markdown/HTML, picture pairs)
│  │  ├─ workflow.ts           config → profile.yml (pinned SHAs)
│  │  ├─ zip.ts                fflate packaging
│  │  ├─ lint.ts               GitHub-safe checks
│  │  └─ config.ts             versioned schema + migrations
│  ├─ components/builder/…    panels, widget list, option forms, preview, export bar
│  └─ store/profile.ts
├─ data/
│  ├─ icons/                   generated by scripts/build-icons.ts
│  └─ world-dots.json          generated by scripts/build-map.ts
├─ scripts/{build-icons.ts, build-map.ts}
├─ tests/e2e/*.spec.ts
├─ .github/
│  ├─ workflows/ci.yml         typecheck, lint, test, build, audit
│  └─ dependabot.yml
├─ .claude/skills/frontend-design/   installed
├─ docs/{RESEARCH.md, PLAN.md}
├─ next.config.ts              security headers, CSP
├─ .env.example                GITHUB_TOKEN=, UPSTASH_REDIS_REST_URL=, UPSTASH_REDIS_REST_TOKEN=
├─ .gitignore, LICENSE (MIT), README.md, SECURITY.md
└─ package.json, pnpm-lock.yaml, tsconfig.json, eslint.config.mjs, vitest.config.ts, playwright.config.ts
```

## 7. Security

| Risk | Control |
|---|---|
| **SVG / XML injection** through names, bios or labels | Every text value goes through `esc()` (`& < > " '`) in one helper. Renderers accept only typed, Zod-parsed values. Users never supply raw SVG or HTML. Fuzz tests feed `<script>`, `"><`, `]]>` and the like |
| Attribute injection through colours and sizes | Colours must match `^#?[0-9a-fA-F]{3,8}$`; numbers are clamped; theme, font and icon fields are enums only |
| Bad usernames and parameters | GitHub username regex, max length, unknown params rejected (`.strict()`) |
| **SSRF** | The server fetches only `api.github.com` and `avatars.githubusercontent.com`, with fixed hosts; never a user-supplied URL |
| `javascript:` and similar links in the README | Links allow `https:` and `mailto:` only (and `tel:`/`wa.me` for WhatsApp), checked with the `URL` parser |
| Token leakage | `GITHUB_TOKEN` exists only in Vercel env and server code (`import "server-only"`); it is a fine-grained token with no permissions; never logged |
| Abuse / cost | CDN caching, per-IP rate limit, 5 s upstream timeout, response size cap, `maxDuration` set |
| SVG opened directly in the browser | API responses carry `Content-Type: image/svg+xml`, `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src data:`, `X-Content-Type-Options: nosniff` |
| XSS in the builder preview | Rendered through `rehype-sanitize` with GitHub's schema. Generated SVG is shown through `<img src="blob:…">`, not inlined |
| Site hardening | CSP with nonces, `frame-ancestors 'none'`, HSTS, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` |
| **Generated workflow** in users' repos | Actions pinned to full commit SHAs, `permissions: contents: write` only, no extra secrets, `paths-ignore` to stop loops, `concurrency` group |
| Malicious config import / share link | Parsed with the same Zod schema and a size cap; unknown keys dropped; config version migrated |
| Supply chain | Lockfile committed, Dependabot, `pnpm audit` in CI, minimal dependencies |
| Privacy | No accounts, no database, no analytics on usernames. Config stays in the browser; the share link uses the URL hash, which is never sent to us |
| Licences | No code copied from GPL or AGPL tools (GitAscii, VishwaGauravIn, openreadme); ideas only. MIT code is credited if any is borrowed. Icon licences listed in README |

## 8. Phases

| Phase | Deliverable | Done when |
|---|---|---|
| 0. Scaffold | Next.js + TS + Tailwind + shadcn, CI, security headers, `.env.example` | `pnpm build` and CI green |
| 1. Engine | `svg.ts`, themes, registry, 6 static widgets (header, section, buttons, stack, numbers, footer) with tests | Snapshots pass; injection fuzz passes |
| 2. Builder | Username prefill, widget list with reorder, option forms from schema, sanitised live preview, lint, Copy, ZIP export, autosave, JSON import/export | Playwright: fill → ZIP has README + assets that render |
| 3. Dynamic | `/api/w/*` for stats, streak, languages, repo; caching; rate limit; workflow generator; npm CLI for self-hosting | Hosted URLs render on a test profile; Action run green |
| 4. Story widgets | world map, timeline, certs, typing, project cards, "infra city" | — |
| 5. Launch | Landing page, widget gallery, docs, GitHub repo, Vercel deploy | Live URL; Lighthouse ≥ 95; security headers verified |

Phase 5 needs the owner's go-ahead: creating the public repo and the Vercel project, and adding `GITHUB_TOKEN` in Vercel.

## 9. Decisions (2026-11-29)

1. **Output.** The site makes the files; the user downloads them. There is no publishing to GitHub and no sign-in.
   - *Full profile:* a ZIP.
   - *One widget:* a README snippet with a Copy button. The snippet points at our hosted URL `/api/w/<id>?…`, so it works with nothing else to upload, and is a `<picture>` with light and dark sources. "Download SVG" is offered beside it for anyone who wants to self-host.
   - So **static widgets have an API endpoint too**: same renderer, options in the query string, cached on the CDN.
2. **Themes.** Light and dark for every widget.
3. **Widgets.** Everything on the owner's own profile (terminal header, pill buttons, numbers row, section panels, world map, stack tiles, certs, project cards with branch count, stats card with 30-day total, snake, footer), plus "infra city".
4. **GitHub import.** Entering a username fills every selected widget it can: name, bio, location, website, company, socials from the profile, top languages, the tech stack guessed from languages and repo topics, top repos for project cards, and stats.
5. **Icons: as complete as possible.**
   - simple-icons: about 3 400 brands, CC0, including every major social network.
   - skill-icons: colour tiles, MIT.
   - devicon: MIT, as a fallback for anything else missing.
   - A searchable picker, grouped into Languages, Frontend, Backend, Mobile, DB, DevOps/Cloud, AI/ML, Tools, CMS/E-commerce, Design, OS, Social, Contact, Payments/Support and Other.
   - Icons are loaded on demand, never all bundled into the page.
   - Brand logos remain their owners' trademarks; this is noted in the README.
6. **Hosting.** Vercel `*.vercel.app` for now; a custom domain later.
7. **Licence.** MIT, in a public repo under `myselfusman`.
8. **Rate limiting.** The first layer is the CDN: identical image URLs are served from Vercel's edge cache without running a function. The second is a per-IP sliding window in `src/lib/ratelimit.ts`, using Upstash Redis (free, added from the Vercel Marketplace). If Upstash env vars are absent, it falls back to an in-memory limiter, which is fine locally. GitHub-data routes get a stricter limit than static widgets.
