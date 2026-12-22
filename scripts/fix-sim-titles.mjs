import { readFileSync, writeFileSync } from 'node:fs'

const titles = {
  'ph-scale': 'pH Scale',
  'balancing-equations': 'Balancing Equations',
  'atomic-explorer': 'Atomic Explorer',
  'periodic-trends': 'Periodic Trends',
  'gas-laws': 'Gas Laws',
  'titration-lab': 'Titration Lab',
  'solutions-concentration': 'Solutions &amp; Concentration',
  'electrolysis-water': 'Electrolysis of Water',
  'carbon-compounds': 'Carbon Compounds',
  'mole-concept': 'Mole Concept',
}

for (const [id, title] of Object.entries(titles)) {
  const path = `sims/${id}/index.html`
  const html = readFileSync(path, 'utf8').replace(/<title>.*?<\/title>/, `<title>${title} · Kautuhal</title>`)
  writeFileSync(path, html)
  console.log(`titled ${path}`)
}
