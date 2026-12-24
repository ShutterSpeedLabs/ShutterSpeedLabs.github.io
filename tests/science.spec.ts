import { expect, test } from '@playwright/test'
import { canvasText, equation, latestFrame, openSim, press, setControls, type Point } from './helpers'

const BLUE_ARROW = 'rgba(76, 201, 240, 0.85)'

const yAt = (points: Point[], x: number): number => {
  const i = points.findIndex((p, k) => k > 0 && p.x >= x)
  const [a, b] = [points[i - 1], points[i]]
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x)
}

test.describe('physics', () => {
  test('light below the threshold frequency frees no electrons', async ({ page }) => {
    await openSim(page, 'photoelectric-effect')
    await setControls(page, { metal: 'sodium', frequency: 5.4 })
    expect(canvasText(await latestFrame(page))).toContain('no emission')
    expect(await equation(page)).toContain('KE_{max} = hf - \\varphi = 0.00')
    // hf = 4.136 eV at 10 × 10¹⁴ Hz, minus 2.28 eV for sodium.
    await setControls(page, { frequency: 10 })
    expect(await equation(page)).toContain('= 1.86')
  })

  test('parallel resistors sit on separate branches', async ({ page }) => {
    await openSim(page, 'circuit-builder')
    const inner = async () => {
      const frame = await latestFrame(page)
      return frame.strokes.filter(
        ({ points: [a, b], points }) =>
          points.length === 2 && a.x === b.x && a.x > frame.width * 0.3 && a.x < frame.width * 0.6 && Math.abs(a.y - b.y) > 50,
      ).length
    }
    expect(await inner()).toBe(0)
    await setControls(page, { mode: 'parallel', r1: 5 })
    expect(await inner()).toBeGreaterThan(0)
    const text = canvasText(await latestFrame(page))
    expect(text).toContain('I₁ = 1.20 A')
    expect(text).toContain('I₂ = 0.60 A')
    expect(text).toContain('I = 1.80 A')
  })

  for (const [f, d0] of [[15, 30], [12, 40], [10, 14]]) {
    test(`lens rays cross at the image (f = ${f}, d₀ = ${d0})`, async ({ page }) => {
      await openSim(page, 'optics-bench')
      await setControls(page, { f, d0 })
      const { strokes } = await latestFrame(page)
      const tip = strokes.find((s) => s.color === '#4cc9f0' && s.points.length === 2)!.points[1]
      const parallel = strokes.find((s) => s.color === 'rgba(76, 201, 240, 0.6)')!.points
      const central = strokes.find((s) => s.color === 'rgba(247, 178, 103, 0.6)')!.points
      expect(Math.abs(yAt(parallel, tip.x) - tip.y)).toBeLessThan(1)
      expect(Math.abs(yAt(central, tip.x) - tip.y)).toBeLessThan(1)
    })
  }

  test('a magnifying glass spreads the rays and keeps the focal point', async ({ page }) => {
    await openSim(page, 'optics-bench')
    await setControls(page, { f: 20, d0: 10 })
    const { strokes, texts, height } = await latestFrame(page)
    const parallel = strokes.find((s) => s.color === 'rgba(76, 201, 240, 0.6)')!.points
    const focus = texts.find((t) => t.text === "F'")!
    // The ray that entered parallel to the axis crosses the axis at F'.
    expect(Math.abs(yAt(parallel, focus.x + 3) - height * 0.55)).toBeLessThan(1)
  })

  test('colliding carts come back for another run', async ({ page }) => {
    await page.clock.install()
    await openSim(page, 'collisions-lab')
    const visible: boolean[] = []
    for (let i = 0; i < 20; i++) {
      await page.clock.runFor(1000)
      const frame = await page.evaluate(() => window.__frame)
      visible.push(['m₁', 'm₂'].every((name) => frame.texts.some((t) => t.text === name && t.x > 0 && t.x < frame.width)))
    }
    expect(visible.slice(-10)).toContain(true)
    expect(visible.filter(Boolean).length).toBeGreaterThan(8)
  })

  test('carts that never meet keep their speeds, and Reset clears the target', async ({ page }) => {
    await openSim(page, 'collisions-lab')
    await setControls(page, { v1: -3, v2: 2 })
    const tex = await equation(page)
    expect(tex).toContain("v_1' = -3.00")
    expect(tex).toContain("v_2' = 2.00")
    await press(page, 'New target')
    expect(canvasText(await latestFrame(page))).toContain('Target')
    await press(page, 'Reset')
    expect(canvasText(await latestFrame(page))).not.toContain('Target')
  })

  test('the velocity arrow follows the path, and Pause can resume', async ({ page }) => {
    await page.clock.install()
    await openSim(page, 'projectile-motion')
    await setControls(page, { speed: 30, angle: 60 })
    await page.clock.runFor(100)
    const { strokes } = await page.evaluate(() => window.__frame)
    const path = strokes.find((s) => s.color === 'rgba(147, 164, 188, 0.45)')!.points
    const velocity = strokes.find((s) => s.color === 'rgba(247, 178, 103, 0.9)')!.points
    const slope = ([a, b]: Point[]) => Math.atan2(a.y - b.y, b.x - a.x) * (180 / Math.PI)
    expect(slope(velocity)).toBeCloseTo(60, 0)
    expect(Math.abs(slope(path) - 60)).toBeLessThan(1.5)

    const seconds = async () => Number((await equation(page)).match(/t = ([\d.]+)/)![1])
    await press(page, 'Launch')
    await page.clock.runFor(2000)
    await press(page, 'Pause')
    const paused = await seconds()
    expect(paused).toBeGreaterThan(1.5)
    await press(page, 'Resume')
    await page.clock.runFor(500)
    expect(await seconds()).toBeGreaterThan(paused)
  })

  test('an applied force can push the block up the ramp', async ({ page }) => {
    await page.clock.install()
    await openSim(page, 'force-ramp')
    await setControls(page, { angle: 10, applied: 60 })
    const position = async () => {
      const { texts } = await page.evaluate(() => window.__frame)
      return Number(texts.find((t) => t.text.startsWith('s = '))!.text.match(/[\d.]+/)![0])
    }
    await page.clock.runFor(100)
    const start = await position()
    await page.clock.runFor(700)
    expect(await position()).toBeLessThan(start - 0.5)
  })

  test('the tone follows string length', async ({ page }) => {
    await page.addInitScript(() => {
      OscillatorNode.prototype.start = function () {
        document.title = String(this.frequency.value)
      }
    })
    await openSim(page, 'sound-harmonics')
    await setControls(page, { n: 2, speed: 40, length: 2 })
    await press(page, 'Play tone')
    await expect(page).toHaveTitle('200')
    await setControls(page, { length: 4 })
    await press(page, 'Play tone')
    await expect(page).toHaveTitle('100')
  })

  test('plates slide past each other at a transform boundary', async ({ page }) => {
    await openSim(page, 'plate-tectonics')
    await setControls(page, { type: 'transform' })
    const { strokes } = await latestFrame(page)
    const arrows = strokes.filter((s) => s.color === '#4cc9f0').map(({ points: [a, b] }) => ({ dx: b.x - a.x, dy: b.y - a.y }))
    expect(arrows).toHaveLength(2)
    expect(arrows[0].dx).toBe(0)
    expect(arrows[0].dy).toBeCloseTo(-arrows[1].dy)
  })
})

test.describe('chemistry', () => {
  test('hydrogen has no neutrons', async ({ page }) => {
    await openSim(page, 'atomic-explorer')
    await setControls(page, { element: '1' })
    expect(await equation(page)).toContain('{}^{1}_{1}\\mathrm{H}')
  })

  test('elements carry modern group numbers', async ({ page }) => {
    await openSim(page, 'periodic-trends')
    for (const [z, group] of [[1, '1'], [2, '18'], [6, '14'], [17, '17'], [20, '2']] as const) {
      await setControls(page, { z })
      expect(await equation(page)).toMatch(new RegExp(`group} = ${group}\\b`))
    }
  })

  test('halving the pressure doubles the gas column', async ({ page }) => {
    await openSim(page, 'gas-laws')
    const column = async () => (await latestFrame(page)).rects.find((r) => r.color === 'rgba(76, 201, 240, 0.12)')!.h
    await setControls(page, { pressure: 200 })
    const small = await column()
    await setControls(page, { pressure: 100 })
    expect((await column()) / small).toBeCloseTo(2, 1)
  })

  test('an equation with no molecules is not balanced', async ({ page }) => {
    await openSim(page, 'balancing-equations')
    await press(page, 'Challenge mode')
    await setControls(page, { reaction: 'methane', c1: 0, c2: 0, c3: 0, c4: 0 })
    await expect(page.locator('.score output')).toHaveText('0')
    expect(canvasText(await latestFrame(page))).not.toContain('Balanced!')
    await setControls(page, { c1: 1, c2: 2, c3: 1, c4: 2 })
    await expect(page.locator('.score output')).toHaveText('100')
  })

  test('titration reaches pH 7 at equal volumes and draws its curve', async ({ page }) => {
    await openSim(page, 'titration-lab')
    await setControls(page, { acidVol: 30, baseVol: 30 })
    expect(await equation(page)).toContain('= 7.00')
    const curve = (await latestFrame(page)).strokes.find((s) => s.color === '#4cc9f0' && s.points.length > 100)!.points
    const rise = (i: number) => curve[i].y - curve[i + 8].y
    // Two millilitres across equivalence move the pH far more than two millilitres at the start.
    expect(rise(116)).toBeGreaterThan(rise(0) * 20)
  })
})

test.describe('biology', () => {
  test('Punnett square rows follow the mother and columns the father', async ({ page }) => {
    await openSim(page, 'dna-genetics')
    await setControls(page, { mother: 'Tt', father: 'TT' })
    const { texts } = await latestFrame(page)
    const rowsOf = (g: string) => new Set(texts.filter((t) => t.text === g).map((t) => Math.round(t.y)))
    expect(rowsOf('TT').size).toBe(1)
    expect(rowsOf('Tt').size).toBe(1)
  })

  test('water leaves in a hypertonic solution and enters in a hypotonic one', async ({ page }) => {
    await openSim(page, 'osmosis')
    const outward = async () => {
      const { strokes, width } = await latestFrame(page)
      return strokes
        .filter((s) => s.color === BLUE_ARROW && s.points.length === 2)
        .map(({ points: [tail, head] }) => Math.abs(head.x - width / 2) > Math.abs(tail.x - width / 2))
    }
    expect(await outward()).toEqual([])
    await setControls(page, { outside: 100 })
    expect(await outward()).toEqual(Array(6).fill(true))
    await setControls(page, { outside: 0 })
    await page.waitForTimeout(1500)
    expect(await outward()).toEqual(Array(6).fill(false))
  })

  test('predator and prey keep cycling without growing or dying out', async ({ page }) => {
    await page.clock.install()
    await openSim(page, 'ecosystem')
    // Thirty seconds is about fifteen cycles, enough for any drift to show.
    await page.clock.runFor(30_000)
    const rabbits: number[] = []
    for (let i = 0; i < 12; i++) {
      await page.clock.runFor(200)
      rabbits.push(Number((await equation(page)).match(/R = (\d+)/)![1]))
    }
    expect(Math.max(...rabbits)).toBeGreaterThan(40)
    expect(Math.max(...rabbits)).toBeLessThan(55)
    expect(Math.min(...rabbits)).toBeGreaterThan(8)
  })

  test('the hidden-organelle ring lands on the organelle', async ({ page }) => {
    await page.addInitScript(() => (Math.random = () => 0.95))
    await openSim(page, 'cell-explorer')
    await press(page, 'Challenge mode')
    const { arcs } = await latestFrame(page)
    const ring = arcs[arcs.length - 1]
    // 0.95 picks the last animal organelle, the lysosome, drawn as an 11-unit circle.
    const lysosome = arcs.filter((a) => a !== ring && Math.hypot(a.x - ring.x, a.y - ring.y) < 1)
    expect(lysosome).toHaveLength(1)
  })
})

test.describe('maths and computing', () => {
  test('both tails are shaded when x is below the mean', async ({ page }) => {
    await openSim(page, 'normal-distribution')
    const shaded = async () => (await latestFrame(page)).rects.filter((r) => r.color === 'rgba(242, 95, 92, 0.35)')
    await setControls(page, { x: 2 })
    const above = await shaded()
    await setControls(page, { x: -2 })
    const below = await shaded()
    expect(Math.abs(above.length - below.length)).toBeLessThanOrEqual(2)
    const { width } = await latestFrame(page)
    expect(below.some((r) => Math.abs(r.x - width / 2) < width * 0.1)).toBe(false)
  })

  test('number line hops are drawn above the line', async ({ page }) => {
    await openSim(page, 'number-line')
    for (const op of ['+', '-']) {
      await setControls(page, { op })
      // Dots and drag handles are full circles; hops are the arcs that start halfway round.
      const hops = (await latestFrame(page)).arcs.filter((a) => a.start !== 0)
      expect(hops).toHaveLength(3)
      for (const hop of hops) expect([hop.start, hop.end]).toEqual([Math.PI, Math.PI * 2])
    }
  })

  test('readouts show exact quarters and every mode', async ({ page }) => {
    await openSim(page, 'vectors-matrices')
    await setControls(page, { a: 0.25, b: 0.75 })
    expect(await equation(page)).toContain('0.25 & 0.75')
    await openSim(page, 'data-distributions')
    await setControls(page, { v1: 3, v2: 3, v3: 7, v4: 7, v5: 12 })
    expect(await equation(page)).toContain('\\text{mode} = 3,\\ 7')
  })

  test('NOT uses one input and XNOR is an XOR body with a bubble', async ({ page }) => {
    await openSim(page, 'logic-gates')
    const outline = async (gate: string) => {
      await setControls(page, { gate })
      return (await latestFrame(page)).curves
    }
    expect(await outline('XNOR')).toBe(await outline('XOR'))
    await setControls(page, { gate: 'NOT' })
    const tex = await equation(page)
    expect(tex).toContain('Y = \\overline{A}')
    expect(tex).not.toContain('B =')
  })

  test('changing the speed does not restart a sort', async ({ page }) => {
    await page.clock.install()
    await openSim(page, 'sorting-visualizer')
    await page.clock.runFor(3000)
    const comparisons = async () => Number((await equation(page)).match(/comparisons} = (\d+)/)![1])
    const before = await comparisons()
    expect(before).toBeGreaterThan(3)
    await setControls(page, { speed: 4 })
    await page.clock.runFor(300)
    expect(await comparisons()).toBeGreaterThanOrEqual(before)
  })
})

test.describe('live readouts', () => {
  for (const id of ['chemical-equilibrium', 'ecosystem', 'electromagnetic-induction', 'sorting-visualizer']) {
    test(`${id} keeps its panel in step with the animation`, async ({ page }) => {
      await openSim(page, id)
      const first = await equation(page)
      await expect.poll(() => equation(page), { timeout: 5000 }).not.toBe(first)
    })
  }

  test('osmosis volume and score settle together', async ({ page }) => {
    await openSim(page, 'osmosis')
    await setControls(page, { outside: 100 })
    await expect.poll(() => equation(page), { timeout: 8000 }).toMatch(/volume} = 5[0-2]\\%/)
  })
})

test.describe('young classes', () => {
  test('particles: same number in every state, close together until they are a gas', async ({ page }) => {
    await openSim(page, 'states-of-matter')
    const spread = async (temp: number) => {
      await setControls(page, { temp })
      await page.waitForTimeout(2500)
      const { arcs } = await latestFrame(page)
      const size = arcs[0].r
      const particles = arcs.filter((arc) => Math.abs(arc.r - size) < 0.01)
      expect(particles).toHaveLength(48)
      const heights = particles.map((p) => p.y)
      return (Math.max(...heights) - Math.min(...heights)) / size
    }
    const [solid, liquid, gas] = [await spread(-10), await spread(50), await spread(115)]
    expect(liquid).toBeLessThan(solid)
    expect(gas).toBeGreaterThan(solid * 1.5)
  })

  test('food chain: a change runs through every link', async ({ page }) => {
    await openSim(page, 'food-chain')
    const words = async (removed: string) => {
      await setControls(page, { removed })
      return (await latestFrame(page)).texts.map(({ text }) => text.match(/^(more|fewer|gone)/)?.[1]).filter(Boolean)
    }
    expect(await words('none')).toEqual([])
    expect(await words('0')).toEqual(['gone', 'fewer', 'fewer', 'fewer'])
    expect(await words('1')).toEqual(['more', 'gone', 'fewer', 'fewer'])
    expect(await words('2')).toEqual(['fewer', 'more', 'gone', 'fewer'])
    expect(await words('3')).toEqual(['more', 'fewer', 'more', 'gone'])
  })
})

test('challenge targets can always be reached', async ({ page }) => {
  const targets = async (id: string, pattern: RegExp) => {
    await openSim(page, id)
    const found: number[] = []
    for (let i = 0; i < 25; i++) {
      await press(page, 'New target')
      found.push(Number(canvasText(await latestFrame(page)).match(pattern)![1]))
    }
    return found
  }
  // Best possible: 0.597 net O₂ at full light and CO₂; 3.92 eV from sodium at 15 × 10¹⁴ Hz.
  expect(Math.max(...(await targets('photosynthesis', /Target[^\n]*? (-?\d\.\d\d)/)))).toBeLessThan(0.6)
  expect(Math.max(...(await targets('photoelectric-effect', /Target KE (\d\.\d\d)/)))).toBeLessThan(3.92)
})
