# hassan285hk.github.io

Personal portfolio of Hassan Kashif. Plain HTML, CSS and JavaScript with no build step or
dependencies, served by GitHub Pages.

## Run it

Open `index.html`, or serve the folder with any static server (for example `npx serve`).
To publish, push to `main`.

## Edit the content

Everything you'd normally change is in `assets/js/data.js`:

| Constant | What it controls |
| --- | --- |
| `ROLES` | Rotating roles in the hero, and the buttons around the lens |
| `SERVICES` | "What I do" cards |
| `SKILLS` | Skill keys, their 0–100 levels, and which are highlighted (`core`) |
| `CODE_PROJECTS` | Titles, descriptions, tags, cover art and pinned order for GitHub repos |
| `DESIGN_PROJECTS` | Design work and its images |
| `TIMELINE`, `CERTIFICATES`, `STATS` | Experience and education, certificates, About counters |
| `CONTACT` | Links, resume path, form endpoint |

The bio, page metadata and the contact links in the hero, contact section and footer are in `index.html`.

### Still to set up

- **Resume:** add `resume.pdf` to the repo root and set `CONTACT.resume` to `"./resume.pdf"`.
  The Resume button stays hidden until then.
- **Contact form:** put your [Formspree](https://formspree.io/) endpoint in `CONTACT.formEndpoint`.
  Until then the form opens the visitor's email app with the message filled in.
- **Certificates:** set `img` on a certificate to show it in the preview.

## How code projects are chosen

Repos load live from the GitHub API. Those with a `pin` number come first, and the remaining slot
goes to the most recently pushed repo. Forks and `HIDDEN_REPOS` are skipped. If the API is
unavailable, the curated entries are shown instead.

## Scroll reveals

Add `class="reveal"` to any element and it animates in once when scrolled to. With `card` or
`tray` as well it gets the robotic assemble-and-scan entrance; `data-split` on a heading gives it
the text reveal. Call `observeReveals()` after adding elements from JavaScript. Visitors who
prefer reduced motion see everything immediately.

## Files

```
index.html
assets/css/tokens.css       colors, shadows, radii, spacing, fonts (dark and light)
assets/css/base.css         reset, background, page-load motion
assets/css/components.css   cards, buttons, navbar, tabs, form, dialogs
assets/css/sections.css     layout of each section
assets/css/reveal.css       scroll-reveal animations and HUD decoration
assets/js/data.js           content
assets/js/icons.js          self-hosted icons (Simple Icons, Lucide)
assets/js/covers.js         SVG project covers
assets/js/render.js         content to markup, GitHub API
assets/js/motion.js         loader, hero lens and roles, background mesh, pointer effects
assets/js/reveal.js         ScrollReveal, RoboticCardReveal, SectionHeadingReveal
assets/js/ui.js             navigation, theme, tabs, dialogs, command palette, form
assets/js/main.js           start-up order
```
