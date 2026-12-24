import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { getTheme } from '../../lib/theme'
import { t, L } from '../../lib/i18n'

const VIEW = 12

// Pixel colours for still water, crests, troughs and the target pattern.
const WATER = {
  dark: { still: [10, 18, 32], crest: [76, 201, 240], trough: [124, 92, 255], target: [247, 178, 103] },
  light: { still: [247, 249, 252], crest: [11, 111, 158], trough: [101, 71, 217], target: [168, 85, 4] },
}

const state = { separation: 3, wavelength: 1.2 }
let challenge = false
let target: { separation: number; wavelength: number } | null = null
let playing = true
let phase = 0
let lastTime = 0

const field = document.createElement('canvas')
const thumb = document.createElement('canvas')
const imageCache = new WeakMap<HTMLCanvasElement, { w: number; h: number; img: ImageData }>()

function renderField(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  d: number,
  lambda: number,
  ph: number,
  mode: 'wave' | 'envelope',
): HTMLCanvasElement {
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  let cached = imageCache.get(canvas)
  if (!cached || cached.w !== w || cached.h !== h) {
    cached = { w, h, img: ctx.createImageData(w, h) }
    imageCache.set(canvas, cached)
  }
  const img = cached.img
  const data = img.data
  const k = (Math.PI * 2) / lambda
  const viewW = VIEW
  const viewH = VIEW * (h / w)
  const { still, crest, trough, target: goal } = WATER[getTheme()]
  for (let py = 0; py < h; py++) {
    const y = (py / h - 0.5) * viewH
    for (let px = 0; px < w; px++) {
      const x = (px / w - 0.5) * viewW
      const r1 = Math.hypot(x + d / 2, y)
      const r2 = Math.hypot(x - d / 2, y)
      const v =
        mode === 'wave'
          ? (Math.sin(k * r1 - ph) + Math.sin(k * r2 - ph)) / 2
          : Math.abs(Math.cos((k * (r1 - r2)) / 2))
      const peak = mode === 'envelope' ? goal : v >= 0 ? crest : trough
      const strength = Math.abs(v)
      const i = (py * w + px) * 4
      data[i] = still[0] + (peak[0] - still[0]) * strength
      data[i + 1] = still[1] + (peak[1] - still[1]) * strength
      data[i + 2] = still[2] + (peak[2] - still[2]) * strength
      data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const bw = Math.max(120, Math.floor(w / 2))
  const bh = Math.max(90, Math.floor(h / 2))
  const main = renderField(field, bw, bh, state.separation, state.wavelength, phase, 'wave')
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(main, 0, 0, w, h)

  const cx = w / 2
  const cy = h / 2
  const sx = (state.separation / 2) * (w / VIEW)
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.arc(cx + dir * sx, cy, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#04121a'
    ctx.lineWidth = 2
    ctx.stroke()
  }

  if (challenge && target) {
    const tw = 124
    const th = Math.round(tw * (h / w))
    const tx = w - tw - 16
    const ty = 16
    const tf = renderField(thumb, 62, Math.max(20, Math.round(62 * (h / w))), target.separation, target.wavelength, 0, 'envelope')
    ctx.save()
    ctx.globalAlpha = 0.92
    ctx.drawImage(tf, tx, ty, tw, th)
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.85)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(tx, ty, tw, th)
    ctx.restore()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(L('Target', 'लक्ष्य'), tx + 8, ty + 18)
  }
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  if (playing) {
    phase += dt * 5
    shell.requestDraw()
  }
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.wave-interference'),
  subtitle: t('sub.wave-interference'),
  sliders: [
    { id: 'separation', label: t('wave.separation'), min: 0.5, max: 8, step: 0.1, value: state.separation, format: (v) => v.toFixed(1) },
    { id: 'wavelength', label: t('wave.wavelength'), min: 0.4, max: 3, step: 0.1, value: state.wavelength, format: (v) => v.toFixed(1) },
  ],
  buttons: [
    { id: 'play', label: t('wave.pause'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.wave-interference',
  onInput: (id, value) => {
    if (id === 'separation') state.separation = Number(value)
    else if (id === 'wavelength') state.wavelength = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'play') {
      playing = !playing
      shell.setButtonLabel('play', playing ? t('wave.pause') : t('wave.play'))
      if (playing) lastTime = 0
    }
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && target === null) target = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      target = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { separation: 3, wavelength: 1.2 })
      shell.setValue('separation', 3)
      shell.setValue('wavelength', 1.2)
      shell.setButtonLabel('challenge', t('shell.challenge'))
      playing = true
      shell.setButtonLabel('play', t('wave.pause'))
      lastTime = 0
    }
    update()
  },
  draw,
})

function makeTarget(): { separation: number; wavelength: number } {
  return {
    separation: Math.round((1 + Math.random() * 5) * 10) / 10,
    wavelength: Math.round((0.6 + Math.random() * 1.8) * 10) / 10,
  }
}

function patternScore(): number {
  if (!target) return 0
  const env = (d: number, l: number, x: number, y: number) =>
    Math.abs(Math.cos((Math.PI / l) * (Math.hypot(x + d / 2, y) - Math.hypot(x - d / 2, y))))
  let sum = 0
  let n = 0
  for (let i = 0; i < 36; i++) {
    for (let j = 0; j < 27; j++) {
      const x = (i / 35 - 0.5) * VIEW
      const y = (j / 26 - 0.5) * VIEW * 0.75
      sum += Math.abs(env(target.separation, target.wavelength, x, y) - env(state.separation, state.wavelength, x, y))
      n++
    }
  }
  return Math.max(0, Math.round(100 - (sum / n) * 80))
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} d = ${state.separation.toFixed(1)}\\ \\text{m} \\qquad \\lambda = ${state.wavelength.toFixed(1)}\\ \\text{m} \\\\ \\dfrac{d}{\\lambda} = ${(state.separation / state.wavelength).toFixed(2)} \\end{gathered}`,
  )
  if (challenge && target) shell.showScore(true, patternScore())
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
