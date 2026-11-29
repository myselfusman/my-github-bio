<div align="center">

# My GitHub Bio

**Make your GitHub profile look like you actually care about it, in about five minutes.**

[![CI](https://github.com/myselfusman/my-github-bio/actions/workflows/ci.yml/badge.svg)](https://github.com/myselfusman/my-github-bio/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-1a7f37.svg)](LICENSE) ![Next.js 16](https://img.shields.io/badge/Next.js-16-0f172a?logo=nextdotjs) ![Icons](https://img.shields.io/badge/icons-3%2C676-1a7f37)

**[Open the builder → my-github-bio.vercel.app](https://my-github-bio.vercel.app)**

<img src="docs/images/builder.png" alt="The builder: your README on the left, the options on the right" width="100%">

</div>

## What is this?

Your GitHub profile is often the first thing a recruiter or client opens. Most of us leave it empty because making it look good means wrestling with SVG, badges and five different services that don't match.

My GitHub Bio fixes that. You type your username and pick what you want on the right. Your profile builds itself on the left while you watch. When it looks right, you copy it or download it. That's it.

No sign-up. No access to your GitHub account. Your choices stay in your own browser.

## What you can add

### A header that introduces you

Your name, what you do, a few tags and a status line like "open to remote roles". It comes in three looks:

- **Terminal**, if you like the command line. The prompt is optional and you can make it say whatever you want, not just `you@dev`.
- **Clean**, if you don't. No code, just calm cards.
- **Bold**, if you want people to remember your name.

<img src="docs/images/looks.png" alt="The same header in the Terminal, Clean and Bold looks" width="100%">

### Your tech stack

Search 3,676 icons by name (`docker`, `figma`, `k8s`…), drag them into the order you like and group them. There's a "learning next" row for things you're still picking up. When you import your profile, we suggest a stack from the languages in your repositories.

<img src="docs/images/stack.png" alt="Tech stack tiles grouped into cloud, CI/CD and learning next" width="100%">

### Contact buttons

LinkedIn, email, WhatsApp, portfolio, X, YouTube and more. You don't need full links. Type `myself-usman` for LinkedIn or `@usman` for X and we build the URL. For WhatsApp, a phone number is enough.

<img src="docs/images/buttons.png" alt="Pill buttons for Portfolio, LinkedIn, Email, WhatsApp and Upwork" width="100%">

### Numbers that tell your story

Years of experience, projects shipped, countries worked with. Up to six, with your own labels.

<img src="docs/images/numbers.png" alt="Four numbers: 5+ years, 100+ websites, 11 countries, 11 certifications" width="100%">

### GitHub stats that update themselves

Your last 30 days as a graph, plus your busiest day, your current and longest streak, and your total for the year. You never touch it again: it refreshes on its own every few hours.

<img src="docs/images/stats.png" alt="A 30-day contribution graph with streaks and a yearly total" width="100%">

### A contribution snake

Your contribution graph from the last year, with a snake that eats every day you committed something.

<img src="docs/images/snake.png" alt="The contribution graph with a snake moving across it" width="100%">

### A contribution garden

The same year, but as a garden. Quiet days are bare soil, busy days grow leaves and flowers, and your best day gets a sunflower. In dark mode it's a night garden with fireflies. In light mode it's daytime, with butterflies. A rain cloud drifts past now and then.

<img src="docs/images/garden.png" alt="The contribution garden at night and during the day" width="100%">

### A map of where you've worked

Pick your home country and any of 236 others. Arcs fly from your home to each one. Add as many as you like: the map lightens the arcs and wraps the country names so it stays readable even with every country on it.

<img src="docs/images/worldmap.png" alt="A dotted world map with arcs from Pakistan to 11 countries" width="100%">

### And the rest

- **Six colour themes and your own accent colour.** Every widget comes in light and dark, and GitHub shows each visitor the one that matches their setting.
- **Import from GitHub.** Type your username and press Import. Your name, bio, location, links and stack fill in.
- **Drag to reorder.** Put your widgets in any order, and click one in the preview to jump to its settings.
- **Section headers and a footer** to hold a long profile together.
- **Motion that knows when to stop.** Every animated widget has a still version for people who turn animations off.

## How to use it

1. Open **[my-github-bio.vercel.app](https://my-github-bio.vercel.app)** and type your GitHub username.
2. Work down the sections on the right. Switch widgets on and off and fill in your details.
3. Choose how to take it home:
   - **Copy README** gives you text to paste. The images are served from this site.
   - **Download ZIP** gives you the README plus every image as a file. Upload it to your repository and it keeps working even if this site disappears. The ZIP has a short `SETUP.md` that walks you through it.
4. Paste it into the `README.md` of the repository named exactly like your username (for example `octocat/octocat`).

## Use a single widget

Every widget is just an image URL, so you can put one into any README:

```
https://my-github-bio.vercel.app/api/w/<widget>?o=<options>&theme=midnight&mode=dark
```

The builder writes these for you. Change `theme` (`midnight`, `github`, `dracula`, `nord`, `gruvbox`, `paper`) or `mode` (`dark`, `light`) by hand if you like. Add `static=1` for the version without animation.

## Run it yourself

You need Node 22 and pnpm.

```bash
git clone https://github.com/myselfusman/my-github-bio
cd my-github-bio
pnpm install
pnpm dev          # http://localhost:3000
pnpm check        # types, lint, tests and a production build
```

It deploys to Vercel as it is, with no settings to change. Snippets automatically use whatever address Vercel gives your project, and your custom domain once you add one. Every environment variable is optional. See [.env.example](.env.example).

## Privacy and safety

- We never ask you to sign in, and we can't write to your GitHub account.
- What you type stays in your browser. Nothing is stored on our side.
- The only outside service we talk to is GitHub, to read public profile data.
- Everything you type is checked and escaped before it goes into an image, and the images can't run scripts.

More in [SECURITY.md](SECURITY.md).

## Contributing

Ideas, bug reports and new widgets are all welcome.

- A widget is a single folder in `src/widgets/`. The tests check every new widget in every theme and look automatically.
- For anything big, open an issue first so we can talk it through.
- Run `pnpm check` before sending a pull request.

## Credits

- Icons from [Simple Icons](https://simpleicons.org) (CC0) and [Devicon](https://devicon.dev) (MIT). Brand names and logos belong to their owners. Details in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- The world map uses [Natural Earth](https://www.naturalearthdata.com) data, which is in the public domain.
- Not affiliated with GitHub.

## License

[MIT](LICENSE) © 2026 Usman Siddique. Whatever you make with it is yours.

<div align="center">

**If this saved you an evening, a ⭐ helps other people find it.**

</div>
