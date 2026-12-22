import { getLocale, setLocale, t, type Locale } from './i18n'
import { renderLatex } from './render'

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
}

const defaultFormat = (step: number) => (value: number) =>
  step < 1 ? value.toFixed(1) : String(Math.round(value))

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
  private readonly formatters = new Map<string, (value: number) => string>()
  private readonly inputs = new Map<string, HTMLInputElement | HTMLSelectElement>()
  private width = 0
  private height = 0
  private raf = 0

  constructor(options: ShellOptions) {
    this.options = options
    const app = document.querySelector<HTMLDivElement>('#app')
    if (!app) throw new Error('Missing #app element')

    const rawId = location.pathname.match(/\/sims\/([^/]+)\//)?.[1]
    const simId = rawId ? encodeURIComponent(rawId) : null
    const materials = simId
      ? `<a class="materials" href="/teachers/#${simId}">${t('shell.materials')} →</a>`
      : ''
    const notesHtml = options.notesKey ? t(options.notesKey) : options.notes

    app.innerHTML = `
      <header class="site-header">
        <a class="brand" href="/">
          <img class="brand-owl" src="/owl.svg" alt="" width="30" height="30" />
          <span>Kautuhal</span>
        </a>
        <nav class="top-nav" aria-label="Browse">
          <a href="/browse/">${t('browse.title')}</a>
          <a href="/teachers/">${t('home.teacherMaterials')}</a>
        </nav>
        <label class="lang" for="lang-select">
          <span class="sr-only">${t('shell.language')}</span>
          <select id="lang-select">
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>
      </header>
      <main class="sim-main">
        <div class="sim-head">
          <a class="crumb" href="/">← ${t('shell.allSims')}</a>
          <h1>${options.title}</h1>
          ${options.subtitle ? `<p>${options.subtitle}</p>` : ''}
        </div>
        <div class="stage"><canvas role="img" aria-label="${options.title} ${t('shell.visualization')}"></canvas></div>
        <aside class="side">
          <div class="equation" aria-live="polite"></div>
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
      </main>
    `

    this.stage = app.querySelector<HTMLDivElement>('.stage')!
    this.canvas = app.querySelector<HTMLCanvasElement>('canvas')!
    this.ctx = options.customRender ? null : this.canvas.getContext('2d')
    this.equationEl = app.querySelector<HTMLDivElement>('.equation')!
    this.scoreEl = app.querySelector<HTMLDivElement>('.score')!
    this.scoreFill = app.querySelector<HTMLDivElement>('.score-fill')!
    this.scoreOutput = this.scoreEl.querySelector<HTMLOutputElement>('output')!

    const lang = app.querySelector<HTMLSelectElement>('#lang-select')!
    lang.value = getLocale()
    lang.addEventListener('change', () => {
      setLocale(lang.value as Locale)
      location.reload()
    })

    const controls = app.querySelector<HTMLDivElement>('.controls')!
    for (const spec of options.sliders ?? []) {
      this.values[spec.id] = spec.value
      const format = spec.format ?? defaultFormat(spec.step)
      this.formatters.set(spec.id, format)
      const row = document.createElement('div')
      row.className = 'control'
      row.innerHTML = `
        <div class="control-head"><label for="ctl-${spec.id}">${spec.label}</label><output></output></div>
        <input id="ctl-${spec.id}" type="range" min="${spec.min}" max="${spec.max}" step="${spec.step}" value="${spec.value}" />
      `
      const input = row.querySelector<HTMLInputElement>('input')!
      const out = row.querySelector<HTMLOutputElement>('output')!
      this.inputs.set(spec.id, input)
      const sync = () => {
        out.textContent = format(Number(input.value))
      }
      sync()
      input.addEventListener('input', () => {
        const value = Number(input.value)
        this.values[spec.id] = value
        sync()
        options.onInput?.(spec.id, value)
        this.requestDraw()
      })
      controls.appendChild(row)
    }

    for (const spec of options.selects ?? []) {
      this.values[spec.id] = spec.value
      const row = document.createElement('div')
      row.className = 'control'
      row.innerHTML = `
        <div class="control-head"><label for="ctl-${spec.id}">${spec.label}</label></div>
        <select id="ctl-${spec.id}" class="control-select"></select>
      `
      const select = row.querySelector<HTMLSelectElement>('select')!
      this.inputs.set(spec.id, select)
      for (const option of spec.options) {
        const el = document.createElement('option')
        el.value = option.value
        el.textContent = option.label
        select.appendChild(el)
      }
      select.value = spec.value
      select.addEventListener('change', () => {
        this.values[spec.id] = select.value
        options.onInput?.(spec.id, select.value)
        this.requestDraw()
      })
      controls.appendChild(row)
    }

    const actions = app.querySelector<HTMLDivElement>('.actions')!
    for (const spec of options.buttons ?? []) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = spec.label
      if (spec.primary) btn.className = 'primary'
      btn.addEventListener('click', () => options.onButton?.(spec.id))
      this.buttonEls.set(spec.id, btn)
      actions.appendChild(btn)
    }
    if (!(options.buttons ?? []).length) actions.hidden = true

    const observer = new ResizeObserver(() => this.resize())
    observer.observe(this.stage)
    this.resize()
  }

  setEquation(latex: string): void {
    renderLatex(this.equationEl, latex)
  }

  setButtonLabel(id: string, label: string): void {
    const btn = this.buttonEls.get(id)
    if (btn) btn.textContent = label
  }

  setValue(id: string, value: ControlValue): void {
    this.values[id] = value
    const el = this.inputs.get(id)
    if (!el) return
    el.value = String(value)
    const out = el.closest('.control')?.querySelector('output')
    const format = this.formatters.get(id)
    if (out && format) out.textContent = format(Number(value))
  }

  setSliderBounds(id: string, min: number, max: number): void {    const el = this.inputs.get(id)
    if (!(el instanceof HTMLInputElement)) return
    el.min = String(min)
    el.max = String(max)
    const value = Math.min(max, Math.max(min, Number(el.value)))
    el.value = String(value)
    this.values[id] = value
    const out = el.closest('.control')?.querySelector('output')
    const format = this.formatters.get(id)
    if (out && format) out.textContent = format(value)
  }

  setOptions(id: string, options: { value: string; label: string }[]): void {
    const el = this.inputs.get(id)
    if (!(el instanceof HTMLSelectElement)) return
    el.innerHTML = ''
    for (const option of options) {
      const item = document.createElement('option')
      item.value = option.value
      item.textContent = option.label
      el.appendChild(item)
    }
  }

  showScore(show: boolean, value = 0): void {
    this.scoreEl.hidden = !show
    const clamped = Math.max(0, Math.min(100, value))
    this.scoreFill.style.width = `${clamped}%`
    this.scoreOutput.textContent = String(Math.round(clamped))
  }

  requestDraw(): void {
    if (this.raf || !this.options.draw || !this.ctx) return
    const ctx = this.ctx
    this.raf = requestAnimationFrame(() => {
      this.raf = 0
      this.options.draw?.(ctx, this.width, this.height)
    })
  }

  private resize(): void {
    const rect = this.stage.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.width = Math.max(1, Math.floor(rect.width))
    this.height = Math.max(1, Math.floor(rect.height))
    this.canvas.style.width = `${this.width}px`
    this.canvas.style.height = `${this.height}px`
    if (this.options.customRender) {
      this.options.onResize?.(this.canvas, this.width, this.height)
      return
    }
    this.canvas.width = Math.floor(this.width * dpr)
    this.canvas.height = Math.floor(this.height * dpr)
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      this.options.draw?.(this.ctx, this.width, this.height)
    }
  }
}
