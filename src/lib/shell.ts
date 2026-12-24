import { bindHeader, headerHtml, ICONS } from './header'
import { currentHomework, homeworkHash, isDone, recordHomework, taskLabel } from './homework'
import { esc } from './html'
import { getLocale, L, t } from './i18n'
import { CHALLENGE_PASS, record, starCount, starsHtml, type SimProgress } from './progress'
import { maskValues } from './mask'
import { renderLatex } from './render'
import { onThemeChange, themeContext } from './theme'

export type ControlValue = number | string

export interface SliderSpec {
  id: string
  label: string
  min: number
  max: number
  step: number
  value: number
  format?: (value: number) => string
}

export interface SelectSpec {
  id: string
  label: string
  options: { value: string; label: string }[]
  value: string
}

export interface ButtonSpec {
  id: string
  label: string
  primary?: boolean
}

export interface ShellOptions {
  title: string
  subtitle?: string
  sliders?: SliderSpec[]
  selects?: SelectSpec[]
  buttons?: ButtonSpec[]
  notes?: string
  notesKey?: string
  draw?: (ctx: CanvasRenderingContext2D, width: number, height: number) => void
  customRender?: boolean
  onResize?: (canvas: HTMLCanvasElement, width: number, height: number) => void
  onInput?: (id: string, value: ControlValue) => void
  onButton?: (id: string) => void
  onTheme?: () => void
  /** Names what can be dragged or clicked at a point on the canvas, or null for nothing. */
  grab?: (x: number, y: number) => string | null
  /** Moves what grab() named. `start` is true for the first call, when it is pressed. */
  drag?: (handle: string, x: number, y: number, start: boolean) => void
  /** Called when the visitor lets go. */
  drop?: () => void
  /** Tells visitors what they can drag. */
  dragHint?: string
}

/** Simulations are laid out for about this size. Bigger stages are drawn enlarged, text included. */
const DESIGN = { width: 760, height: 475 }

const defaultFormat = (step: number) => (value: number) =>
  step < 1 ? value.toFixed(1) : String(Math.round(value))

const tidy = (value: number): number => Number(value.toFixed(6))

class Slider {
  value: number
  private readonly range: HTMLInputElement
  private readonly number: HTMLInputElement
  private readonly unit: HTMLElement
  private readonly format: (value: number) => string
  private min: number
  private max: number

  constructor(
    private readonly spec: SliderSpec,
    parent: HTMLElement,
    private readonly onChange: (value: number) => void,
  ) {
    this.format = spec.format ?? defaultFormat(spec.step)
    this.min = spec.min
    this.max = spec.max
    this.value = spec.value

    const row = document.createElement('div')
    row.className = 'control'
    row.innerHTML = `
      <div class="control-head">
        <label for="ctl-${spec.id}">${spec.label}</label>
        <span class="stepper">
          <button type="button" class="step" aria-label="${L('Decrease', 'घटाएँ')}: ${spec.label}">−</button>
          <input class="number" id="num-${spec.id}" type="number" step="any" aria-label="${spec.label}" />
          <span class="unit"></span>
          <button type="button" class="step" aria-label="${L('Increase', 'बढ़ाएँ')}: ${spec.label}">+</button>
        </span>
      </div>
      <input id="ctl-${spec.id}" type="range" min="${spec.min}" max="${spec.max}" step="${spec.step}" />
    `
    this.range = row.querySelector<HTMLInputElement>('input[type="range"]')!
    this.number = row.querySelector<HTMLInputElement>('.number')!
    this.unit = row.querySelector<HTMLElement>('.unit')!
    this.show()

    this.range.addEventListener('input', () => this.change(Number(this.range.value)))
    this.number.addEventListener('change', () => {
      const typed = this.number.valueAsNumber
      if (Number.isFinite(typed)) this.change(this.exact(typed))
      this.show()
    })
    row.querySelectorAll<HTMLButtonElement>('.step').forEach((button, i) => this.bindStep(button, i === 0 ? -1 : 1))
    parent.appendChild(row)
  }

  /** Keep a typed value as it is, except where only whole numbers make sense. */
  exact(value: number): number {
    const whole = Number.isInteger(this.spec.step) && Number.isInteger(this.spec.min)
    return this.clamp(whole ? Math.round(value) : tidy(value))
  }

  /** Round to the nearest slider step, so dragging lands on tidy values. */
  snap(value: number): number {
    const { step, min } = this.spec
    return this.clamp(tidy(Math.round((value - min) / step) * step + min))
  }

  change(value: number): void {
    if (value === this.value) return
    this.set(value)
    this.onChange(value)
  }

  set(value: number): void {
    this.value = value
    this.show()
  }

  setBounds(min: number, max: number): void {
    this.min = min
    this.max = max
    this.range.min = String(min)
    this.range.max = String(max)
    this.set(this.clamp(this.value))
  }

  private clamp(value: number): number {
    return Math.min(this.max, Math.max(this.min, value))
  }

  private show(): void {
    this.range.value = String(this.value)
    const text = this.format(this.value)
    const [digits = ''] = text.match(/^-?[\d.]+/) ?? []
    // Show the usual rounding, unless it would hide part of a typed value.
    this.number.value = this.snap(this.value) === this.value && digits ? digits : String(tidy(this.value))
    this.number.min = String(this.min)
    this.number.max = String(this.max)
    this.unit.textContent = text.slice(digits.length).trim()
    this.range.setAttribute('aria-valuetext', text)
  }

  /** Click once for one step, or hold to keep going. */
  private bindStep(button: HTMLButtonElement, direction: 1 | -1): void {
    let timer = 0
    let held = false
    const step = () => this.change(this.snap(this.value + direction * this.spec.step))
    const stop = () => window.clearTimeout(timer)
    const repeat = () => {
      held = true
      step()
      timer = window.setTimeout(repeat, 60)
    }
    button.addEventListener('pointerdown', () => {
      held = false
      stop()
      timer = window.setTimeout(repeat, 400)
    })
    for (const end of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(end, stop)
    button.addEventListener('click', () => {
      if (!held) step()
      held = false
    })
  }
}

export class SimShell {
  readonly values: Record<string, ControlValue> = {}
  readonly canvas: HTMLCanvasElement
  readonly ctx: CanvasRenderingContext2D | null

  private readonly options: ShellOptions
  private readonly stage: HTMLDivElement
  private readonly equationEl: HTMLDivElement
  private readonly scoreEl: HTMLDivElement
  private readonly scoreFill: HTMLDivElement
  private readonly scoreOutput: HTMLOutputElement
  private readonly buttonEls = new Map<string, HTMLButtonElement>()
  private readonly sliders = new Map<string, Slider>()
  private readonly selects = new Map<string, HTMLSelectElement>()
  private readonly defaults: Record<string, ControlValue> = {}
  private width = 0
  private height = 0
  private zoom = 1
  private raf = 0
  private readonly simId: string | null
  /** The visitor has done something since the challenge target appeared, so a good score is their own. */
  private tried = false
  /** Set while a teacher hides the results. */
  private masked = false

  constructor(options: ShellOptions) {
    this.options = options
    const app = document.querySelector<HTMLDivElement>('#app')
    if (!app) throw new Error('Missing #app element')

    const rawId = location.pathname.match(/\/sims\/([^/]+)\//)?.[1]
    const simId = rawId ? encodeURIComponent(rawId) : null
    this.simId = simId
    const homework = simId ? currentHomework(simId)?.homework : undefined
    const materials = simId
      ? `<a class="materials" href="/teachers/#${simId}">${t('shell.materials')} →</a>`
      : ''
    const notesHtml = options.notesKey ? t(options.notesKey) : options.notes

    app.innerHTML = `
      ${headerHtml()}
      <main class="sim-main">
        <div class="sim-head">
          <div>
            ${
              homework
                ? `<a class="crumb" href="/homework/${getLocale() === 'hi' ? '?lang=hi' : ''}#${homeworkHash(homework)}">← ${esc(homework.title || L('Homework', 'गृहकार्य'))}</a>`
                : `<a class="crumb" href="/">← ${t('shell.allSims')}</a>`
            }
            <h1>${options.title} <a class="sim-stars" href="/progress/"></a></h1>
            ${options.subtitle ? `<p>${options.subtitle}</p>` : ''}
          </div>
          <div class="sim-tools">
            <button type="button" id="share">${ICONS.share}<span>${L('Share', 'साझा करें')}</span></button>
            <button type="button" id="projector">${ICONS.expand}<span></span></button>
          </div>
        </div>
        <div class="stage">
          <canvas role="img" aria-label="${options.title} ${t('shell.visualization')}"></canvas>
        </div>
        <aside class="side">
          ${homework ? '<div class="hw-tasks"></div>' : ''}
          ${
            simId
              ? `<div class="learn-tabs">
                  <button type="button" data-learn="" aria-pressed="true">${L('Explore', 'खोजें')}</button>
                  <button type="button" data-learn="guide" aria-pressed="false">${L('Guide', 'मार्गदर्शन')}</button>
                  <button type="button" data-learn="practice" aria-pressed="false">${L('Practice', 'अभ्यास')}</button>
                </div>
                <section class="learn" id="learn-guide" hidden></section>
                <section class="learn" id="learn-practice" hidden></section>`
              : ''
          }
          <div class="equation" aria-live="polite"></div>
          ${options.dragHint ? `<p class="drag-hint">${options.dragHint}</p>` : ''}
          <div class="score" hidden>
            <span>${t('shell.score')}</span>
            <div class="score-bar"><div class="score-fill"></div></div>
            <output>0</output>
          </div>
          <div class="controls"></div>
          <div class="actions"></div>
          ${
            notesHtml
              ? `<details class="notes"><summary>${t('shell.teacherNotes')}</summary>${notesHtml}</details>`
              : ''
          }
          ${materials}
        </aside>
        <p class="toast" role="status" hidden></p>
      </main>
    `
    bindHeader()
    document.title = `${options.title} · Kautuhal`

    this.stage = app.querySelector<HTMLDivElement>('.stage')!
    this.canvas = app.querySelector<HTMLCanvasElement>('canvas')!
    const context = options.customRender ? null : this.canvas.getContext('2d')
    this.ctx = context && themeContext(context)
    if (this.ctx) {
      const { ctx } = this
      const fillText = ctx.fillText
      ctx.fillText = (text, ...rest) => fillText.call(ctx, this.masked ? maskValues(String(text), Object.values(this.values).map(Number)) : text, ...rest)
    }
    this.equationEl = app.querySelector<HTMLDivElement>('.equation')!
    this.scoreEl = app.querySelector<HTMLDivElement>('.score')!
    this.scoreFill = app.querySelector<HTMLDivElement>('.score-fill')!
    this.scoreOutput = this.scoreEl.querySelector<HTMLOutputElement>('output')!

    const controls = app.querySelector<HTMLDivElement>('.controls')!
    for (const spec of options.sliders ?? []) {
      this.values[spec.id] = this.defaults[spec.id] = spec.value
      this.sliders.set(spec.id, new Slider(spec, controls, (value) => this.changed(spec.id, value)))
    }
    for (const spec of options.selects ?? []) this.addSelect(spec, controls)

    const actions = app.querySelector<HTMLDivElement>('.actions')!
    for (const spec of options.buttons ?? []) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = spec.label
      if (spec.primary) btn.className = 'primary'
      btn.addEventListener('click', () => {
        this.tried = !['challenge', 'new', 'reset'].includes(spec.id)
        options.onButton?.(spec.id)
      })
      this.buttonEls.set(spec.id, btn)
      actions.appendChild(btn)
    }
    if (!(options.buttons ?? []).length) actions.hidden = true

    app.querySelector('#share')!.addEventListener('click', () => void this.share())
    this.bindProjector(app.querySelector<HTMLButtonElement>('#projector')!)
    if (options.grab) this.bindDrag()
    if (simId) this.bindLearn(simId)
    onThemeChange(() => {
      options.onTheme?.()
      this.requestDraw()
    })

    const observer = new ResizeObserver(() => this.resize())
    observer.observe(this.stage)
    this.resize()

    // Wait until the simulation has finished setting itself up, then open any shared settings.
    if (location.search) queueMicrotask(() => this.applySettings(new URLSearchParams(location.search)))
  }

  setEquation(latex: string): void {
    renderLatex(this.equationEl, latex)
  }

  setButtonLabel(id: string, label: string): void {
    const btn = this.buttonEls.get(id)
    if (btn) btn.textContent = label
  }

  /** Show a value the simulation has already applied itself. */
  setValue(id: string, value: ControlValue): void {
    this.values[id] = value
    const select = this.selects.get(id)
    if (select) select.value = String(value)
    else this.sliders.get(id)?.set(Number(value))
  }

  /** Change a control as if the visitor had used it. Slider values are rounded to a step. */
  input(id: string, value: ControlValue): void {
    const slider = this.sliders.get(id)
    if (slider) slider.change(slider.snap(Number(value)))
    else if (this.selects.has(id) && this.values[id] !== value) {
      this.selects.get(id)!.value = String(value)
      this.changed(id, value)
    }
  }

  setSliderBounds(id: string, min: number, max: number): void {
    const slider = this.sliders.get(id)
    if (!slider) return
    slider.setBounds(min, max)
    this.values[id] = slider.value
  }

  setOptions(id: string, options: { value: string; label: string }[]): void {
    const select = this.selects.get(id)
    if (!select) return
    select.replaceChildren(...options.map(({ value, label }) => new Option(label, value)))
  }

  /** Counts an action that changes no control, such as tapping the picture, as the visitor's own try. */
  countAsTry(): void {
    this.tried = true
  }

  /** `settled` is false while a moving value may only be passing the target; that earns no star. */
  showScore(show: boolean, value = 0, settled = true): void {
    this.scoreEl.hidden = !show
    const clamped = Math.max(0, Math.min(100, value))
    this.scoreFill.style.width = `${clamped}%`
    this.scoreOutput.textContent = String(Math.round(clamped))
    if (show && settled && this.tried && clamped >= CHALLENGE_PASS) this.achieve({ challenge: true })
  }

  requestDraw(): void {
    if (this.raf || !this.options.draw || !this.ctx) return
    const ctx = this.ctx
    this.raf = requestAnimationFrame(() => {
      this.raf = 0
      this.options.draw?.(ctx, this.width, this.height)
    })
  }

  private changed(id: string, value: ControlValue): void {
    this.values[id] = value
    this.tried = true
    this.options.onInput?.(id, value)
    this.requestDraw()
  }

  private addSelect(spec: SelectSpec, parent: HTMLElement): void {
    this.values[spec.id] = this.defaults[spec.id] = spec.value
    const row = document.createElement('div')
    row.className = 'control'
    row.innerHTML = `
      <div class="control-head"><label for="ctl-${spec.id}">${spec.label}</label></div>
      <select id="ctl-${spec.id}" class="control-select"></select>
    `
    const select = row.querySelector<HTMLSelectElement>('select')!
    this.selects.set(spec.id, select)
    this.setOptions(spec.id, spec.options)
    select.value = spec.value
    select.addEventListener('change', () => this.changed(spec.id, select.value))
    parent.appendChild(row)
  }

  /** A link that reopens this simulation with the settings on screen. */
  private shareUrl(): string {
    const url = new URL(location.pathname, location.origin)
    for (const id of [...this.selects.keys(), ...this.sliders.keys()]) {
      if (this.values[id] !== this.defaults[id]) url.searchParams.set(id, String(this.values[id]))
    }
    if (getLocale() !== 'en') url.searchParams.set('lang', getLocale())
    return url.href
  }

  private applySettings(params: URLSearchParams): void {
    // Dropdowns first: some of them decide what the sliders allow.
    for (const [id, select] of this.selects) {
      const value = params.get(id)
      if (value === null || ![...select.options].some((option) => option.value === value)) continue
      select.value = value
      this.changed(id, value)
    }
    for (const [id, slider] of this.sliders) {
      const value = params.get(id)
      if (value && Number.isFinite(Number(value))) slider.change(slider.exact(Number(value)))
    }
  }

  /** Switches the side panel between exploring freely and answering questions. */
  private bindLearn(simId: string): void {
    const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-learn]')]
    const open = async (mode: string) => {
      for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.learn === mode))
      for (const panel of document.querySelectorAll<HTMLElement>('.learn')) panel.hidden = panel.id !== `learn-${mode}`
      const panel = document.querySelector<HTMLElement>(`#learn-${mode}`)
      // Coming back to a panel continues where the student left it.
      if (!mode || !panel || panel.childElementCount) return
      const show = (settings: string) => this.showSettings(settings)
      if (mode === 'guide') {
        const { startGuide } = await import('./guide')
        startGuide(panel, simId, { show, finished: () => this.achieve({ guide: true }) })
      } else {
        const { startPractice } = await import('./practice')
        await startPractice(panel, simId, { show, finished: (quiz) => this.achieve({ quiz }) })
      }
    }
    for (const tab of tabs) tab.addEventListener('click', () => void open(tab.dataset.learn!))
    this.showStars()
    this.showHomework()
  }

  /** Start from the simulation's own defaults, then apply settings such as "angle=30,mode=series". */
  private showSettings(settings: string): void {
    this.options.onButton?.('reset')
    this.applySettings(new URLSearchParams(settings.split(',').map((pair) => pair.split('='))))
    this.tried = false
  }

  private showStars(): void {
    const stars = document.querySelector<HTMLElement>('.sim-stars')!
    const count = this.simId ? starCount(this.simId) : 0
    stars.innerHTML = count ? starsHtml(count) : ''
  }

  /** The parts of the homework to do here, ticked off as they are finished. */
  private showHomework(): void {
    const found = this.simId ? currentHomework(this.simId) : null
    if (!found) return
    const { homework, attempt } = found
    document.querySelector('.hw-tasks')!.innerHTML = `${L('Homework: do these here.', 'गृहकार्य: यहाँ ये करें।')}
      <div class="tasks">${homework.tasks.map((task) => `<span class="task${isDone(attempt, task) ? ' done' : ''}">${taskLabel(task)}</span>`).join('')}</div>`
  }

  private achieve(done: SimProgress): void {
    if (!this.simId) return
    recordHomework(this.simId, done)
    this.showHomework()
    if (!record(this.simId, done)) return
    this.showStars()
    this.toast(
      done.challenge
        ? L('★ Challenge done! You earned a star.', '★ चुनौती पूरी! आपने एक तारा पाया।')
        : L('★ You earned a star!', '★ आपने एक तारा पाया!'),
    )
  }

  private async share(): Promise<void> {
    const url = this.shareUrl()
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      // Closing the share sheet rejects; there is nothing to report.
      await navigator.share({ title: this.options.title, url }).catch(() => {})
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      this.toast(L('Link copied. It opens with these settings.', 'लिंक कॉपी हुआ। यह इन्हीं सेटिंग्स के साथ खुलेगा।'))
    } catch {
      window.prompt(L('Copy this link:', 'यह लिंक कॉपी करें:'), url)
    }
  }

  private toastTimer = 0
  private toast(message: string): void {
    const el = document.querySelector<HTMLElement>('.toast')!
    el.textContent = message
    el.hidden = false
    window.clearTimeout(this.toastTimer)
    this.toastTimer = window.setTimeout(() => (el.hidden = true), 3500)
  }

  /** Fullscreen for classrooms. Where the browser has no fullscreen, it still fills the page. */
  private bindProjector(button: HTMLButtonElement): void {
    const root = document.documentElement
    const label = button.querySelector('span')!
    const set = (on: boolean) => {
      root.toggleAttribute('data-projector', on)
      button.setAttribute('aria-pressed', String(on))
      label.textContent = on ? L('Exit fullscreen', 'पूर्ण स्क्रीन से बाहर') : L('Fullscreen', 'पूर्ण स्क्रीन')
      if (on) void this.addBoard()
      else this.hideValues(false)
    }
    set(false)
    button.addEventListener('click', () => {
      const on = !root.hasAttribute('data-projector')
      set(on)
      if (on) root.requestFullscreen?.().catch(() => {})
      else if (document.fullscreenElement) void document.exitFullscreen()
    })
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) set(false)
    })
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !document.fullscreenElement) set(false)
    })
  }

  private async addBoard(): Promise<void> {
    const { addBoard } = await import('./board')
    const toolbar = document.querySelector<HTMLElement>('.sim-tools')!
    if (!toolbar.querySelector('.board')) {
      addBoard(this.stage, toolbar, { hideValues: (hide) => this.hideValues(hide) })
    } else if (toolbar.querySelector('[data-tool=hide][aria-pressed=true]')) this.hideValues(true)
  }

  private hideValues(hide: boolean): void {
    this.masked = hide
    document.documentElement.toggleAttribute('data-values-hidden', hide)
    this.requestDraw()
  }

  private bindDrag(): void {
    const { canvas, options } = this
    let held: string | null = null
    const point = (event: { clientX: number; clientY: number }): [number, number] => {
      const box = canvas.getBoundingClientRect()
      return [(event.clientX - box.left) / this.zoom, (event.clientY - box.top) / this.zoom]
    }
    // Stop the page scrolling only when a finger lands on something that can be dragged.
    canvas.addEventListener(
      'touchstart',
      (event) => {
        if (event.touches.length === 1 && options.grab!(...point(event.touches[0]))) event.preventDefault()
      },
      { passive: false },
    )
    canvas.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      const at = point(event)
      held = options.grab!(...at)
      if (!held) return
      canvas.setPointerCapture(event.pointerId)
      canvas.style.cursor = 'grabbing'
      options.drag?.(held, ...at, true)
    })
    canvas.addEventListener('pointermove', (event) => {
      const at = point(event)
      if (held) options.drag?.(held, ...at, false)
      else canvas.style.cursor = options.grab!(...at) ? 'grab' : ''
    })
    for (const end of ['pointerup', 'pointercancel'] as const) {
      canvas.addEventListener(end, () => {
        if (held) {
          options.drop?.()
          this.requestDraw()
        }
        held = null
        canvas.style.cursor = ''
      })
    }
  }

  private resize(): void {
    const width = this.stage.clientWidth
    const height = this.stage.clientHeight
    if (!width || !height) return
    if (this.options.customRender) {
      this.options.onResize?.(this.canvas, width, height)
      return
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.zoom = Math.max(1, Math.min(width / DESIGN.width, height / DESIGN.height))
    this.width = width / this.zoom
    this.height = height / this.zoom
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    if (this.ctx) {
      this.ctx.setTransform(dpr * this.zoom, 0, 0, dpr * this.zoom, 0, 0)
      this.options.draw?.(this.ctx, this.width, this.height)
    }
  }
}
