# my-github-bio

Build a GitHub profile README from widgets: pick the ones you want, fill in your
details (or import them from your GitHub username), choose a theme, and either

- **download a ZIP** with `README.md`, the SVG files and a refresh workflow, ready to
  upload to your `username/username` repository, or
- **copy one widget**: a snippet you paste into any README.

Every widget comes in light and dark, and has a static version for people who
turn off animations.

> Work in progress. See [docs/SPEC.md](docs/SPEC.md) and [docs/TASKS.md](docs/TASKS.md) for the plan and
> [docs/RESEARCH.md](docs/RESEARCH.md) for what we learned from existing tools.

## Widgets

| Widget | What it shows |
|---|---|
| `header` | Terminal window with your name, role, chips and a status line |
| `section` | Terminal-style section divider (`cd ~/about`) |
| `numbers` | Big numbers with labels: years, projects, countries |
| `stack` | Brand icon tiles grouped by category, from 3 600+ icons |
| `button` | Pill button with a brand icon, for socials and contact |
| `footer` | Closing terminal line with a blinking cursor |

More are coming: world map, certifications, timeline, project cards, GitHub stats,
streak, languages, snake and "infra city".

## Use a widget directly

```
https://my-github-bio.vercel.app/api/w/<widget>?o=<options>&theme=midnight&mode=dark
```

| Query | Values |
|---|---|
| `o` | Widget options, encoded by the builder (deflate + base64url) |
| `theme` | `midnight`, `github`, `dracula`, `nord`, `gruvbox`, `paper` |
| `mode` | `dark` or `light` |
| `accent` | Optional 6-digit hex, overrides the theme accent |
| `static` | `1` for the version without animation |

## Development

Requires Node 22 and pnpm.

```bash
pnpm install
cp .env.example .env.local   # optional: GITHUB_TOKEN, Upstash
pnpm dev                     # http://localhost:3000
pnpm check                   # typecheck, lint, test, build
```

The icon catalogue in `src/generated/` is committed. To rebuild it from the latest
simple-icons and devicon:

```bash
npm pack devicon && tar xzf devicon-*.tgz
node scripts/build-icons.mjs ./package
```

## Credits

- Icons: [Simple Icons](https://simpleicons.org) (CC0) and [Devicon](https://devicon.dev) (MIT).
  Brand names and logos are trademarks of their owners.
- Ideas from the tools listed in [docs/RESEARCH.md](docs/RESEARCH.md). No code was
  copied from GPL or AGPL projects.

## Licence

[MIT](LICENSE)
