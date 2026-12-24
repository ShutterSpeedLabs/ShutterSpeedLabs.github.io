import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

type Circuit = 'low' | 'high' | 'band'

const START = { circuit: 'low' as Circuit, f: 500, R: 1000, C: 100, L: 100 }
const state = { ...START }
let challenge = false
let target: number | null = null

/** The Bode plot runs from 10 Hz to 100 kHz and from +3 to −60 dB. */
const DECADES = [1, 5]
const TOP = 3
const BOTTOM = -60
const view = { x: 0, y: 0, w: 1, h: 1 }

const TAU = Math.PI * 2
const farad = () => state.C * 1e-9
const henry = () => state.L * 1e-3
/** Cutoff of the RC filters, centre of the RLC one. */
const corner = () => (state.circuit === 'band' ? 1 / (TAU * Math.sqrt(henry() * farad())) : 1 / (TAU * state.R * farad()))
const quality = () => Math.sqrt(henry() / farad()) / state.R

function response(f: number): { gain: number; phase: number } {
  if (state.circuit === 'band') {
    const reactance = TAU * f * henry() - 1 / (TAU * f * farad())
    return { gain: state.R / Math.hypot(state.R, reactance), phase: -Math.atan2(reactance, state.R) }
  }
  const x = f / corner()
  return state.circuit === 'low'
    ? { gain: 1 / Math.hypot(1, x), phase: -Math.atan(x) }
    : { gain: x / Math.hypot(1, x), phase: Math.PI / 2 - Math.atan(x) }
}
const decibel = (gain: number) => 20 * Math.log10(gain)
const hertz = (f: number) => (f >= 1000 ? `${Number((f / 1000).toPrecision(3))} kHz` : `${Math.round(f)} Hz`)

const toX = (f: number) => view.x + ((Math.log10(f) - DECADES[0]) / (DECADES[1] - DECADES[0])) * view.w
const toY = (db: number) => view.y + ((TOP - Math.max(BOTTOM, db)) / (TOP - BOTTOM)) * view.h

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const { gain, phase } = response(state.f)

  // Input and output over two periods of the input.
  const waveH = h * 0.36
  const mid = 34 + waveH / 2
  const amp = waveH * 0.42
  const [x0, x1] = [44, w - 16]
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x0, mid)
  ctx.lineTo(x1, mid)
  ctx.stroke()
  const wave = (size: number, shift: number, color: string, width: number) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    for (let i = 0; i <= 240; i++) ctx.lineTo(x0 + ((x1 - x0) * i) / 240, mid - Math.sin((i / 240) * 2 * TAU + shift) * amp * size)
    ctx.stroke()
  }
  wave(1, 0, 'rgba(160, 190, 230, 0.8)', 2)
  wave(gain, phase, '#4cc9f0', 3.5)
  ctx.font = `600 ${narrow ? 11 : 13}px system-ui, sans-serif`
  ctx.fillStyle = 'rgba(160, 190, 230, 0.95)'
  ctx.fillText(L('input 1 V', 'इनपुट 1 V'), x0, 22)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText(`${L('output', 'आउटपुट')} ${gain.toFixed(gain < 0.1 ? 3 : 2)} V`, x0 + (narrow ? 74 : 100), 22)

  // Bode plot
  Object.assign(view, { x: x0, y: 34 + waveH + 34, w: x1 - x0, h: h - waveH - 34 - 34 - 34 })
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.16)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let d = DECADES[0]; d < DECADES[1]; d++) for (let n = 1; n < 10; n++) {
    ctx.moveTo(toX(n * 10 ** d), view.y)
    ctx.lineTo(toX(n * 10 ** d), view.y + view.h)
  }
  for (let db = 0; db >= BOTTOM; db -= 20) {
    ctx.moveTo(view.x, toY(db))
    ctx.lineTo(view.x + view.w, toY(db))
  }
  ctx.stroke()
  ctx.fillStyle = 'rgba(160, 190, 230, 0.85)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.textAlign = 'right'
  for (let db = 0; db >= BOTTOM; db -= 20) ctx.fillText(String(db), view.x - 6, toY(db) + 4)
  ctx.textAlign = 'center'
  for (let d = DECADES[0]; d < DECADES[1]; d++) ctx.fillText(['10', '100', '1k', '10k'][d - 1], toX(10 ** d), view.y + view.h + 15)
  ctx.textAlign = 'left'
  ctx.fillText('dB', 8, view.y - 6)
  ctx.textAlign = 'right'
  ctx.fillText(L('frequency (Hz) →', 'आवृत्ति (Hz) →'), view.x + view.w, view.y + view.h + 28)
  ctx.textAlign = 'left'

  const fc = corner()
  ctx.save()
  ctx.beginPath()
  ctx.rect(view.x, view.y - 2, view.w, view.h + 4)
  ctx.clip()
  ctx.setLineDash([6, 5])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(toX(fc), view.y)
  ctx.lineTo(toX(fc), view.y + view.h)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 3
  ctx.beginPath()
  for (let i = 0; i <= 300; i++) {
    const f = 10 ** (DECADES[0] + ((DECADES[1] - DECADES[0]) * i) / 300)
    ctx.lineTo(toX(f), toY(decibel(response(f).gain)))
  }
  ctx.stroke()
  ctx.restore()
  ctx.fillStyle = '#f7b267'
  ctx.font = '600 12px system-ui, sans-serif'
  const at = Math.min(view.x + view.w - 96, Math.max(view.x + 4, toX(fc) + 6))
  if (fc < 1e5 && fc > 10) ctx.fillText(`${state.circuit === 'band' ? 'f₀' : 'fc'} = ${hertz(fc)}`, at, view.y + view.h - 8)

  const point = { x: toX(state.f), y: toY(decibel(gain)) }
  handle(ctx, point.x, point.y, '#4ade80')
  ctx.fillStyle = '#4ade80'
  ctx.beginPath()
  ctx.arc(point.x, point.y, 5, 0, TAU)
  ctx.fill()

  if (challenge && target !== null) targetBadge(ctx, `${L('Set', 'बनाएँ')} ${state.circuit === 'band' ? 'f₀' : 'fc'} = ${hertz(target)}`, w)
}

const shell = new SimShell({
  title: t('title.filters'),
  subtitle: t('sub.filters'),
  selects: [
    {
      id: 'circuit',
      label: L('Circuit', 'परिपथ'),
      options: [
        { value: 'low', label: L('RC low-pass: output across C', 'RC लो-पास: आउटपुट C पर') },
        { value: 'high', label: L('RC high-pass: output across R', 'RC हाई-पास: आउटपुट R पर') },
        { value: 'band', label: L('RLC band-pass: output across R', 'RLC बैंड-पास: आउटपुट R पर') },
      ],
      value: START.circuit,
    },
  ],
  sliders: [
    { id: 'f', label: L('Input frequency', 'इनपुट आवृत्ति'), min: 10, max: 10000, step: 10, value: START.f, format: (v) => `${Math.round(v)} Hz` },
    { id: 'R', label: L('Resistance R', 'प्रतिरोध R'), min: 100, max: 10000, step: 100, value: START.R, format: (v) => `${Math.round(v)} Ω` },
    { id: 'C', label: L('Capacitance C', 'धारिता C'), min: 10, max: 1000, step: 10, value: START.C, format: (v) => `${Math.round(v)} nF` },
    { id: 'L', label: L('Inductance L (RLC only)', 'प्रेरकत्व L (केवल RLC)'), min: 10, max: 500, step: 10, value: START.L, format: (v) => `${Math.round(v)} mH` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.filters',
  dragHint: L('Drag the point along the curve', 'बिंदु को वक्र पर खींचें'),
  onInput: (id, value) => {
    if (id === 'circuit') state.circuit = value as Circuit
    else state[id as 'f' | 'R' | 'C' | 'L'] = Number(value)
    update()
  },
  grab: (x, y) => (near(x, y, toX(state.f), toY(decibel(response(state.f).gain)), 26) ? 'point' : null),
  drag: (_, x) => shell.input('f', 10 ** (DECADES[0] + ((x - view.x) / view.w) * (DECADES[1] - DECADES[0]))),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['circuit', 'f', 'R', 'C', 'L'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = Number((300 * 10 ** (Math.random() * 1.1)).toPrecision(2))
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const fc = corner()
  const { gain, phase } = response(state.f)
  const first =
    state.circuit === 'band'
      ? `f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}} = ${Math.round(fc)}\\ \\text{Hz}`
      : `f_c = \\dfrac{1}{2\\pi RC} = ${Math.round(fc)}\\ \\text{Hz}`
  shell.setEquation(
    `\\begin{gathered} ${first} \\\\ \\dfrac{V_{out}}{V_{in}} = ${gain.toFixed(3)} = ${decibel(gain).toFixed(1)}\\ \\text{dB} \\\\ \\varphi = ${((phase * 360) / TAU).toFixed(1)}^\\circ${state.circuit === 'band' ? ` \\qquad Q = ${quality().toFixed(2)}` : ''} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(fc - target) / target
  shell.showScore(challenge && target !== null, off < 0.05 ? 100 : Math.max(0, Math.round(88 - off * 100)))
  shell.requestDraw()
}

update()
