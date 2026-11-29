<div align="center">

# My GitHub Bio

**Build a GitHub profile README that looks good in light and dark, without writing a line of SVG.**

Pick things on the right. Your profile builds itself on the left. Copy it, or download the files.

[![CI](https://github.com/myselfusman/my-github-bio/actions/workflows/ci.yml/badge.svg)](https://github.com/myselfusman/my-github-bio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-1a7f37.svg)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-0f172a?logo=nextdotjs)
![Icons](https://img.shields.io/badge/icons-3%2C676-1a7f37)

**[Open the builder → my-github-bio.vercel.app](https://my-github-bio.vercel.app)**

<img src="docs/images/builder.png" alt="The builder: live README preview on the left, sections to pick from on the right" width="100%">

</div>

## Why another profile generator?

Most generators give you markdown that hot-links five different services, each in its own style. When one of them is down or rate-limited, your profile shows broken images.

My GitHub Bio is different:

- **One theme across every widget.** Six themes, your own accent colour, and every widget in **light and dark**. GitHub shows readers the one that matches their setting.
- **Three looks.** *Terminal* has a window and prompt, and you can turn the prompt off or write your own `user@host`. *Clean* has no code at all. *Bold* is poster-size type.
- **See it before you pick it.** Every switch, look and colour updates the live preview immediately.
- **3,676 icons** for any language, cloud, tool, social network or payment link.
- **No sign-in, no write access.** Your settings stay in your browser. You copy the result or download it. We never touch your GitHub account.
- **Accessible output.** Every image has alt text, and every animated widget has a still version for people who turn motion off.

<img src="docs/images/looks.png" alt="The same profile in the Terminal, Clean and Bold looks, with a tech stack and a numbers row" width="100%">

## Use it

1. Open the site and type your GitHub username, or start blank.
2. Go down the sections on the right: **You → Look → Colour → Widgets → Tech stack → Links → Motion**.
3. Press **Copy README** and paste it into the `README.md` of the repository named exactly like your username (`you/you`).

## Widgets

| Widget | What it shows | Status |
|---|---|---|
| Header | Name, role, chips and a status line | ✅ |
| Contact buttons | Pill buttons for any link (LinkedIn, email, portfolio, WhatsApp, …) | ✅ |
| Numbers row | Years, projects, countries, anything | ✅ |
| Tech stack | Brand icon tiles in groups, with a "learning next" row | ✅ |
| Section header and footer | Headings that hold a long profile together | ✅ |
| GitHub stats, streak, languages | Live from your GitHub activity | 🛠 next |
| Contribution snake | Your commit grid, eaten by a snake | 🛠 next |
| World map | Countries you have worked with | 🛠 planned |
| Infra city | A small server city that grows with your activity | 🛠 planned |

Each widget is also an image URL you can use on its own:

```
https://<site>/api/w/<widget>?o=<options>&theme=midnight&mode=dark
```

| Query | Values |
|---|---|
| `o` | Widget options, encoded by the builder (deflate + base64url) |
| `theme` | `midnight`, `github`, `dracula`, `nord`, `gruvbox`, `paper` |
| `mode` | `dark` or `light` |
| `accent` | Optional 6-digit hex colour |
| `static` | `1` for the version without animation |

## Run it yourself

Requires Node 22 and pnpm.

```bash
git clone https://github.com/myselfusman/my-github-bio
cd my-github-bio
pnpm install
pnpm dev          # http://localhost:3000
pnpm check       # typecheck, lint, tests, build
```

Deploy on Vercel with no settings: snippets use the address Vercel gives the project, and the custom domain once you attach one. All environment variables are optional; see [.env.example](.env.example).

## How it is built

- **Next.js 16, React 19, TypeScript, Tailwind 4.** Zod validates every input.
- **One renderer, three places.** Widgets are pure functions that turn options into SVG. The same code draws the live preview in your browser, the hosted images on the server, and (soon) the files in your ZIP.
- **Safe by default.**
  - User text is escaped.
  - Colours and sizes must match fixed patterns.
  - Icons are reduced to plain shapes at build time.
  - Images are served with a CSP that blocks scripts.
  - Requests are rate-limited.

  See [SECURITY.md](SECURITY.md).

The plan and its reasoning are in [docs/SPEC.md](docs/SPEC.md), [docs/TASKS.md](docs/TASKS.md) and [docs/RESEARCH.md](docs/RESEARCH.md).

## Contributing

New widgets, themes and fixes are welcome.

- A widget is one folder in `src/widgets/` with a schema and a render function, and the tests check it automatically in every theme and look.
- Open an issue first for anything large.
- Run `pnpm check` before sending a pull request.

## Credits

- Icons: [Simple Icons](https://simpleicons.org) (CC0) and [Devicon](https://devicon.dev) (MIT). Brand names and logos belong to their owners. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Ideas from the tools listed in [docs/RESEARCH.md](docs/RESEARCH.md).
- Not affiliated with GitHub.

## License

[MIT](LICENSE) © 2026 Usman Siddique. Profiles you make with it are yours.

<div align="center">

**If this saved you time, a ⭐ helps other developers find it.**

</div>
