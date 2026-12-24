import { expect, test } from '@playwright/test'
import { solveBeam, type BeamInput } from '../src/lib/beam'
import { count, run } from '../src/lib/flipflop'
import { length, makeRoads, neighbours, route, search, straight, TOWNS } from '../src/lib/graph'
import { solveCycle } from '../src/lib/heat'
import { limit, poles, response } from '../src/lib/locus'
import { simulate } from '../src/lib/pid'
import { rectify } from '../src/lib/rectifier'
import { alias, quantise } from '../src/lib/signals'
import { PANELS, solveTruss } from '../src/lib/truss'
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

test.describe('engineering', () => {
  const beam: BeamInput = { support: 'simple', span: 4, load: 10, at: 2, modulus: 200, width: 100, depth: 200 }
  const EI = 200e9 * ((0.1 * 0.2 ** 3) / 12)

  test('beams agree with the textbook cases', () => {
    const middle = solveBeam(beam)
    expect(middle.maxMoment).toBeCloseTo((10 * 4) / 4)
    expect(middle.maxDeflection).toBeCloseTo(((10e3 * 4 ** 3) / (48 * EI)) * 1000, 4)
    expect(middle.maxStress).toBeCloseTo(10e3 / ((0.1 * 0.2 ** 2) / 6) / 1e6, 4)
    const tip = solveBeam({ ...beam, support: 'cantilever', at: 4 })
    expect(tip.maxMoment).toBeCloseTo(40)
    expect(tip.maxDeflection).toBeCloseTo(((10e3 * 4 ** 3) / (3 * EI)) * 1000, 3)
  })

  test('the bend, moment and shear of a beam belong together', () => {
    for (const support of ['simple', 'cantilever'] as const) {
      const { deflection, moment, shear } = solveBeam({ ...beam, support, at: 1.3 })
      const d = 1e-3
      for (let x = 0.05; x < 3.95; x += 0.1) {
        if (Math.abs(x - 1.3) < 0.02) continue
        const curvature = (deflection(x + d) - 2 * deflection(x) + deflection(x - d)) / d ** 2 / 1000
        expect(EI * curvature + moment(x) * 1000, `${support} ${x}`).toBeCloseTo(0, 0)
        expect((moment(x + d) - moment(x - d)) / (2 * d), `${support} ${x}`).toBeCloseTo(shear(x), 4)
      }
    }
  })

  test('every joint of the truss is in balance, wherever the truck stands', () => {
    for (const at of [1, 2, 3]) {
      for (const height of [1, 3.5, 6]) {
        const { joints, members, left, right } = solveTruss({ panel: 4, height, load: 100, at })
        expect(left).toBeCloseTo(100 * (1 - at / PANELS))
        joints.forEach((joint, i) => {
          let [x, y] = [0, (i === 0 ? left : 0) + (i === PANELS ? right : 0) - (i === at ? 100 : 0)]
          for (const { from, to, force } of members) {
            if (from !== i && to !== i) continue
            const other = joints[from === i ? to : from]
            const length = Math.hypot(other.x - joint.x, other.y - joint.y)
            x += (force * (other.x - joint.x)) / length
            y += (force * (other.y - joint.y)) / length
          }
          expect(Math.abs(x) + Math.abs(y)).toBeLessThan(1e-9)
        })
      }
    }
    // Method of sections: the middle top bar carries M / h.
    const { members } = solveTruss({ panel: 4, height: 3, load: 100, at: 2 })
    expect(Math.min(...members.map(({ force }) => force))).toBeCloseTo(-(50 * 8) / 3)
  })

  test('the motor answers P and PD control like a second-order system', () => {
    for (const [kp, kd] of [[10, 0], [20, 0], [20, 3]]) {
      const natural = Math.sqrt(1 + kp)
      const damping = (2.5 + kd) / (2 * natural)
      const final = kp / (1 + kp)
      const peak = final * (1 + Math.exp((-Math.PI * damping) / Math.sqrt(1 - damping ** 2)))
      const { speed } = simulate({ kp, ki: 0, kd, load: 0 })
      expect(Math.max(...speed)).toBeCloseTo(peak, 2)
      expect(speed.at(-1)!).toBeCloseTo(final, 2)
    }
    // With I the error goes away, also under load; far too much of it makes the loop unstable.
    expect(simulate({ kp: 8, ki: 6, kd: 3, load: 0.5 }).speed.at(-1)!).toBeCloseTo(1, 1)
    expect(simulate({ kp: 1, ki: 20, kd: 0, load: 0 }).stable).toBe(false)
  })

  test('filters: −3 dB and 45° at the cutoff, and the peak of the RLC filter', async ({ page }) => {
    await openSim(page, 'filters')
    for (const [circuit, phase] of [['low', '-45.0'], ['high', '45.0']]) {
      await setControls(page, { circuit, f: 1590 })
      const shown = await equation(page)
      expect(shown).toContain('= -3.0')
      expect(shown).toContain(`varphi = ${phase}`)
    }
    await setControls(page, { circuit: 'band', R: 100 })
    expect(await equation(page)).toMatch(/= 1\.000 = -?0\.0/)
    expect(await equation(page)).toContain('Q = 10.00')
  })

  test('gears: speed times torque is the same on both sides', async ({ page }) => {
    await openSim(page, 'gears')
    for (const [n1, n2] of [[8, 60], [40, 8], [17, 23]]) {
      await setControls(page, { n1, n2, speed: 60, torque: 10 })
      const [, rpm, torque] = (await equation(page)).match(/([\d.]+)\\ \\text\{rpm\},\\ ([\d.]+)/)!
      expect(Number(rpm) * Number(torque)).toBeGreaterThan(600 * 0.98)
      expect(Number(rpm) * Number(torque)).toBeLessThan(600 * 1.02)
    }
  })

  test('rectifiers agree with the integral of the wave, and the ripple with I/fC', () => {
    // The average of the part of a sine that lies above a drop.
    const average = (peak: number, drop: number) => {
      const start = Math.asin(drop / peak)
      return (peak * Math.cos(start) - drop * (Math.PI / 2 - start)) / Math.PI
    }
    const input = { circuit: 'half', peak: 12, load: 500, capacitor: 0, mains: 50 } as const
    expect(rectify(input).average).toBeCloseTo(average(12, 0.7), 3)
    expect(rectify({ ...input, circuit: 'bridge' }).average).toBeCloseTo(2 * average(12, 1.4), 3)
    for (const [circuit, pulses, top] of [['half', 1, 11.3], ['bridge', 2, 10.6]] as const) {
      const rough = top / 500 / (pulses * 50 * 1000e-6)
      const { ripple } = rectify({ ...input, circuit, capacitor: 1000 })
      // The rule of thumb is a little too large, because the capacitor does not drain for the whole period.
      expect(ripple).toBeLessThan(rough)
      expect(ripple).toBeGreaterThan(rough * 0.9)
    }
  })

  test('heat engines agree with the formulas, and work is the area of the loop', () => {
    for (const ratio of [5, 9, 20]) {
      const petrol = solveCycle('otto', 1800, 300, ratio)
      expect(petrol.efficiency).toBeCloseTo(1 - ratio ** -0.4, 6)
      const cutoff = 1800 / (300 * ratio ** 0.4)
      expect(solveCycle('diesel', 1800, 300, ratio).efficiency).toBeCloseTo(1 - (ratio ** -0.4 * (cutoff ** 1.4 - 1)) / (1.4 * (cutoff - 1)), 6)
    }
    for (const cycle of ['otto', 'diesel', 'carnot'] as const) {
      const [hot, cold] = cycle === 'carnot' ? [600, 300] : [1800, 300]
      const { parts, work, efficiency } = solveCycle(cycle, hot, cold, 9)
      const loop = parts.flat()
      const area = loop.slice(1).reduce((sum, { V, p }, i) => sum + ((V - loop[i].V) * (p + loop[i].p)) / 2, 0)
      expect(Math.abs(area / work - 1), cycle).toBeLessThan(0.005)
      expect(loop[0].p).toBeCloseTo(loop.at(-1)!.p)
      expect(efficiency).toBeLessThanOrEqual(1 - cold / hot + 1e-9)
    }
  })

  test('root locus: overshoot, the largest stable gain, and no error left', () => {
    for (const [gain, a] of [[4, 1], [10, 2], [50, 4]]) {
      const loop = { plant: 'second', gain, a, b: 4 } as const
      const peak = 1 + Math.exp((-Math.PI * a) / 2 / Math.sqrt(gain - (a * a) / 4))
      expect(Math.max(...response(loop, 40))).toBeCloseTo(peak, 3)
      expect(response(loop, 40).at(-1)!).toBeCloseTo(1, 4)
    }
    for (const [a, b] of [[1, 4], [2, 5], [4, 3]]) {
      const loop = { plant: 'third', gain: 0, a, b } as const
      const rightmost = (gain: number) => Math.max(...poles({ ...loop, gain }).map(({ re }) => re))
      const edge = limit(loop)
      expect(rightmost(edge)).toBeCloseTo(0, 6)
      expect(rightmost(edge * 0.95)).toBeLessThan(0)
      expect(rightmost(edge * 1.05)).toBeGreaterThan(0)
      // On the edge it swings with √(ab).
      expect(Math.max(...poles({ ...loop, gain: edge }).map(({ im }) => im))).toBeCloseTo(Math.sqrt(a * b), 6)
    }
  })

  test('graph search: Dijkstra and A* find the shortest of all routes, breadth-first the fewest roads', () => {
    for (let map = 1; map <= 30; map += 3) {
      const roads = makeRoads(map)
      for (const { from, to, km } of roads) expect(km).toBeGreaterThanOrEqual(straight(from, to))
      for (const [start, goal] of [[0, 9], [2, 7], [8, 1]]) {
        let [shortest, fewest] = [Infinity, Infinity]
        const walk = (town: number, seen: number[], km: number): void => {
          if (town === goal) {
            shortest = Math.min(shortest, km)
            fewest = Math.min(fewest, seen.length - 1)
          } else for (const next of neighbours(roads, town)) if (!seen.includes(next.town)) walk(next.town, [...seen, next.town], km + next.km)
        }
        walk(start, [start], 0)
        const visited = (['dijkstra', 'astar', 'breadth'] as const).map((method) => {
          const steps = search(roads, method, start, goal)
          const path = route(steps.at(-1)!.parent, goal)
          if (method === 'breadth') expect(path.length - 1).toBe(fewest)
          else expect(length(roads, path), `${method} on map ${map}`).toBe(shortest)
          return steps.length
        })
        expect(visited[1]).toBeLessThanOrEqual(visited[0])
        expect(visited[0]).toBeLessThanOrEqual(TOWNS.length)
      }
    }
  })

  test('sampling: the false wave goes through every sample', () => {
    for (const [signal, rate] of [[14, 16], [9, 10], [20, 30], [7, 5]]) {
      const slow = alias(signal, rate)
      expect(Math.abs(slow)).toBeLessThanOrEqual(rate / 2)
      for (let n = 0; n < 40; n++) expect(Math.sin((2 * Math.PI * slow * n) / rate)).toBeCloseTo(Math.sin((2 * Math.PI * signal * n) / rate), 9)
    }
    const levels = new Set(Array.from({ length: 1001 }, (_, i) => quantise(i / 500 - 1, 3).toFixed(6)))
    expect(levels.size).toBe(8)
  })

  test('counters count, registers shift, and JK flip-flops obey their table', () => {
    expect(run('counter', 4, Array(20).fill([1, 0])).map(count)).toEqual(Array.from({ length: 21 }, (_, i) => i % 16))
    expect(run('counter', 3, [[1, 0], [0, 0], [1, 0]]).map(count)).toEqual([0, 1, 1, 2])
    expect(run('shift', 4, [[1, 0], [1, 0], [0, 0], [1, 0]]).at(-1)).toEqual([1, 0, 1, 1])
    expect(run('jk', 1, [[1, 0], [0, 0], [1, 1], [1, 1], [0, 1]]).map(([q]) => q)).toEqual([0, 1, 1, 0, 1, 0])
  })

  test('vibration: the mass really swings as much as the graph says', async ({ page }) => {
    await openSim(page, 'vibration', '?damping=6&drive=2')
    const ratio = Number((await equation(page)).match(/= ([\d.]+) \\times/)![1])
    expect(ratio).toBeCloseTo(Math.sqrt(160) / 6, 1)
    // The mass is the only rounded square; let it settle, then watch it for a while.
    await page.waitForTimeout(3500)
    const heights: number[] = []
    for (let i = 0; i < 45; i++) {
      const { texts, strokes } = await latestFrame(page)
      expect(texts.length).toBeGreaterThan(0)
      // The spring is the first long zigzag: its last point sits on the mass, its first on the support.
      const spring = strokes.find(({ points }) => points.length === 15)!
      heights.push(spring.points.at(-1)!.y)
      await page.waitForTimeout(35)
    }
    const swing = (Math.max(...heights) - Math.min(...heights)) / 2
    const support = 11
    expect(Math.abs(swing / support / ratio - 1)).toBeLessThan(0.12)
  })

  test('Mohr: the circle agrees with cutting the material at an angle', async ({ page }) => {
    await openSim(page, 'mohrs-circle')
    for (const [sx, sy, txy, angle] of [[60, -20, 30, 20], [-80, 40, -50, 65], [100, 100, 60, 130]]) {
      await setControls(page, { sx, sy, txy, angle })
      const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)]
      const normal = sx * c * c + sy * s * s + 2 * txy * s * c
      const shear = (sy - sx) * s * c + txy * (c * c - s * s)
      const [, shownNormal, shownShear] = (await equation(page)).replaceAll('−', '-').match(/theta = (-?\d+).*?theta = (-?\d+)/)!
      expect(Math.abs(Number(shownNormal) - normal)).toBeLessThan(0.51)
      expect(Math.abs(Number(shownShear) - shear)).toBeLessThan(0.51)
    }
  })

  test('graph challenge: a route typed by letters earns the star, a longer one does not', async ({ page }) => {
    await openSim(page, 'graph-paths')
    await press(page, 'Challenge mode')
    const map = Number(await page.locator('#ctl-map').inputValue())
    const [start, goal] = await Promise.all(['start', 'goal'].map(async (id) => (await page.locator(`#ctl-${id}`).inputValue()).charCodeAt(0) - 65))
    const roads = makeRoads(map)
    const type = async (method: 'breadth' | 'dijkstra') => {
      const path = route(search(roads, method, start, goal).at(-1)!.parent, goal)
      for (const town of path.slice(1)) await page.keyboard.press('abcdefghij'[town])
      return path
    }
    const score = page.locator('.score output')
    const detour = await type('breadth')
    expect(Number(await score.textContent())).toBeLessThan(90)
    await expect(page.locator('.sim-stars .stars')).toHaveCount(0)
    // Pressing the last letter again takes a town back.
    for (const town of detour.slice(1).reverse()) await page.keyboard.press('abcdefghij'[town])
    await type('dijkstra')
    await expect(score).toHaveText('100')
    await expect(page.locator('.sim-stars .stars')).toHaveCount(1)
  })

  test('flip-flops: a new input waits for the clock, and the picture can be tapped', async ({ page }) => {
    await openSim(page, 'flip-flops', '?circuit=d&first=1&pulses=1')
    expect(await equation(page)).toContain('Q = 1')
    const { x, y } = (await latestFrame(page)).texts.find(({ text }) => text === 'D')!
    const box = (await page.locator('.stage canvas').boundingBox())!
    const zoom = await page.evaluate(() => Math.max(1, Math.min(document.querySelector('.stage')!.clientWidth / 760, document.querySelector('.stage')!.clientHeight / 475)))
    await page.mouse.click(box.x + x * zoom, box.y + (y + 20) * zoom)
    expect(await equation(page)).toMatch(/Q = 1.*= 0/)
    await press(page, 'Clock pulse')
    expect(await equation(page)).toContain('Q = 0')
  })
})

test.describe('young classes', () => {
  test('water cycle: what goes up comes down', async ({ page }) => {
    await openSim(page, 'water-cycle')
    for (const [heat, wind] of [[10, 3], [7, 9], [0, 5], [6, 0]]) {
      await setControls(page, { heat, wind })
      const [land, sea] = [...(await equation(page)).matchAll(/\}\}\{([\d.]+)\}/g)].map((match) => Number(match[1]))
      expect(land + sea).toBeCloseTo(heat)
      expect(land).toBeCloseTo((heat * wind) / 10)
    }
  })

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
