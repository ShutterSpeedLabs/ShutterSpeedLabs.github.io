export type Theme = 'light' | 'dark'

const KEY = 'k12.theme'
const root = document.documentElement
const device = matchMedia('(prefers-color-scheme: light)')
const listeners = new Set<() => void>()

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

// public/theme.js normally sets this first; work it out here if that script did not run.
let current: Theme = (root.dataset.theme as Theme | undefined) ?? savedTheme() ?? (device.matches ? 'light' : 'dark')

function apply(theme: Theme): void {
  current = theme
  root.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? '#f3f6fb' : '#0b0f14')
  cache.clear()
  listeners.forEach((listener) => listener())
}

export const getTheme = (): Theme => current

export function toggleTheme(): void {
  const next = current === 'light' ? 'dark' : 'light'
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // The choice still applies to this page.
  }
  apply(next)
}

export function onThemeChange(listener: () => void): void {
  listeners.add(listener)
}

// Follow the device until the visitor picks a theme.
device.addEventListener('change', () => {
  if (!savedTheme()) apply(device.matches ? 'light' : 'dark')
})

/** A canvas colour that must not be adapted, such as the colour of an indicator. */
export const raw = (color: string): string => `raw:${color}`

/** Choose a canvas colour by theme where the automatic light version is not right. */
export const pick = (dark: string, light: string): string => raw(current === 'light' ? light : dark)

const cache = new Map<string, string>()
const STAGE = '#0a1220'
const LIGHT_STAGE = '#f7f9fc'

type Rgba = [number, number, number, number]

function parse(color: string): Rgba | null {
  if (color.startsWith('#')) {
    const hex = color.length === 4 ? color.slice(1).replace(/./g, '$&$&') : color.slice(1)
    const n = parseInt(hex, 16)
    return hex.length === 6 ? [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1] : null
  }
  const parts = color.match(/^(rgb|hsl)a?\(([^)]+)\)$/)
  if (!parts) return null
  const [a, b, c, alpha = 1] = parts[2].split(',').map((v) => parseFloat(v))
  if (parts[1] === 'rgb') return [a / 255, b / 255, c / 255, alpha]
  return [...fromHsl(a, b / 100, c / 100), alpha]
}

function fromHsl(h: number, s: number, l: number): [number, number, number] {
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [channel(0), channel(8), channel(4)]
}

function toHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}

function contrastOnWhite(rgb: number[]): number {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

/** Simulations are drawn for a dark stage. Turn a colour into one that reads on a light stage. */
function lighten(color: string): string {
  if (color === STAGE) return LIGHT_STAGE
  const rgba = parse(color)
  if (!rgba) return color
  const [h, s, l] = toHsl(rgba[0], rgba[1], rgba[2])
  let rgb: [number, number, number]
  if (l < 0.25) {
    // Dark panels become near-white ones.
    rgb = fromHsl(h, s * 0.5, 1 - l * 0.35)
  } else {
    // Bright ink becomes dark ink, dark enough to read as small text.
    let next = Math.max(0.1, Math.min(0.5, 1 - l))
    rgb = fromHsl(h, s, next)
    while (contrastOnWhite(rgb) < 5 && next > 0.1) {
      next -= 0.02
      rgb = fromHsl(h, s, next)
    }
  }
  return `rgba(${rgb.map((v) => Math.round(v * 255)).join(', ')}, ${rgba[3]})`
}

function paint(color: string): string {
  if (color.startsWith('raw:')) return color.slice(4)
  if (current === 'dark') return color
  let result = cache.get(color)
  if (!result) {
    if (cache.size > 400) cache.clear()
    result = lighten(color)
    cache.set(color, result)
  }
  return result
}

/** Makes a 2D context translate every colour it is given into the current theme. */
export function themeContext(ctx: CanvasRenderingContext2D): CanvasRenderingContext2D {
  for (const property of ['fillStyle', 'strokeStyle', 'shadowColor'] as const) {
    const native = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, property)!
    Object.defineProperty(ctx, property, {
      get: () => native.get!.call(ctx),
      set: (value: string | CanvasGradient | CanvasPattern) =>
        native.set!.call(ctx, typeof value === 'string' ? paint(value) : value),
    })
  }
  return ctx
}
