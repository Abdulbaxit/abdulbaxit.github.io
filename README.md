# Abdul Basit — Personal Portfolio

Personal portfolio of Abdul Basit, Software Engineer: AI systems, LLM pipelines,
and full-stack applications.

**Live:** [abdulbaxit.github.io](https://abdulbaxit.github.io/)

## Tech

Next.js 16 (App Router, static export), React 19, Tailwind CSS 4, TypeScript.
Prettier for formatting, Vitest for tests. Deployed to GitHub Pages by GitHub
Actions.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export into ./out
npm run check    # lint, types, formatting and tests
npm run format   # apply Prettier
npm test         # tests only
```

## Where the content lives

Every fact the site renders comes from `src/content/`. Changing a detail should
not mean touching a component.

| File                      | What it holds                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `src/content/site.ts`     | Public URL, title, description                                                                                            |
| `src/content/profile.ts`  | Name, role, tagline, email, socials, hero stack, contact reasons, Cal.com link, skills, impact figures, status lines, bio |
| `src/content/projects.ts` | Works cards, grouped by `category`, and each project's case study at `/work/<slug>/`                                      |
| `src/content/notes.ts`    | Technical notes, each at `/notes/<slug>/`                                                                                 |
| `src/content/diagrams.ts` | The interactive architecture diagrams on the Works cards                                                                  |
| `src/content/types.ts`    | The shape of all of the above                                                                                             |

Also in `profile.ts`: `calLink` (the dock's **Book a call** pill),
`availability` (the hero badge), `recommendations` (quotes; the section
stays hidden while the list is empty, so only add ones you have permission
to publish) and `github` (the activity section).

Two optional services are switched on in `integrations` in
`src/content/site.ts`, and stay off while their value is `null`:

- `googleSiteVerification`: the code from Google Search Console's "HTML tag"
  verification, which adds the `google-site-verification` meta tag.
- `goatCounter`: your GoatCounter site code (the `name` in
  `name.goatcounter.com`), which adds its cookie-free visitor counter.

Google Search Console is verified with the HTML file method instead:
`public/google4d039aef351eb7e0.html` must stay, or the site loses its
verification.

Notes are also published as an RSS feed at `/feed.xml`, built by
`src/app/feed.xml/route.ts`.

Each note and case study gets its own share image, drawn at build time by
`src/app/og/[image]/route.ts` and served as `/og/<note|work>-<slug>.png`.

`/llms.txt` is generated from the same content, as a plain summary for AI
assistants and AI search.

## Structure

```
Hero          name, role · location, stack, "Email me" disc with a turning
              text ring, portrait; on the first visit a 3D "ab." coin leaps
              to the portrait spot and flips into the photo; on scroll the
              photo flies into a small top bar
Tool strip    the stack I work with, scrolling under the hero
Skills        backend / frontend + scroll-assembled illustration
About me      bento grid: bio, impact figures, location and local time, status, fun fact
Experience    timeline of roles, current ones highlighted
Education     degree and final-year project
Works         project cards with interactive architecture diagrams or
              looping app sketches (ProjectScene) that stack on scroll,
              resume; each card opens a case study at /work/<slug>/
Kind words    recommendations (hidden until there are some)
Notes         short technical write-ups with read time and a reading
              progress bar; RSS at /feed.xml
On GitHub     contribution heatmap, rebuilt daily
Contact       "Let's talk." filling with red on scroll, email, links,
              local time in Lahore
Dock          floating nav: sections, resume, search, Book a call
⌘K menu       search and jump to sections, notes and projects, plus quick actions
/uses         the hardware, tools and stack I work with
404           a small terminal: help, ls, cd, open, cv, theme
```

## Design system

`src/app/globals.css` holds the Tailwind theme and imports the rules, which
live in `src/app/styles/`: one file per part of the page, imported in cascade
order. Light and dark both paint through the `--surface-*` / `--text-*`
variables in `styles/tokens.css`, so a new surface only needs defining in its
`:root` and `.dark` blocks. Components reach them through the `text-strong`,
`text-body`, `text-muted`, `bg-surface` and `bg-raised` utilities, and every
section title goes through `SectionHeading`.

| Token            | Value                                                        |
| ---------------- | ------------------------------------------------------------ |
| Paper            | `#f2f0ee`                                                    |
| Card             | `#ffffff`                                                    |
| Ink              | `#58595b`                                                    |
| Accent           | `#e45447`                                                    |
| Gold / secondary | `#e29d51` / `#607393`                                        |
| Night            | `#0d1017`                                                    |
| Type             | Self-hosted variable Roboto via `next/font/local`, 16px body |

Motion (decoding headings, magnetic buttons, the name ripple, count-ups, the
timeline fill, the card spotlight, the cursor and the theme reveal) lives in
`PageMotion` and the small client components beside it, which share the
helpers in `src/lib/motion.ts`. The coin intro (`Intro`, timings and keyframes
in `src/lib/intro.ts`) plays once per visit, on the home page at 768px and
wider; a script in `<head>` decides before the first paint, and Esc or the
Skip button ends it. The scroll effects (`HeroFly`, `StackList`, `LetsTalk`)
share `src/lib/scroll-fx.ts`. Moving between the home page and a note uses
React's `<ViewTransition>` (React 19.3+): the page slides and the note's title
morphs into place. All of it stands down under `prefers-reduced-motion`.

## Deploying

Every push to `main`, and a daily scheduled run, triggers
`.github/workflows/deploy.yml`, which builds the static export and publishes
`./out` to GitHub Pages. It runs `npm run check` first, so nothing that fails
lint, types, formatting or tests is published; pull requests run the same
checks in `.github/workflows/ci.yml`. The daily run keeps the GitHub section
current. The workflow derives the base path from the repo name. This repo is
the user site `abdulbaxit.github.io`, so it serves from the root; old
`/portfolio/…` links are forwarded by the 404 page.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub
Actions**. With "Deploy from a branch" Pages would serve the source instead of
the build.

## Contact

- **Email:** abasita33@gmail.com
- **LinkedIn:** [Abdul Basit](https://www.linkedin.com/in/abdulbasit29/)
- **GitHub:** [Abdulbaxit](https://github.com/Abdulbaxit)
