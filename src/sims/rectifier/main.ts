import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { L, t } from '../../lib/i18n'
import { rectified, rectify, type RectifierInput } from '../../lib/rectifier'
import { SimShell } from '../../lib/shell'

const START = { circuit: 'half', peak: 12, load: 500, capacitor: 0, mains: '50' }
const state = { ...START }
let challenge = false
let target: number | null = null
let time = 0
let lastTime = 0
let output = solve()

function input(): RectifierInput {
  return { ...state, circuit: state.circuit as RectifierInput['circuit'], mains: Number(state.mains) }
}
function solve() {
  return rectify(input())
}

const ON = '#4ade80'
const OFF = 'rgba(160, 190, 230, 0.6)'

/** A diode from (x1, y1) towards (x2, y2): the arrow shows the way the current may go. */
function diode(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, on: boolean): void {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  ctx.strokeStyle = ctx.fillStyle = on ? ON : OFF
  ctx.lineWidth = on ? 3.5 : 2
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.save()
  ctx.translate((x1 + x2) / 2, (y1 + y2) / 2)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(-8, -9)
  ctx.lineTo(8, 0)
  ctx.lineTo(-8, 9)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(8, -9)
  ctx.lineTo(8, 9)
  ctx.stroke()
  ctx.restore()
}

function drawCircuit(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number, now: number): void {
  const v = state.peak * Math.sin(angle)
  // A diode conducts only while the input is higher than what the capacitor already holds.
  const on = rectified(input(), angle) > 0 && now <= rectified(input(), angle) + 0.02
  const wire = (points: [number, number][], live = false) => {
    ctx.strokeStyle = live ? ON : OFF
    ctx.lineWidth = live ? 3 : 2
    ctx.beginPath()
    for (const [px, py] of points) ctx.lineTo(px, py)
    ctx.stroke()
  }
  const middle = y + h / 2
  const right = x + w - 26
  const source = x + 20
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.textAlign = 'center'

  let plus: [number, number]
  let minus: [number, number]
  if (state.circuit === 'half') {
    wire([[source, middle - 16], [source, y + 14], [x + w * 0.3, y + 14]], on)
    diode(ctx, x + w * 0.3, y + 14, x + w * 0.55, y + 14, on)
    plus = [x + w * 0.55, y + 14]
    wire([[source, middle + 16], [source, y + h - 14], [x + w * 0.55, y + h - 14]], on)
    minus = [x + w * 0.55, y + h - 14]
  } else {
    const r = Math.min(h * 0.32, w * 0.17)
    const cx = x + w * 0.44
    const [top, bottom, left, east]: [number, number][] = [[cx, middle - r], [cx, middle + r], [cx - r, middle], [cx + r, middle]]
    const positive = on && v > 0
    const negative = on && v < 0
    // AC goes to the top and bottom corners; plus comes out on the right, minus on the left.
    wire([[source, middle - 16], [source, y + 8], [cx, y + 8], top], on)
    wire([[source, middle + 16], [source, y + h - 8], [cx, y + h - 8], bottom], on)
    diode(ctx, ...top, ...east, positive)
    diode(ctx, ...bottom, ...east, negative)
    diode(ctx, ...left, ...top, negative)
    diode(ctx, ...left, ...bottom, positive)
    plus = [cx + r + 14, middle]
    wire([east, plus, [plus[0], y + 24]], on)
    plus = [plus[0], y + 24]
    minus = [cx - r - 12, middle]
    wire([left, minus, [minus[0], y + h - 24], [plus[0], y + h - 24]], on)
    minus = [plus[0], y + h - 24]
  }

  // Capacitor and load side by side.
  const load = right
  const cap = (plus[0] + right) / 2 + 2
  wire([plus, [load, plus[1]], [load, middle - 22]], on)
  wire([minus, [load, minus[1]], [load, middle + 22]], on)
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.lineWidth = 2.5
  ctx.strokeRect(load - 8, middle - 22, 16, 44)
  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.fillText('R', load + 17, middle + 4)
  if (state.capacitor) {
    wire([[cap, plus[1]], [cap, middle - 5]], on)
    wire([[cap, minus[1]], [cap, middle + 5]], on)
    ctx.strokeStyle = '#4cc9f0'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cap - 10, middle - 5)
    ctx.lineTo(cap + 10, middle - 5)
    ctx.moveTo(cap - 10, middle + 5)
    ctx.lineTo(cap + 10, middle + 5)
    ctx.stroke()
    ctx.fillStyle = '#4cc9f0'
    ctx.fillText('C', cap - 16, middle + 4)
  }
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(source, middle, 16, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  for (let i = -10; i <= 10; i++) ctx.lineTo(source + i, middle - Math.sin((i / 10) * Math.PI) * 6)
  ctx.stroke()
  ctx.textAlign = 'left'
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 50 : 26
  const angle = time * Math.PI * 2
  const now = output.wave[Math.round((time / 2) * (output.wave.length - 1))]
  const [cw, ch] = narrow ? [Math.min(w - 20, 300), h * 0.36] : [w * 0.4, h * 0.56]
  drawCircuit(ctx, narrow ? (w - cw) / 2 : 14, narrow ? top - 8 : h * 0.22, cw, ch, angle, now)

  const period = 1000 / Number(state.mains)
  const limit = Math.ceil(state.peak / 5) * 5
  const x = narrow ? 34 : w * 0.4 + 56
  const y = narrow ? top + ch + 14 : top + 12
  const chart = new Chart(ctx, { x, y, w: w - x - 14, h: h - y - 34 }, {
    x: [0, 2 * period], y: [-limit, limit], xTicks: narrow ? [0, 20, 40].filter((v) => v <= 2 * period) : [0, 10, 20, 30, 40].filter((v) => v <= 2 * period),
    yTicks: [-limit, -limit / 2, 0, limit / 2, limit], xLabel: L('time (ms)', 'समय (ms)'), yLabel: 'V',
  })
  chart.frame()
  chart.plot((ms) => state.peak * Math.sin((ms / period) * Math.PI * 2), 'rgba(160, 190, 230, 0.75)', 1.8, [6, 5])
  chart.curve(output.wave.filter((_, i) => i % 10 === 0).map((v, i) => [(i * 10 * 2 * period) / (output.wave.length - 1), v]), '#4cc9f0', 3.5)
  chart.plot(() => output.average, 'rgba(74, 222, 128, 0.9)', 1.5, [3, 4])
  chart.dot(time * period, now, '#4ade80', 6)
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.95)'
  ctx.fillText(L('input', 'इनपुट'), x + 26, y - 6)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText(L('output', 'आउटपुट'), x + 72, y - 6)
  ctx.fillStyle = '#4ade80'
  ctx.fillText(L('average', 'औसत'), x + 128, y - 6)

  if (challenge && target !== null) targetBadge(ctx, `${L('Average', 'औसत')} ${target.toFixed(1)} V, ${L('ripple under 1 V', 'ऊर्मिका 1 V से कम')}`, w)
}

function tick(stamp: number): void {
  // Slow enough to follow: one period of the mains takes three seconds.
  time = (time + Math.min(0.05, (stamp - (lastTime || stamp)) / 1000) / 3) % 2
  lastTime = stamp
  shell.requestDraw()
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.rectifier'),
  subtitle: t('sub.rectifier'),
  selects: [
    {
      id: 'circuit',
      label: L('Circuit', 'परिपथ'),
      options: [
        { value: 'half', label: L('Half-wave: one diode', 'अर्ध-तरंग: एक डायोड') },
        { value: 'bridge', label: L('Full-wave: bridge of four diodes', 'पूर्ण-तरंग: चार डायोड का सेतु') },
      ],
      value: START.circuit,
    },
    {
      id: 'mains',
      label: L('Mains frequency', 'मुख्य आपूर्ति की आवृत्ति'),
      options: [
        { value: '50', label: L('50 Hz (India, UK)', '50 Hz (भारत, ब्रिटेन)') },
        { value: '60', label: L('60 Hz (US)', '60 Hz (अमेरिका)') },
      ],
      value: START.mains,
    },
  ],
  sliders: [
    { id: 'peak', label: L('Peak of the input', 'इनपुट का शिखर'), min: 5, max: 20, step: 1, value: START.peak, format: (v) => `${v} V` },
    { id: 'load', label: L('Load R', 'भार R'), min: 100, max: 2000, step: 50, value: START.load, format: (v) => `${v} Ω` },
    { id: 'capacitor', label: L('Smoothing capacitor C', 'स्मूदिंग संधारित्र C'), min: 0, max: 1000, step: 20, value: START.capacitor, format: (v) => `${v} µF` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.rectifier',
  onInput: (id, value) => {
    if (id === 'circuit' || id === 'mains') state[id] = String(value)
    else state[id as 'peak' | 'load' | 'capacitor'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['circuit', 'mains', 'peak', 'load', 'capacitor'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 5 + Math.floor(Math.random() * 13)
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  output = solve()
  const { average, ripple } = output
  shell.setEquation(
    `\\begin{gathered} \\text{${L('average', 'औसत')}} = ${average.toFixed(2)}\\ \\text{V} \\\\ \\text{${L('ripple', 'ऊर्मिका')}} = ${ripple.toFixed(2)}\\ \\text{V} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(average - target)
  const rough = Math.max(0, ripple - 1)
  shell.showScore(challenge && target !== null, off <= 0.6 && !rough ? 100 : Math.max(0, Math.round(88 - off * 6 - rough * 4)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
