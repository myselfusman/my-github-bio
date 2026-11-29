# Research: existing GitHub profile tools

Surveyed on 2026-11-29. Sources: the references the owner provided, the `github-readme-generator` topic (46 repos), related topics (`readme-stats`, `github-readme-stats`, generator searches), and the live builder sites.

Ignored: three `cyberpunk-2077` "enhancement suite" repos tagged with the topic. They are malware spam.

## 1. Full README builders

| Tool | Stars | Licence | What it does | Worth taking (idea only) |
|---|---|---|---|---|
| rahuldkjain/github-profile-readme-generator | 24.5k | Apache-2.0 | Long form → markdown. Skill icon grid by category, socials, add-ons (visitors, trophies, stats, streak, blog-post Actions) | Category icon picker. **JSON export / restore** of the whole form |
| maurodesouza/profile-readme-generator | 4.6k | MIT | Canvas of sections: text, image, techs, socials, stats, snake, pacman, music (Spotify), activities, profile views, border. Every feature is split into `section` (preview), `panel` (editor), `parser` (to markdown) and `importer` (from markdown). Some parsers also emit workflows (stats, activity graph, trophies). Templates, i18n, Next.js `proxy.ts` | **README importer:** paste an existing README and get editable sections back. **Per-feature module split.** Parsers that emit workflows. Spotify "now playing" and recent-activity sections. Pac-Man is a trademarked game, so we do not copy that one |
| VishwaGauravIn/github-profile-readme-maker | 1.0k | GPL-3.0 | Stats, visitors, socials, stack, donations, fun components, trophies | Nothing new. GPL, do not copy code |
| Igorcbraz/GitAscii | 354 | GPL-3.0 | Drag-and-drop canvas. Publishes dark and light SVGs to a `gitascii` branch through a GitHub App, refreshed by an Action. "Generate best profile". Pro tier | Light/dark `<picture>` pairs. Separate output branch. Template export that strips personal data. **Its write-access GitHub App is the part to avoid** |
| metawka/expressive-profile | 161 | MIT | Material 3 palette from one colour or image. Blocks, drag to reorder, shareable setup link, "make one like this" page | **One seed colour → whole palette.** Share link. Remix any profile |
| lebedevnet/ReadmeForge | 34 | MIT | Static site. localStorage autosave, versioned JSON config, Classic / Minimal / Portfolio styles, spoken-language badges | Autosave, **versioned config schema**, safe DOM rendering |
| Open-Dev-Society/openreadme | 34 | AGPL-3.0 | Bento-grid image, refreshed daily by an Action | Bento layout idea |
| MohabHindawy/readme-kit | 8 | MIT | Animated SVG banners, Google Fonts baked in as Base64. Documents which animations Camo breaks | **Its "known limitations" list:** `animateTransform`, `stroke-dashoffset` and some CSS transforms are unreliable behind Camo |
| TFQ0/animated-github-profile | 0 | MIT | Desktop studio, seven designs. A single `ProfileConfig` drives editor, preview, SVG and ZIP. ZIP holds README, config, SETUP.md, and **four header SVGs: dark/light × animated/static**. Validation errors block export; design warnings do not. Public repo import without a token. WebMCP tools let AI agents edit the config | **Animated + static (reduced-motion) variants.** Separate errors vs warnings at export. Deterministic ZIP. A sample profile that is clearly marked fictional. Changing design keeps content. Agent access through WebMCP |
| boffti/github-profile-readme | 12 | MIT | AI-agent skill. Nine profile "archetypes" from a survey of 520 profiles | **Archetype-based starting templates** (e.g. DevOps, student, freelancer) |

## 2. Single-widget services

| Tool | Stars | Kind | Worth taking |
|---|---|---|---|
| anuraghazra/github-readme-stats | 79.8k | Stats, top languages, pin cards | URL-param API. Its public instance is often rate-limited, which argues for a self-host path |
| DenverCoder1/github-readme-streak-stats | 7.2k | Streak card | — |
| tandpfun/skill-icons | 13.5k | Icon tiles | Tile style (MIT) |
| kgnio/github-profile-stats-card | 156 | Stats + 30-day graph card, 8 themes | **Live theme gallery for your own username.** Hosted *or* self-hosted with the same output |
| lpepinelli/CodeTrainerCard | 4 | Game-style card | Preview renders in the browser **with the same code as the API**. 4 h cache. Respects reduced motion. A fan design of a commercial game, so it is not a design to copy |
| sh4den/readme-animated-sweetbanner | 64 | Animated SVG banner editor | Meteors, avatar glow, particles; export as a file or as code |
| leviarista/github-profile-header-generator | 1.4k | Header image editor | Presets plus a "random" button |
| whiteSHADOW1234/TypingSVG | 309 | Typing SVG | Per-line font, colour and speed. Fonts inlined so they render on GitHub |
| x0rzavi/github-readme-terminal | 769 | Retro terminal GIF | Terminal colour schemes (dracula, nord, gruvbox…) |
| pangeran-droid/ascii-profile-card | 7 | Neofetch-style card via an Action | Workflow ignores pushes to its own output file, so it cannot loop on itself |
| pedrocatalao/github-cool-readme | 230 | Streaks, languages weighted by commits, most-downloaded releases | Dot-matrix / LED looks |
| AndrewDongminYoo/github-island | — | Isometric island. Activity decides **who visits**, not the island itself: PRs bring sea animals, reviews bring visitors, issues make reefs, stars make glints, forks make islets. Each signal is normalised to 0–1. A `--key` seed makes it deterministic | **Signal → scene mapping (0–1 per signal) for a generative widget.** Seeded randomness. Pure SVG with CSS + SMIL; `<use>` for repeats. Transparent variant for both themes. Server token kept out of the browser, with an exact allowed origin |
| Platane/snk | — | Contribution snake | Already used on the owner's profile; Action-only |

## 3. Example profile (ErAdilrasheed)

A typical "kitchen sink" profile: typing SVG, shields.io badges for every skill and social, the github-readme-stats card, streak and top languages, a view counter. Every image is hot-linked to a third-party service, so if any one of them is down or rate-limited, its image breaks. That fragility is the gap to fill.

## 4. Gaps none of them fill together

1. **Hosted and self-hosted for every widget.** kgnio does this for one card. Everyone else is one or the other.
2. **The ZIP is a complete repo:** README, `assets/`, workflow, config. Most tools hand you markdown only, which still hot-links to their servers.
3. **No write access needed.** GitAscii needs a GitHub App with write access. A download needs none.
4. **One theme across every widget.** Today people mix five services in five clashing styles.
5. **Checks for what GitHub will strip:** `target`, `style`, scripts, external fonts or images inside an SVG, animations Camo breaks.
6. **Personal "story" widgets** (a world map of clients, experience timeline, certifications, terminal-style section panels), not only GitHub numbers.
