# Kautuhal

Interactive math and physics simulations for grades 5–12 that run entirely in the
browser. No accounts, no backend, no tracking.

The catalog has 34 simulations (math, physics, chemistry and biology), each with a
worksheet and standards mapping at `/teachers/`.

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
```

## Structure

```
index.html                     catalog page
teachers/index.html            worksheets + standards mapping
sims/<id>/index.html           one HTML entry per simulation
src/
  lib/
    shell.ts                   reusable sim layout (canvas, sliders, score, notes)
    i18n.ts                    UI strings (en, hi)
    registry.ts                simulation catalog + curriculum tags
    worksheets.ts              teacher worksheet content
    draw.ts                    shared canvas helpers (axes, curves, arrows)
    render.ts                  KaTeX helper
  pages/home.ts                catalog page logic
  pages/teachers.ts            teacher materials page
  sims/<id>/main.ts            simulation logic
  styles/global.css            shared styles
public/                        copied as-is (favicon, 404, .htaccess)
```

## Adding a simulation

1. Add `sims/<id>/index.html` pointing at `/src/sims/<id>/main.ts`.
2. Build the sim in `src/sims/<id>/main.ts` with `SimShell` from `src/lib/shell.ts`.
3. Register it in `src/lib/registry.ts` (title, grades, curriculum tags).
4. Add the HTML entry to the `input` map in `vite.config.ts`.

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

`.github/workflows/deploy.yml` builds the site on every push to `main` and publishes
`dist/` to a `deploy` branch. Hostinger then pulls that branch.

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

Teacher kits (worksheet + standards mapping) ship with each sim at `/teachers/`.

## License

All rights reserved. The simulations are free to use on the website but the source is
not open source.
