import { expect, test } from '@playwright/test'
import { field, fieldLines, type Charge } from '../src/lib/charges'
import { halfLife, left, rateConstant } from '../src/lib/kinetics'
import { balance, displaces, METALS, type Metal } from '../src/lib/metals'
import { shares, TURN } from '../src/lib/selection'
import { area, faces, measure, type Solid } from '../src/lib/solids'
import { mix, SUBSTANCES, warm } from '../src/lib/warming'
import { equation, latestFrame, openSim, press, setControls } from './helpers'

/** The calculations behind the simulations for chapters that had none, compared with textbook laws. */

test('electric field: the slope of the potential, zero where it should be, and lines that arrive', () => {
  const pair: Charge[] = [{ q: 4, x: -1.5, y: 0 }, { q: 1, x: 1.5, y: 0 }]
  const d = 1e-4
  for (const [x, y] of [[0.3, 0.8], [-0.9, -0.5], [2, 1]]) {
    const here = field(pair, x, y)
    expect((field(pair, x - d, y).potential - field(pair, x + d, y).potential) / (2 * d)).toBeCloseTo(here.x, 3)
    expect((field(pair, x, y - d).potential - field(pair, x, y + d).potential) / (2 * d)).toBeCloseTo(here.y, 3)
  }
  // 4 µC from 2 m away is as strong as 1 µC from 1 m away.
  expect(field(pair, 0.5, 0).size).toBeCloseTo(0, 6)
  const dipole: Charge[] = [{ q: 3, x: -1, y: 0 }, { q: -3, x: 1, y: 0 }]
  const lines = fieldLines(dipole, 30)
  const arrived = lines.filter(({ points }) => Math.hypot(points.at(-1)![0] - 1, points.at(-1)![1]) < 0.12)
  expect(lines).toHaveLength(12)
  // Lines that leave to the far side make such a wide turn that they may stop on the way.
  expect(arrived.length).toBeGreaterThanOrEqual(8)
})

test('heat: energy in is energy found again, and mixing loses nothing', () => {
  const { water, iron } = SUBSTANCES
  // 1 kg of ice from −20 °C to steam of 110 °C.
  const all = 20 * 2.1 + 334 + 100 * 4.18 + 2260 + 10 * 2.0
  expect(warm(water, 1, -20, all).temperature).toBeCloseTo(110)
  expect(warm(water, 1, -20, 42 + 167)).toMatchObject({ temperature: 0, phase: 'melting', done: 0.5 })
  let before = -20
  for (let energy = 0; energy <= all; energy += 10) {
    const { temperature } = warm(water, 1, -20, energy)
    expect(temperature).toBeGreaterThanOrEqual(before)
    before = temperature
  }
  const end = mix(0.7, 90, iron.heat[0], 1, 20)
  expect(0.7 * iron.heat[0] * (90 - end)).toBeCloseTo(water.heat[1] * (end - 20))
  expect(mix(1, 80, water.heat[1], 1, 20)).toBeCloseTo(50)
})

test('rate of reaction: half-lives, the three laws, and twice as fast for 10 °C', () => {
  const k = rateConstant(25, false)
  expect(k).toBeCloseTo(0.01, 6)
  for (const order of ['0', '1', '2'] as const) {
    expect(left(order, k, 1.6, halfLife(order, k, 1.6))).toBeCloseTo(0.8)
    // The slope at any moment is the rate law.
    const [t, d] = [30, 1e-3]
    const slope = (left(order, k, 1.6, t - d) - left(order, k, 1.6, t + d)) / (2 * d)
    expect(slope).toBeCloseTo(k * left(order, k, 1.6, t) ** Number(order), 6)
  }
  expect(rateConstant(35, false) / k).toBeGreaterThan(1.8)
  expect(rateConstant(35, false) / k).toBeLessThan(2.1)
  expect(rateConstant(25, true)).toBeGreaterThan(k * 4)
})

test('metals: balanced electrons, and the order of the series', () => {
  const all: Metal[] = Object.values(METALS)
  all.forEach((metal, i) => {
    for (const [j, other] of all.entries()) {
      const [atoms, ions] = balance(metal, other)
      expect(atoms * metal.charge).toBe(ions * other.charge)
      expect(displaces(metal, other)).toBe(i < j)
    }
  })
  expect(balance(METALS.al, METALS.cu)).toEqual([2, 3])
})

test('natural selection: the odds change by the same factor in every generation', () => {
  const odds = (p: number) => p / (1 - p)
  const dark = shares(0.05, 0.2, 'dark', 20)
  dark.forEach((p, n) => expect(odds(p) / odds(0.05)).toBeCloseTo(0.8 ** -n, 6))
  const there = shares(0.05, 0.2, 'change', 2 * TURN)
  expect(there[TURN]).toBeGreaterThan(0.9)
  expect(there[2 * TURN]).toBeCloseTo(0.05)
  expect(new Set(shares(0.3, 0, 'light', 10).map((p) => p.toFixed(9))).size).toBe(1)
})

test('solids: a net has exactly the surface of the solid, at every moment of the unfolding', () => {
  const size = { a: 4, b: 3, h: 6 }
  for (const solid of ['cuboid', 'pyramid', 'cylinder', 'cone', 'sphere'] as Solid[]) {
    for (const open of solid === 'sphere' ? [0] : [0, 0.35, 0.8, 1]) {
      const all = faces(solid, size, open)
      const total = all.reduce((sum, face) => sum + area(face), 0)
      // Curved surfaces are made of 48 flat strips.
      expect(Math.abs(total / measure(solid, size).surface - 1), `${solid} ${open}`).toBeLessThan(0.008)
      if (open !== 1) continue
      // Flat: all points lie in one plane.
      const points = all.flatMap(({ points: own }) => own)
      const [o, p] = [points[0], points.find((q) => Math.hypot(q[0] - points[0][0], q[1] - points[0][1], q[2] - points[0][2]) > 1)!]
      const u = p.map((v, i) => v - o[i])
      const normals = points.map((q) => {
        const v = q.map((value, i) => value - o[i])
        return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      })
      const main = normals.reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a))
      for (const q of points) expect(Math.abs(q.reduce((sum, value, i) => sum + (value - o[i]) * main[i], 0)) / Math.hypot(...main), `${solid} is flat`).toBeLessThan(1e-6)
    }
  }
  // A cone holds a third of the cylinder around it.
  expect(measure('cone', size).volume * 3).toBeCloseTo(measure('cylinder', size).volume)
})

test('motion graphs: v² = u² + 2as for every trip', async ({ page }) => {
  await openSim(page, 'motion-graphs')
  for (const [speed, acceleration, time] of [[5, 2, 4], [-6, 1.2, 7.5], [8, -1.4, 9]]) {
    await setControls(page, { speed, acceleration, time })
    const [v, s] = [...(await equation(page)).matchAll(/= (-?[\d.]+)\\ \\text\{m/g)].map((match) => Number(match[1]))
    expect(Math.abs(v ** 2 - speed ** 2 - 2 * acceleration * s)).toBeLessThan(2)
  }
})

test('cell division: no chromosome gets lost', async ({ page }) => {
  await openSim(page, 'cell-division')
  for (const [kind, last, each] of [['mitosis', 6, 6], ['meiosis', 8, 3]] as const) {
    await setControls(page, { kind, pairs: 3, stage: last })
    const [, cells, chromosomes] = (await equation(page)).match(/(\d)\\ \\text\{cells?\} \\times (\d+)/)!
    // Six chromosomes, copied once: twelve in the end.
    expect(Number(cells) * Number(chromosomes)).toBe(12)
    expect(Number(chromosomes)).toBe(each)
  }
})

test('two lines: the solution fits both equations, and every kind of pair is named', async ({ page }) => {
  await openSim(page, 'two-lines')
  for (const [m1, c1, m2, c2] of [[2, 1, -1, 4], [0.5, -3, -2.5, 6], [-4, 9, 3, -5]]) {
    await setControls(page, { m1, c1, m2, c2 })
    const [, x, y] = (await equation(page)).match(/x = (-?[\d.]+),\\ y = (-?[\d.]+)/)!
    expect(Math.abs(m1 * Number(x) + c1 - Number(y))).toBeLessThan(0.05)
    expect(Math.abs(m2 * Number(x) + c2 - Number(y))).toBeLessThan(0.05)
  }
  await setControls(page, { m1: 2, m2: 2, c1: 1, c2: 3 })
  expect(await equation(page)).toContain('no solution')
  await setControls(page, { c2: 1 })
  expect(await equation(page)).toContain('endless')
})

test('reaction time: an early tap does not count, a real one is measured', async ({ page }) => {
  await openSim(page, 'reflex', '?mode=test')
  const says = async (word: string) => (await latestFrame(page)).texts.some(({ text }) => text.includes(word))
  // Two taps at once: the second one comes before the picture can turn green.
  await page.getByRole('button', { name: 'Tap', exact: true }).evaluate((button: HTMLButtonElement) => {
    button.click()
    button.click()
  })
  await expect.poll(() => says('Too early')).toBe(true)
  await press(page, 'Tap')
  await expect.poll(() => says('NOW'), { timeout: 8000, intervals: [40] }).toBe(true)
  await page.waitForTimeout(150)
  await press(page, 'Tap')
  const [, ms, cm] = (await equation(page)).match(/t = (\d+).*?= ([\d.]+)\\ \\text\{cm\}/)!
  expect(Number(ms)).toBeGreaterThan(140)
  expect(Math.abs(Number(cm) - 490.5 * (Number(ms) / 1000) ** 2)).toBeLessThan(0.5)
})
