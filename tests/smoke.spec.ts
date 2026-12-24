import { expect, test } from '@playwright/test'
import { sims as catalog } from '../src/lib/registry'
import { driveToExtremes, latestFrame, openSim } from './helpers'

const sims = [
  'function-transformer',
  'unit-circle',
  'fractions-lab',
  'area-under-curve',
  'projectile-motion',
  'wave-interference',
  'circuit-builder',
  'force-ramp',
  'balance-equations',
  'coordinate-plane',
  'quadratic-explorer',
  'ratio-percent',
  'circle-pi',
  'derivative-visualizer',
  'geometry-transformations',
  'probability-lab',
  'data-distributions',
  'optics-bench',
  'energy-skate-park',
  'collisions-lab',
  'pendulum-springs',
  'sound-harmonics',
  'ph-scale',
  'balancing-equations',
  'atomic-explorer',
  'periodic-trends',
  'gas-laws',
  'titration-lab',
  'solutions-concentration',
  'electrolysis-water',
  'carbon-compounds',
  'mole-concept',
  'fourier-series',
  'cell-explorer',
  'solar-system',
  'dna-genetics',
  'neural-network',
  'sorting-visualizer',
  'ac-circuits',
  'rotational-motion',
  'molecular-viewer',
  'ecosystem',
  'electromagnetic-induction',
  'half-life',
  'photosynthesis',
  'photoelectric-effect',
  'chemical-equilibrium',
  'osmosis',
  'logic-gates',
  'normal-distribution',
  'vectors-matrices',
  'number-line',
  'place-value',
  'plate-tectonics',
  'shapes',
  'angles-symmetry',
  'number-zoom',
  'data-charts',
  'digestion-breathing',
  'eye-prism',
  'levers-pressure',
  'atom-light',
  'organic-molecules',
  'dna-protein',
  'enzymes',
  'epidemic',
  'kidneys',
  'circle-theorems',
  'correlation',
  'optimum-slopes',
  'counting-trees',
  'motion-graphs',
  'electric-field',
  'magnetic-current',
  'heating-curve',
  'reaction-rate',
  'reactivity-series',
  'separating-mixtures',
  'reaction-energy',
  'cell-division',
  'heart',
  'natural-selection',
  'reflex',
  'pythagoras',
  'two-lines',
  'solids',
  'sequences',
  'rectifier',
  'op-amp',
  'transistor-amplifier',
  'transformer',
  'three-phase',
  'mohrs-circle',
  'heat-engine',
  'pipe-flow',
  'vibration',
  'sampling',
  'flip-flops',
  'root-locus',
  'graph-paths',
  'money',
  'water-cycle',
  'magnets',
  'light-shadow',
  'filters',
  'beam-bending',
  'pid-control',
  'gears',
  'truss-bridge',
  'times-tables',
  'clock-time',
  'area-perimeter',
  'states-of-matter',
  'day-night',
  'food-chain',
]

for (const id of sims) {
  test(`sim ${id} loads, renders and survives extreme settings`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.on('pageerror', (err) => errors.push(err.message))

    await openSim(page, id)
    await expect(page.locator('canvas')).toBeVisible()
    await expect(page.locator('.equation')).not.toBeEmpty()
    await expect(page.locator('.notes')).toContainText('What to notice')
    await expect(page.locator('.controls input, .controls select').first()).toBeVisible()
    await expect(page.locator('.materials')).toHaveAttribute('href', `/teachers/#${id}`)

    if (id !== 'molecular-viewer' && id !== 'solar-system') {
      await page.setViewportSize({ width: 390, height: 844 })
      const { texts } = await latestFrame(page)
      expect(texts.filter((text) => text.overflow > 2), 'text cut off on a phone').toEqual([])
      await page.setViewportSize({ width: 1280, height: 720 })
    }

    // Draw a frame with each dropdown option
    // because a crash while drawing only shows up there.
    for (const select of await page.locator('.controls select').all()) {
      for (const option of await select.locator('option').all()) {
        await select.selectOption((await option.getAttribute('value'))!)
        await latestFrame(page)
      }
    }
    expect(await page.evaluate(driveToExtremes)).toEqual([])
    await latestFrame(page)
    expect(errors).toEqual([])
  })
}

test('home catalog lists every sim', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('a.card')).toHaveCount(sims.length)
  // A missing translation shows its key, such as "title.unit-circle".
  await expect(page.locator('a.card h2', { hasText: /^title\./ })).toHaveCount(0)
})

test('teachers page has a worksheet per sim', async ({ page }) => {
  await page.goto('/teachers/')
  await expect(page.locator('.ws-row')).toHaveCount(sims.length)
})

test('score row stays hidden outside challenge mode', async ({ page }) => {
  await page.goto('/sims/function-transformer/')
  await expect(page.locator('.score')).toBeHidden()
})

test('Hindi worksheets render on the teachers page', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('k12.locale', 'hi'))
  await page.goto('/teachers/#function-transformer/answers')
  const sheet = page.locator('.ws')
  await expect(sheet).toContainText('अधिगम उद्देश्य')
  await expect(sheet).toContainText('निर्देशित गतिविधि')
  await expect(sheet.locator('.answer').first()).toContainText('हर बिंदु')
})

test('home search filters sims by text', async ({ page }) => {
  await page.goto('/')
  await page.fill('#sim-search', 'titration')
  await expect(page.locator('#cards-grid a.card')).toHaveCount(1)
  await expect(page.locator('#cards-grid a.card')).toContainText('Titration Lab')
})

test('browse pages exist for class, subject and topic', async ({ page }) => {
  await page.goto('/class/10/')
  await expect(page.locator('h1')).toContainText('Class 10')
  await expect(page.locator('.cards .card').first()).toBeVisible()

  await page.goto('/subject/chemistry/')
  await expect(page.locator('.cards .card')).toHaveCount(catalog.filter((sim) => sim.subject === 'chemistry').length)

  await page.goto('/topic/acids-bases/')
  await expect(page.locator('.cards .card')).toHaveCount(2)
})

test('web manifest, icons and sitemap are served', async ({ request }) => {
  const manifest = await request.get('/manifest.webmanifest')
  expect(manifest.ok()).toBe(true)
  const json = await manifest.json()
  expect(json.name).toBe('Kautuhal')
  for (const icon of json.icons as { src: string }[]) {
    const res = await request.get(icon.src)
    expect(res.ok()).toBe(true)
  }
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).toContain('<urlset')
})
