import type { Page } from '@playwright/test'

export interface Point {
  x: number
  y: number
}

/** Everything the simulation drew in its latest frame, in canvas units. */
export interface Frame {
  width: number
  height: number
  /** `overflow` is how far a text runs past the edge of the canvas, in screen pixels. */
  texts: (Point & { text: string; overflow: number })[]
  strokes: { color: string; points: Point[] }[]
  rects: (Point & { w: number; h: number; color: string })[]
  arcs: (Point & { r: number; start: number; end: number })[]
  curves: number
}

declare global {
  interface Window {
    __frame: Frame
  }
}

/** Runs before the page's own scripts and records what is drawn on the visible canvas. */
function recordCanvas(): void {
  const empty = (): Frame => ({ width: 0, height: 0, texts: [], strokes: [], rects: [], arcs: [], curves: 0 })
  window.__frame = empty()
  let path: Point[] = []
  const proto = CanvasRenderingContext2D.prototype
  const { clearRect, beginPath, moveTo, lineTo, stroke, fillText, fillRect, arc, quadraticCurveTo } = proto

  proto.clearRect = function (...args) {
    if (this.canvas.isConnected) {
      window.__frame = empty()
      window.__frame.width = args[2]
      window.__frame.height = args[3]
    }
    return clearRect.apply(this, args)
  }
  proto.beginPath = function () {
    path = []
    return beginPath.call(this)
  }
  proto.moveTo = function (x, y) {
    path.push({ x, y })
    return moveTo.call(this, x, y)
  }
  proto.lineTo = function (x, y) {
    path.push({ x, y })
    return lineTo.call(this, x, y)
  }
  proto.stroke = function () {
    window.__frame.strokes.push({ color: String(this.strokeStyle), points: [...path] })
    return (stroke as () => void).call(this)
  }
  proto.fillText = function (text, x, y) {
    const at = this.getTransform().transformPoint({ x, y })
    const wide = this.measureText(String(text)).width * this.getTransform().a
    const left = at.x - (this.textAlign === 'center' ? wide / 2 : this.textAlign === 'right' ? wide : 0)
    const overflow = Math.max(-left, left + wide - this.canvas.width, -at.y, at.y - this.canvas.height)
    window.__frame.texts.push({ text: String(text), x, y, overflow })
    return fillText.call(this, text, x, y)
  }
  proto.fillRect = function (x, y, w, h) {
    window.__frame.rects.push({ x, y, w, h, color: String(this.fillStyle) })
    return fillRect.call(this, x, y, w, h)
  }
  proto.arc = function (x, y, r, start, end, ccw) {
    window.__frame.arcs.push({ x, y, r, start, end })
    return arc.call(this, x, y, r, start, end, ccw)
  }
  proto.quadraticCurveTo = function (...args) {
    window.__frame.curves++
    return quadraticCurveTo.apply(this, args)
  }
}

const recorded = new WeakSet<Page>()

export async function openSim(page: Page, id: string, query = ''): Promise<void> {
  // Init scripts add up, and a second recorder would list everything twice.
  if (!recorded.has(page)) await page.addInitScript(recordCanvas)
  recorded.add(page)
  await page.goto(`/sims/${id}/${query}`)
}

/** Move sliders and dropdowns the way a visitor would. */
export async function setControls(page: Page, values: Record<string, string | number>): Promise<void> {
  await page.evaluate((entries) => {
    for (const [id, value] of entries) {
      const el = document.getElementById(`ctl-${id}`) as HTMLInputElement | HTMLSelectElement
      el.value = String(value)
      el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
    }
  }, Object.entries(values))
}

export const press = (page: Page, name: string) => page.locator('.actions button', { hasText: name }).click()

export async function latestFrame(page: Page): Promise<Frame> {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
  return page.evaluate(() => window.__frame)
}

/** The LaTeX source of the readout panel. */
export const equation = (page: Page) =>
  page.evaluate(() => document.querySelector('.equation annotation')?.textContent ?? '')

export const canvasText = (frame: Frame) => frame.texts.map((t) => t.text).join('\n')

/**
 * Tries every combination of slider limits with every dropdown option, then every button.
 * Returns a description of anything that shows a broken value.
 */
export function driveToExtremes(): string[] {
  const broken = new Set<string>()
  const sliders = [...document.querySelectorAll<HTMLInputElement>('.controls input[type=range]')]
  const selects = [...document.querySelectorAll<HTMLSelectElement>('.controls select')]
  const set = (el: HTMLInputElement | HTMLSelectElement, value: string) => {
    el.value = value
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
  }
  const check = (when: string) => {
    const panel = document.querySelector('.equation')!
    const tex = panel.querySelector('annotation')?.textContent ?? ''
    if (/NaN|Infinity|undefined/.test(tex) || panel.querySelector('.katex-error')) broken.add(`${when}: ${tex}`)
    for (const slider of sliders) {
      const shown = slider.closest('.control')!.querySelector<HTMLInputElement>('.number')!.valueAsNumber
      if (Math.abs(shown - Number(slider.value)) > 0.01) broken.add(`${when}: ${slider.id} shows ${shown}, slider at ${slider.value}`)
    }
  }
  const settings = selects.length
    ? selects.flatMap((select) => [...select.options].map((option) => () => set(select, option.value)))
    : [() => {}]
  settings.forEach((choose, i) => {
    choose()
    sliders.forEach((slider) => set(slider, slider.min))
    check(`option ${i}, all at minimum`)
    // Gray code: each step moves one slider, yet every combination of limits comes up once.
    for (let n = 1; n < 2 ** sliders.length; n++) {
      const slider = sliders[Math.log2(n & -n)]
      set(slider, slider.value === slider.max ? slider.min : slider.max)
      check(`option ${i}, combination ${n}`)
    }
  })
  for (const button of document.querySelectorAll<HTMLButtonElement>('.actions button')) {
    // New target is random, so press it more often than the rest.
    for (let i = 0; i < (button.textContent === 'New target' ? 8 : 2); i++) {
      button.click()
      check(`button "${button.textContent}"`)
    }
  }
  return [...broken]
}
