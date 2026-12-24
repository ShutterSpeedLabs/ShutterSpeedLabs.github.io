# Kautuhal

Interactive simulations for kindergarten to college that run entirely in the browser.
No accounts, no backend, no tracking. After one visit the whole site also works without internet.

The catalog has 115 simulations (math, physics, chemistry, biology, computer science and engineering)
in English and Hindi. Beside every simulation there is a guide, five practice questions and a challenge.

For students:

- `/learn/`: simulations in learning order for a class (CBSE, US, UK)
- `/progress/`: stars and scores, saved only in the browser

For teachers:

- `/teachers/`: for every simulation a worksheet, the same with answers, and a 40-minute lesson plan
- `/teachers/test/`: printable tests with an answer key
- `/teachers/homework/`: homework as a link or QR code. Students send their result back as a link; the
  data is in the part after `#`, which browsers never send to the server
- Fullscreen on a simulation: a pen, a timer, and hidden results

## Stack

- **Vite + TypeScript** (no UI framework)
- **Canvas 2D** for rendering
- **KaTeX** for live equations
- **Static multi-page build** served by Hostinger

## Commands

```bash
npm install     # install dependencies
npm run dev     # local dev server with hot reload
npm run build   # type-check + build static files into dist/
npm run preview # preview the production build
npm test        # browser tests: every simulation, the science, and the page features
npm run thumbs  # retake the catalog pictures (needs a build and a running preview)
```

## Structure

```
index.html                     catalog page
teachers/, learn/, ...         one HTML entry per page (made by scripts/sync-browse.mjs)
sims/<id>/index.html           one HTML entry per simulation
src/
  lib/
    shell.ts                   the simulation page: layout, controls, dragging, share links, fullscreen
    header.ts                  the header every page shares
    cards.ts                   catalog cards, and class/subject/topic helpers
    theme.ts                   light and dark mode, including canvas colours
    i18n.ts                    UI strings (en, hi)
    registry.ts                simulation catalog + curriculum tags
    worksheets.ts              worksheet content (Hindi in worksheets-hi.ts)
    quiz.ts, guides.ts,        practice options, guided steps, and lesson openings with
      plans.ts                 common mistakes, in both languages
    progress.ts                stars and scores in the browser
    homework.ts, results.ts    homework links, result links and the teacher's class list
    paths.ts                   the learning order behind /learn/
    test-paper.ts              picks questions for a test
    board.ts, mask.ts          classroom tools in fullscreen
    beam.ts, truss.ts, pid.ts, rectifier.ts, heat.ts, locus.ts, graph.ts, flipflop.ts, signals.ts,
    charges.ts, warming.ts, kinetics.ts, metals.ts, selection.ts, solids.ts, sight.ts, hydrogen.ts,
    organic.ts, gene.ts, enzyme.ts, epidemic.ts, kidney.ts, regression.ts, chance.ts, slope-field.ts, symmetry.ts
                               the calculations behind the simulations, tested against formulas
    chart.ts                   a small graph inside a picture
    offline.ts                 starts saving the site for offline use
    draw.ts                    shared canvas helpers (axes, curves, arrows)
    render.ts                  KaTeX helper
  pages/home.ts                catalog page logic
  pages/                       one file for each other page
  sims/<id>/main.ts            simulation logic
  styles/global.css            shared styles
public/                        copied as-is (favicon, 404, .htaccess)
```

## Offline use

`npm run build` ends with `scripts/build-offline.mjs`, which lists every file and writes `dist/sw.js` from
`scripts/offline-worker.js`. The browser then saves the whole site (about 3 MB) in the background on the first
visit, unless its data saver is on. After an update only changed files are downloaded, and the old copy is kept
until the new one is complete. `npm run dev` has no offline copy.

## Adding a simulation

1. Add `sims/<id>/index.html` pointing at `/src/sims/<id>/main.ts`.
2. Build the sim in `src/sims/<id>/main.ts` with `SimShell` from `src/lib/shell.ts`.
3. Register it in `src/lib/registry.ts` (title, grades, curriculum tags).
4. Add its id to the list in `tests/smoke.spec.ts` and to the learning order in `paths.ts`, and its content:
   10 questions in `worksheets.ts` and `worksheets-hi.ts`, 5 with options in `quiz.ts`, 3 steps in `guides.ts`
   and a lesson opening with 2 common mistakes in `plans.ts`. The tests list anything that is missing.
   Answers that can be read off the simulation go in `tests/worksheets.spec.ts` too.
5. Build, run the preview, and take its pictures: `npm run thumbs <id>`.

Draw for a dark stage about 760 × 475 units in size. The shell enlarges the drawing on big
screens and translates its colours for light mode. Wrap a colour in `raw()` from `theme.ts`
when it must stay as it is, such as the colour of an indicator. To make something draggable,
pass `grab`, `drag` and `dragHint` to `SimShell`.

## Curriculum mapping

Every entry in `src/lib/registry.ts` carries tags for three curricula:

```ts
curriculum: {
  us: ['HSF-BF.B.3'],
  india: ['CBSE 11 – Relations and Functions'],
  uk: ['GCSE Algebra – Graph transformations'],
}
```

One simulation serves all three markets; only the tags differ.

## Hosting on Hostinger (subdomain)

1. In hPanel → **Domains → Subdomains**, create the subdomain (e.g. `sims.example.com`)
   and note its document root (e.g. `public_html/sims`).
2. Enable the free **SSL certificate** for that subdomain.
3. Deploy the contents of `dist/` to that document root.

The `.htaccess` shipped from `public/` adds compression, cache headers and a 404 page
on Apache/LiteSpeed.

## Deployment via Git (recommended)

`.github/workflows/publish.yml` builds and tests the site on every push. On `main`, when all tests
pass, it publishes that build to GitHub Pages and to a `deploy` branch. Hostinger then pulls that
branch. If a test fails, the published site stays as it was.

1. Push the repository to GitHub.
2. In hPanel → **Advanced → Git**, connect the repository, select the `deploy` branch,
   and set the install path to the subdomain's document root.
3. Pull (or enable auto-deploy) in hPanel.

Fallback: run `npm run build` locally and upload the contents of `dist/` with the File
Manager or FTP.

## v1 roadmap (8 simulations)

- [x] Function Transformer (math)
- [x] Fractions Lab (math)
- [x] Unit Circle → Trig Waves (math)
- [x] Area Under Curve (math)
- [x] Projectile Motion (physics)
- [x] Wave Interference (physics)
- [x] Circuit Builder (physics)
- [x] Force & Motion Ramp (physics)

## Next batch (14 sims)

Wave 1 – math (complete):

- [x] Balance Equations
- [x] Coordinate Plane & Slope
- [x] Quadratic Explorer
- [x] Ratio & Percent
- [x] Circle & Pi Explorer
- [x] Derivative Visualizer

Wave 2 – math (complete):

- [x] Geometry Transformations
- [x] Probability Lab
- [x] Data & Distributions

Wave 3 – physics (complete):

- [x] Optics Bench
- [x] Energy Skate Park
- [x] Collisions Lab
- [x] Pendulum & Springs
- [x] Sound & Harmonics


## License

All rights reserved. The simulations are free to use on the website but the source is
not open source.
