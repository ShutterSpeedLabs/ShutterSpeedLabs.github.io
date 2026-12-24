import type { Page } from '@playwright/test'

export interface Point {
  x: number
  y: number
}

/** Everything the simulation drew in its latest frame, in canvas units. */
export interface Frame {
  width: number
  height: number
  texts: (Point & { text: string })[]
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
    window.__frame.texts.push({ text: String(text), x, y })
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

export async function openSim(page: Page, id: string): Promise<void> {
  await page.addInitScript(recordCanvas)
  await page.goto(`/sims/${id}/`)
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
      const shown = parseFloat(slider.closest('.control')!.querySelector('output')!.textContent!)
      if (shown > Number(slider.max) + 1e-6) broken.add(`${when}: ${slider.id} shows ${shown}, above its maximum`)
    }
  }
  const settings = selects.length
    ? selects.flatMap((select) => [...select.options].map((option) => () => set(select, option.value)))
    : [() => {}]
  settings.forEach((choose, i) => {
    choose()
    for (let mask = 0; mask < Math.min(32, 2 ** sliders.length); mask++) {
      sliders.forEach((slider, bit) => set(slider, mask & (1 << bit) ? slider.max : slider.min))
      check(`option ${i}, limits ${mask}`)
    }
  })
  for (const button of document.querySelectorAll<HTMLButtonElement>('.actions button')) {
    for (let i = 0; i < 8; i++) {
      button.click()
      check(`button "${button.textContent}"`)
    }
  }
  return [...broken]
}
