import { expect, test } from '@playwright/test'
import { arrange, binomial, choose, twoBalls } from '../src/lib/chance'
import { byAcid, byAmount, byHeat, ENZYMES, HALF, type EnzymeId } from '../src/lib/enzyme'
import { course, FIRST, threshold } from '../src/lib/epidemic'
import { AMINO, aminoAcid, copy, effect, GENE, mutate, translate, type Base } from '../src/lib/gene'
import { level, wavelength } from '../src/lib/hydrogen'
import { balance, STRONGEST, WEAKEST } from '../src/lib/kidney'
import { atoms, BOILING, mass, name, type Family } from '../src/lib/organic'
import { fit, squares, type Pair } from '../src/lib/regression'
import { effort, index, isSharp, refract } from '../src/lib/sight'
import { LAWS, solve } from '../src/lib/slope-field'
import { mirror, mirrorLines, SHAPES } from '../src/lib/symmetry'
import { equation, openSim, press, setControls } from './helpers'

/** The second round of chapters that had no simulation, compared with textbook laws and known values. */

test('symmetry: known shapes have the known number of mirror lines', () => {
  const lines = Object.fromEntries(Object.entries(SHAPES).map(([id, { points }]) => [id, mirrorLines(points).length]))
  expect(lines).toEqual({ triangle: 3, isosceles: 1, square: 4, rectangle: 2, parallelogram: 0, pentagon: 5, hexagon: 6, star: 5 })
  const [x, y] = mirror(mirror([0.3, -0.8], 37), 37)
  expect(x).toBeCloseTo(0.3)
  expect(y).toBeCloseTo(-0.8)
})

test('eye: glasses move the far point to infinity, and the prism has its smallest turn in the middle', () => {
  // Short sight of 2 D: sharp up to half a metre, and with −2 D to infinity.
  expect(isSharp('short', 2, 0, 0.5)).toBe(true)
  expect(isSharp('short', 2, 0, 0.6)).toBe(false)
  expect(isSharp('short', 2, -2, 1e9)).toBe(true)
  expect(effort('long', 3, 3, 0.25)).toBeCloseTo(4)
  // For the smallest turn: n = sin((A + δ)/2) / sin(A/2).
  const n = index('crown', 589)
  expect(n).toBeCloseTo(1.517, 3)
  const turns = Array.from({ length: 400 }, (_, i) => refract(60, 35 + i * 0.1, n)?.turn ?? Infinity)
  const least = Math.min(...turns)
  const rad = Math.PI / 180
  expect(Math.sin(((60 + least) / 2) * rad) / Math.sin(30 * rad)).toBeCloseTo(n, 4)
  expect(refract(40, 50, index('flint', 410))!.turn).toBeGreaterThan(refract(40, 50, index('flint', 650))!.turn)
})

test('hydrogen: the lines that are measured in the laboratory', () => {
  for (const [from, to, nm] of [[3, 2, 656.3], [4, 2, 486.1], [5, 2, 434.0], [6, 2, 410.2], [2, 1, 121.6], [4, 3, 1875]]) {
    expect(Math.abs(wavelength(from, to) / nm - 1), `${from} to ${to}`).toBeLessThan(0.001)
  }
  // Jumping in two steps gives the same energy as jumping at once.
  expect(1 / wavelength(4, 3) + 1 / wavelength(3, 2)).toBeCloseTo(1 / wavelength(4, 2), 9)
  expect(level(1)).toBeCloseTo(-13.6, 1)
})

test('organic molecules: names, formulas and boiling points', () => {
  expect(name('alkane', 1, 1, false)).toBe('methane')
  expect(name('alcohol', 5, 4, false)).toBe('pentan-2-ol')
  expect(name('alkene', 4, 3, false)).toBe('but-1-ene')
  expect(name('acid', 2, 1, false)).toBe('ethanoic acid')
  expect(mass('alcohol', 2)).toBeCloseTo(46.07, 1)
  for (const family of ['alkane', 'alkene', 'alcohol', 'acid'] as Family[]) {
    for (let n = 2; n <= 8; n++) {
      // Every CH₂ more: one carbon, two hydrogens, and a higher boiling point.
      const [a, b] = [atoms(family, n - 1), atoms(family, n)]
      expect([b.C - a.C, b.H - a.H, b.O - a.O]).toEqual([1, 2, 0])
      const [low, high] = [BOILING[family][n - 2], BOILING[family][n - 1]]
      if (low !== null) expect(high!).toBeGreaterThan(low)
    }
  }
})

test('genes: the genetic code, and what every possible change of one letter does', () => {
  expect(translate(GENE)).toBe('MVHLTPEE')
  expect(copy('ATGT')).toBe('AUGU')
  for (const [codon, amino] of [['AUG', 'M'], ['UGG', 'W'], ['UAA', '*'], ['UAG', '*'], ['UGA', '*'], ['GAA', 'E'], ['GUG', 'V'], ['AAA', 'K'], ['UUU', 'F'], ['CGC', 'R']]) expect(aminoAcid(codon), codon).toBe(amino)
  const all = [...'TCAG'].flatMap((a) => [...'TCAG'].flatMap((b) => [...'TCAG'].map((c) => aminoAcid(a + b + c))))
  // 64 codons: 3 stop signs and 20 amino acids.
  expect(all.filter((amino) => amino === '*')).toHaveLength(3)
  expect(new Set(all.filter((amino) => amino !== '*'))).toEqual(new Set(Object.keys(AMINO)))
  expect(translate(mutate(GENE, 20, 'T'))[6]).toBe('V')
  const found = new Set<string>()
  for (let place = 1; place <= GENE.length; place++) for (const base of 'ATGC') found.add(effect(mutate(GENE, place, base as Base)))
  expect(found).toEqual(new Set(['none', 'silent', 'changed', 'shorter', 'longer', 'lost']))
})

test('enzymes: half speed at Km, best values where they belong, and destroyed by heat', () => {
  expect(byAmount(HALF)).toBe(0.5)
  for (const id of Object.keys(ENZYMES) as EnzymeId[]) {
    const best = Array.from({ length: 1001 }, (_, i) => i / 10).reduce((a, b) => (byHeat(id, b) > byHeat(id, a) ? b : a))
    expect(Math.abs(best - ENZYMES[id].best)).toBeLessThan(1)
    expect(byHeat(id, best)).toBeCloseTo(1)
    expect(byHeat(id, best + 15)).toBeLessThan(0.05)
    expect(byHeat(id, best - 10)).toBeGreaterThan(0.4)
    expect(byHeat(id, best - 10)).toBeLessThan(0.6)
    expect(byAcid(id, ENZYMES[id].ph)).toBe(1)
  }
})

test('epidemic: nobody gets lost, the final size fits the theory, and vaccination stops it', () => {
  for (const [spread, days] of [[1.5, 4], [3, 8], [6, 14]]) {
    const run = course(spread, days, 0, 1500)
    for (const { open, ill, over } of run) expect(open + ill + over).toBeCloseTo(1, 6)
    // ln(s₀/s∞) = R(1 − s∞)
    const { open } = run.at(-1)!
    expect(Math.log((1 - FIRST) / open)).toBeCloseTo(spread * (1 - open), 2)
  }
  const safe = threshold(3)
  expect(safe).toBeCloseTo(2 / 3)
  const rises = (vaccinated: number) => course(3, 8, vaccinated, 20)[20].ill > FIRST
  expect(rises(safe - 0.05)).toBe(true)
  expect(rises(safe + 0.01)).toBe(false)
})

test('kidneys: what goes in comes out, within the limits of the body', () => {
  for (const [drink, sweat, salt] of [[1.5, 0.5, 5], [8, 0.2, 0], [0.5, 4, 20], [3, 2, 10]]) {
    const { urine, strength, change, signal } = balance(drink, sweat, salt)
    expect(drink + 1 - sweat - 0.5 - urine).toBeCloseTo(change)
    expect(urine * strength).toBeCloseTo(600 + 34 * salt)
    expect(strength).toBeLessThanOrEqual(STRONGEST + 1e-9)
    expect(strength).toBeGreaterThanOrEqual(WEAKEST - 1e-9)
    expect(signal).toBeGreaterThanOrEqual(0)
    expect(signal).toBeLessThanOrEqual(1 + 1e-9)
  }
})

test('best fit: no other line has smaller squares', () => {
  const points: Pair[] = [[1, 2], [2, 4.5], [3, 5], [4, 8.2], [5, 9.1], [7, 11]]
  const { slope, start, r } = fit(points)
  const best = squares(points, slope, start)
  for (const [a, b] of [[0.05, 0], [-0.05, 0], [0, 0.2], [0, -0.2], [0.05, -0.2]]) expect(squares(points, slope + a, start + b)).toBeGreaterThan(best)
  expect(r).toBeGreaterThan(0.95)
  const line = fit([[0, 3], [1, 5], [4, 11]])
  expect(line.slope).toBeCloseTo(2)
  expect(line.r).toBeCloseTo(1)
})

test('slope fields follow the exact solutions', () => {
  const end = (law: keyof typeof LAWS, start: number, x: number) => solve(law, start, x).at(-1)![1]
  expect(end('growth', 1, 10) / Math.exp(4)).toBeCloseTo(1, 5)
  expect(end('cooling', 8, 3)).toBeCloseTo(2 + 6 * Math.exp(-1.8), 5)
  expect(end('limited', 1, 4)).toBeCloseTo(6 / (1 + 5 * Math.exp(-3.6)), 4)
  expect(end('wave', 2, 5)).toBeCloseTo(2 + Math.sin(5), 5)
  // Below zero the growth with a limit falls for ever: the curve stops, and every number stays a number.
  const lost = solve('limited', -1, 10)
  expect(lost.at(-1)![0]).toBeLessThan(10)
  expect(lost.flat().every(Number.isFinite)).toBe(true)
})

test('counting: formulas, Pascal’s triangle, and chances that add up to one', () => {
  expect([choose(6, 2), choose(10, 5), arrange(6, 2), choose(4, 7)]).toEqual([15, 252, 30, 0])
  for (let n = 1; n <= 10; n++) {
    for (let k = 1; k <= n; k++) expect(choose(n, k)).toBe(choose(n - 1, k - 1) + choose(n - 1, k))
    expect(Array.from({ length: n + 1 }, (_, k) => binomial(n, 0.3, k)).reduce((a, b) => a + b, 0)).toBeCloseTo(1)
  }
  for (const back of [true, false]) {
    const { both } = twoBalls(3, 2, back)
    expect(both.reduce((sum, [top, bottom]) => sum + top / bottom, 0)).toBeCloseTo(1)
  }
  // With one red ball only, two red ones are impossible without putting it back.
  expect(twoBalls(1, 4, false).both[0][0]).toBe(0)
})

test('circle: the angle at the edge is half of the one at the centre, wherever P stands', async ({ page }) => {
  await openSim(page, 'circle-theorems')
  const at = (degrees: number) => [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)]
  for (const [a, b, p] of [[210, 330, 80], [210, 330, 270], [20, 145, 300], [350, 100, 200]]) {
    await setControls(page, { a, b, p })
    const [, centre, edge] = (await equation(page)).match(/= (\d+)\^.*= ([\d.]+)\^/)!
    // Measured from the coordinates themselves.
    const [u, v] = [a, b].map((other) => at(other).map((value, i) => value - at(p)[i]))
    const measured = (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI
    expect(Number(edge)).toBeCloseTo(measured, 0)
    expect(Number(centre)).toBeCloseTo(2 * Number(edge), 0)
  }
})

test('largest box: a sixth of the side, for every sheet', async ({ page }) => {
  await openSim(page, 'optimum-slopes')
  for (const sheet of [12, 30, 48]) {
    await setControls(page, { sheet, cut: sheet / 6 })
    const shown = await equation(page)
    expect(shown).toMatch(/V' = .* = -?0(\.0)? /)
    expect(shown).toContain(`= ${Number(((2 * sheet ** 3) / 27).toFixed(1))}\\ `)
  }
})

test('number line: a new round of the challenge fits what is on the screen', async ({ page }) => {
  await openSim(page, 'number-zoom')
  await press(page, 'Challenge mode')
  const badge = () => page.evaluate(() => window.__frame.texts.find(({ text }) => /^(Start at|Find) /.test(text))?.text ?? '')
  await expect.poll(badge).toMatch(/^Start at/)
  const [from, to] = (await badge()).replaceAll('−', '-').match(/-?\d+/g)!.map(Number)
  await setControls(page, { a: from, b: to - from })
  await expect(page.locator('.score output')).toHaveText('100')
  await setControls(page, { mode: 'zoom' })
  await expect.poll(badge).toMatch(/^Find/)
  await setControls(page, { x: Number((await badge()).match(/[\d.]+/)![0]) })
  await expect(page.locator('.score output')).toHaveText('100')
})
