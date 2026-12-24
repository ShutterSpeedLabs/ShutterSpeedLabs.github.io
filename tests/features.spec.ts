import { existsSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { sims } from '../src/lib/registry'
import { equation, latestFrame, openSim, press, setControls, type Frame, type Point } from './helpers'

const valueOf = (page: Page, id: string) =>
  page.evaluate((key) => {
    const number = document.getElementById(`num-${key}`) as HTMLInputElement | null
    return number ? number.valueAsNumber : (document.getElementById(`ctl-${key}`) as HTMLSelectElement).value
  }, id)

/** Drag between two points given in canvas units. */
async function drag(page: Page, from: Point, to: Point): Promise<void> {
  const box = (await page.locator('.stage canvas').boundingBox())!
  const zoom = box.width / (await latestFrame(page)).width
  await page.mouse.move(box.x + from.x * zoom, box.y + from.y * zoom)
  await page.mouse.down()
  await page.mouse.move(box.x + to.x * zoom, box.y + to.y * zoom, { steps: 4 })
  await page.mouse.up()
}

/** Drag handles are the soft rings of 11 to 15 units. */
const handles = (frame: Frame) => frame.arcs.filter((a) => a.r >= 11 && a.r <= 15)

test.describe('dragging on the picture', () => {
  test('unit circle: the point follows the pointer', async ({ page }) => {
    await openSim(page, 'unit-circle')
    const frame = await latestFrame(page)
    const circle = frame.arcs.reduce((a, b) => (b.r > a.r ? b : a))
    await drag(page, handles(frame)[0], { x: circle.x, y: circle.y - circle.r })
    expect(await valueOf(page, 'angle')).toBe(90)
  })

  test('coordinate plane: intercept and slope', async ({ page }) => {
    await openSim(page, 'coordinate-plane')
    let [intercept, point] = handles(await latestFrame(page))
    const unit = (point.x - intercept.x) / 4
    await drag(page, intercept, { x: intercept.x, y: intercept.y + unit * 3 })
    expect(await valueOf(page, 'b')).toBe(-1)
    ;[intercept, point] = handles(await latestFrame(page))
    await drag(page, point, { x: point.x, y: intercept.y })
    expect(await valueOf(page, 'm')).toBe(0)
  })

  test('quadratic: the vertex moves and the shape stays', async ({ page }) => {
    await openSim(page, 'quadratic-explorer')
    const frame = await latestFrame(page)
    const roots = frame.arcs.filter((a) => a.r === 5).slice(-2)
    const unit = Math.abs(roots[0].x - roots[1].x) / 4
    const [vertex] = handles(frame)
    await drag(page, vertex, { x: vertex.x + unit, y: vertex.y - unit * 2 })
    // y = (x − 1)² − 2 = x² − 2x − 1
    expect([await valueOf(page, 'a'), await valueOf(page, 'b'), await valueOf(page, 'c')]).toEqual([1, -2, -1])
  })

  test('optics: object and focal point, without the bench jumping about', async ({ page }) => {
    await openSim(page, 'optics-bench')
    const [, focus, object] = handles(await latestFrame(page))
    const axis = focus.y
    const lens = (focus.x + handles(await latestFrame(page))[0].x) / 2
    const cm = (focus.x - lens) / 15
    await drag(page, object, { x: lens - 20 * cm, y: axis - 2 * cm })
    expect([await valueOf(page, 'd0'), await valueOf(page, 'h0')]).toEqual([20, 2])
  })

  test('projectile: aiming with the arrow', async ({ page }) => {
    await openSim(page, 'projectile-motion')
    const frame = await latestFrame(page)
    const [tip] = handles(frame)
    const base = frame.strokes.find((s) => s.color === 'rgba(247, 178, 103, 0.9)')!.points[0]
    await drag(page, tip, { x: base.x + 30, y: base.y - 52 })
    expect(await valueOf(page, 'angle')).toBe(60)
    expect(await valueOf(page, 'speed')).toBe(25)
  })

  test('matrices, shapes and curves', async ({ page }) => {
    await openSim(page, 'vectors-matrices')
    const [, e2] = handles(await latestFrame(page))
    const unit = Math.min((await latestFrame(page)).width, (await latestFrame(page)).height) / 8
    await drag(page, e2, { x: e2.x + unit, y: e2.y })
    expect(await equation(page)).toContain('1.00 & 1.00')

    await openSim(page, 'geometry-transformations')
    const { width, height } = await latestFrame(page)
    const square = (Math.min(width, height) - 56) / 16
    const middle = { x: width / 2 - square, y: height / 2 }
    await drag(page, middle, { x: middle.x + 3 * square, y: middle.y - 2 * square })
    expect([await valueOf(page, 'dx'), await valueOf(page, 'dy')]).toEqual([3, 2])

    await openSim(page, 'derivative-visualizer')
    const second = handles(await latestFrame(page))[1]
    await drag(page, second, { x: second.x - 20, y: second.y })
    expect(await valueOf(page, 'h')).toBeLessThan(1)

    await openSim(page, 'function-transformer')
    const [origin] = handles(await latestFrame(page))
    await drag(page, origin, { x: origin.x + 40, y: origin.y - 40 })
    expect(await valueOf(page, 'h')).toBeGreaterThan(1)
    expect(await valueOf(page, 'k')).toBe(await valueOf(page, 'h'))
  })

  test('dots, lines and time', async ({ page }) => {
    await openSim(page, 'data-distributions')
    const dots = handles(await latestFrame(page))
    await drag(page, dots[4], dots[0])
    expect(await valueOf(page, 'v5')).toBe(3)

    await openSim(page, 'number-line')
    const [start, land] = handles(await latestFrame(page))
    const step = (land.x - start.x) / 3
    await drag(page, land, { x: start.x - 2 * step, y: start.y })
    expect(await equation(page)).toContain('8 - 2 = 6')

    await openSim(page, 'normal-distribution')
    const [line] = handles(await latestFrame(page))
    await drag(page, line, { x: (await latestFrame(page)).width / 2 + 8, y: line.y })
    expect(await valueOf(page, 'x')).toBe(0)

    await openSim(page, 'half-life')
    const [now] = handles(await latestFrame(page))
    await drag(page, now, { x: now.x + 40, y: now.y })
    expect(await valueOf(page, 'time')).toBeGreaterThan(10)

    await openSim(page, 'ph-scale')
    const { width, height } = await latestFrame(page)
    await drag(page, { x: width / 2, y: height * 0.42 + 10 }, { x: 34, y: height * 0.42 + 10 })
    expect(await valueOf(page, 'ph')).toBe(0)
  })

  test('the simulations for young classes', async ({ page }) => {
    await openSim(page, 'times-tables')
    let frame = await latestFrame(page)
    const cell = frame.arcs[1].x - frame.arcs[0].x
    const corner = handles(frame).at(-1)!
    await drag(page, corner, { x: corner.x + cell * 2, y: corner.y - cell })
    expect(await equation(page)).toContain('3 \\times 8 = 24')

    await openSim(page, 'area-perimeter')
    await drag(page, handles(await latestFrame(page))[0], { x: 5000, y: 5000 })
    expect(await equation(page)).toContain('= 96')

    // Turning the long hand forward past 12 moves the hour on, and back again.
    await openSim(page, 'clock-time')
    await setControls(page, { hour: 12, minute: 55 })
    const minute = async () => handles(await latestFrame(page)).at(-1)!
    frame = await latestFrame(page)
    const face = frame.arcs.reduce((a, b) => (b.r > a.r ? b : a))
    const reach = Math.hypot((await minute()).x - face.x, (await minute()).y - face.y)
    await drag(page, await minute(), { x: face.x + reach * 0.5, y: face.y - reach * 0.87 })
    expect(await equation(page)).toContain('1{:}05')
    await drag(page, await minute(), { x: face.x - reach * 0.5, y: face.y - reach * 0.87 })
    expect(await equation(page)).toContain('12{:}55')

    await openSim(page, 'day-night')
    await setControls(page, { hour: 12 })
    frame = await latestFrame(page)
    // The child's head is the last circle of 8; the Earth is centred on the white dot of the pole.
    const pole = frame.arcs.find((arc) => arc.r === 3)!
    const head = frame.arcs.find((arc) => arc.r === 8)!
    expect(head.x).toBeLessThan(pole.x)
    await drag(page, { x: head.x + 6, y: head.y }, { x: pole.x, y: pole.y + 60 })
    expect(await equation(page)).toContain('sunset')
  })

  test('money, magnets, shadows and engineering', async ({ page }) => {
    await openSim(page, 'money')
    const tap = async (text: string) => {
      const at = (await latestFrame(page)).texts.filter((t) => t.text === text).at(-1)!
      await drag(page, at, at)
    }
    await tap('₹20')
    await tap('₹20')
    await tap('5')
    expect(await valueOf(page, 'paid')).toBe(45)
    await press(page, 'Take the money back')
    expect(await valueOf(page, 'paid')).toBe(0)

    // Let go: different ends snap together, equal ends fly apart.
    await openSim(page, 'magnets')
    await press(page, 'Let it go')
    await expect.poll(() => valueOf(page, 'distance'), { timeout: 8000 }).toBe(1)
    await setControls(page, { thing: 'north', distance: 2 })
    await press(page, 'Let it go')
    await expect.poll(() => valueOf(page, 'distance'), { timeout: 8000 }).toBe(10)

    for (const [id, slider] of [['light-shadow', 'distance'], ['beam-bending', 'at'], ['truss-bridge', 'at'], ['filters', 'f']]) {
      await openSim(page, id)
      const before = Number(await valueOf(page, slider))
      const grip = handles(await latestFrame(page))[0]
      await drag(page, grip, { x: grip.x + 160, y: grip.y })
      expect(Number(await valueOf(page, slider)), id).toBeGreaterThan(before)
    }
  })

  test('tapping switches, elements and organelles', async ({ page }) => {
    await openSim(page, 'logic-gates')
    const [a] = handles(await latestFrame(page))
    await drag(page, a, a)
    expect(await equation(page)).toContain('A = 0')

    await openSim(page, 'periodic-trends')
    const sodium = (await latestFrame(page)).texts.find((t) => t.text === 'Na')!
    await drag(page, sodium, sodium)
    expect(await valueOf(page, 'z')).toBe(11)

    await openSim(page, 'cell-explorer')
    const { width, height } = await latestFrame(page)
    const mitochondrion = { x: width * 0.52, y: height * 0.56 }
    await drag(page, mitochondrion, mitochondrion)
    expect(await valueOf(page, 'organelle')).toBe('mitochondria')
  })
})

test.describe('exact values', () => {
  test('typed values are kept, limited and rounded only where needed', async ({ page }) => {
    await openSim(page, 'wave-interference')
    const separation = page.locator('#num-separation')
    await separation.fill('3.14')
    await separation.press('Enter')
    expect(await valueOf(page, 'separation')).toBe(3.14)
    expect(await equation(page)).toContain('2.62') // 3.14 / 1.2
    await separation.fill('99')
    await separation.press('Enter')
    expect(await valueOf(page, 'separation')).toBe(8)

    await openSim(page, 'shapes')
    await page.locator('#num-sides').fill('6.4')
    await page.locator('#num-sides').press('Enter')
    expect(await valueOf(page, 'sides')).toBe(6)
  })

  test('plus and minus move one step', async ({ page }) => {
    await openSim(page, 'place-value')
    await page.getByRole('button', { name: 'Increase: Number' }).click()
    expect(await valueOf(page, 'number')).toBe(346)
    await page.getByRole('button', { name: 'Decrease: Number' }).click({ clickCount: 2 })
    expect(await valueOf(page, 'number')).toBe(344)
  })
})

test.describe('sharing', () => {
  test('a copied link reopens the same settings', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await openSim(page, 'fractions-lab')
    // The numerator only fits once the denominator has been restored.
    await setControls(page, { denA: '8', numA: 7 })
    const before = await equation(page)
    await page.locator('#share').click()
    await expect(page.locator('.toast')).toBeVisible()
    const link = await page.evaluate(() => navigator.clipboard.readText())
    expect(new URL(link).search).toBe('?denA=8&numA=7')
    await page.goto(link)
    await expect.poll(() => equation(page)).toBe(before)
  })

  test('a damaged link still opens the simulation', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/sims/circuit-builder/?mode=nonsense&r1=abc&voltage=9999')
    await expect.poll(() => valueOf(page, 'voltage')).toBe(12)
    expect([await valueOf(page, 'mode'), await valueOf(page, 'r1')]).toEqual(['series', 10])
    expect(errors).toEqual([])
  })
})

test.describe('layout', () => {
  test('a simulation fits one laptop screen', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 650 })
    for (const id of ['collisions-lab', 'plate-tectonics', 'solar-system']) {
      await openSim(page, id)
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0)
      const stage = (await page.locator('.stage').boundingBox())!
      expect(stage.y + stage.height).toBeLessThanOrEqual(650)
      expect(stage.height).toBeGreaterThan(420)
    }
  })

  test('on a phone the picture stays in view beside the last control', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 })
    await openSim(page, 'data-distributions')
    await page.locator('#ctl-v5').scrollIntoViewIfNeeded()
    await page.evaluate(() => scrollBy(0, 300))
    await expect(page.locator('.stage')).toBeInViewport({ ratio: 0.99 })
    await expect(page.locator('#ctl-v5')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  })

  test('fullscreen enlarges the picture and can be left again', async ({ page }) => {
    await openSim(page, 'unit-circle')
    const width = () => page.evaluate(() => document.querySelector('.stage')!.clientHeight)
    const normal = await width()
    await page.locator('#projector').click()
    await expect(page.locator('.site-header')).toBeHidden()
    await expect.poll(width).toBeGreaterThan(normal)
    await page.locator('#projector').click()
    await expect(page.locator('.site-header')).toBeVisible()
  })
})

test.describe('themes', () => {
  test('follows the device, then remembers the choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await openSim(page, 'circuit-builder')
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
    expect(await theme()).toBe('light')
    await page.locator('#theme-toggle').click()
    expect(await theme()).toBe('dark')
    await page.reload()
    expect(await theme()).toBe('dark')
  })

  test('light mode redraws in dark ink on a matching stage', async ({ page }) => {
    await openSim(page, 'circuit-builder')
    await page.locator('#theme-toggle').click()
    const { rects, strokes } = await latestFrame(page)
    // The patch behind the battery hides the wire, so it has to match the stage exactly.
    expect(rects[0].color).toBe('#f7f9fc')
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.stage')!).backgroundColor)).toBe('rgb(247, 249, 252)')
    const [r, g, b] = strokes[0].color.match(/\d+/g)!.map(Number)
    expect(Math.max(r, g, b)).toBeLessThan(150)
  })
})

test.describe('home page', () => {
  test('filters combine, show counts and survive a reload', async ({ page }) => {
    await page.goto('/')
    await page.locator('.filter-chip', { hasText: 'Biology' }).click()
    const biology = sims.filter((sim) => sim.subject === 'biology').length
    await expect(page.locator('#cards-grid a.card')).toHaveCount(biology)
    await page.selectOption('#class-filter', '6')
    const count = await page.locator('#cards-grid a.card').count()
    expect(count).toBeLessThan(biology)
    await expect(page.locator('.filter-chip', { hasText: 'Biology' })).toContainText(String(count))
    await expect(page).toHaveURL(/subject=biology&class=6/)
    await page.reload()
    await expect(page.locator('#cards-grid a.card')).toHaveCount(count)
    await page.locator('#clear-filters').click()
    await expect(page.locator('#cards-grid a.card')).toHaveCount(sims.length)
  })

  test('every card has a picture in both themes', async ({ page }) => {
    await page.goto('/')
    const ids = await page.locator('#cards-grid img').evaluateAll((images) => images.map((img) => (img as HTMLImageElement).dataset.thumb!))
    expect(ids).toHaveLength(sims.length)
    for (const id of ids) for (const theme of ['dark', 'light']) expect(existsSync(`public/thumbs/${theme}/${id}.webp`), `${theme}/${id}`).toBe(true)
    const first = page.locator('.showcase img').first()
    await expect.poll(() => first.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(480)
  })

  test('the language switch works from the home page', async ({ page }) => {
    await page.goto('/')
    await page.selectOption('#lang-select', 'hi')
    await expect(page.locator('h1')).toHaveText('विचार देखें। फिर उससे खेलें।')
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('hi')
  })
})

test('Challenge mode still hides the answer in the cell explorer', async ({ page }) => {
  await openSim(page, 'cell-explorer')
  await press(page, 'Challenge mode')
  const before = await valueOf(page, 'organelle')
  const { width, height } = await latestFrame(page)
  const mitochondrion = { x: width * 0.52, y: height * 0.56 }
  await drag(page, mitochondrion, mitochondrion)
  expect(await valueOf(page, 'organelle')).toBe(before)
})
