import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { mass: 1, stiffness: 160, damping: 3, drive: 1 }
const TAU = Math.PI * 2
/** The top of the spring is shaken by this much, in cm. */
const SHAKE = 1
const HIGHEST = 5
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = true
let time = 0
/** Position and speed of the mass, in cm. */
let x = 0
let v = 0
let lastTime = 0
let chart: Chart | null = null

const natural = () => Math.sqrt(state.stiffness / state.mass) / TAU
const ratio = () => state.damping / (2 * Math.sqrt(state.stiffness * state.mass))
/** How many times larger the swing of the mass is than the shaking, once it is steady. */
function growth(f: number): number {
  const r = f / natural()
  return 1 / Math.hypot(1 - r * r, 2 * ratio() * r)
}
const lag = () => {
  const r = state.drive / natural()
  return (Math.atan2(2 * ratio() * r, 1 - r * r) * 360) / TAU
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const cx = narrow ? w * 0.17 : w * 0.17
  const top = challenge ? 58 : 34
  const rest = h * 0.56
  // Large swings are drawn smaller, so that the mass stays in the picture.
  const scale = Math.min(11, (h * 0.3) / Math.max(growth(state.drive), 1))
  const support = top + 6 + SHAKE * scale * Math.sin(TAU * state.drive * time) * -1
  const size = 26 + Math.sqrt(state.mass) * 14
  const block = rest - x * scale

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(cx - 40, support)
  ctx.lineTo(cx + 40, support)
  ctx.stroke()
  const foot = block - size / 2
  ctx.lineWidth = 1.5 + state.stiffness / 160
  ctx.strokeStyle = '#4cc9f0'
  ctx.beginPath()
  ctx.moveTo(cx - 14, support)
  for (let i = 1; i < 14; i++) ctx.lineTo(cx - 14 + (i % 2 ? -11 : 11), support + ((foot - support) * i) / 14)
  ctx.lineTo(cx - 14, foot)
  ctx.stroke()
  // Damper: a piston in oil.
  ctx.strokeStyle = '#a78bfa'
  ctx.lineWidth = 1.5 + state.damping / 5
  const cup = support + (rest - size / 2 - support) * 0.52
  ctx.beginPath()
  ctx.moveTo(cx + 22, support)
  ctx.lineTo(cx + 22, cup - 14)
  ctx.moveTo(cx + 13, cup - 14)
  ctx.lineTo(cx + 31, cup - 14)
  ctx.moveTo(cx + 10, cup - 26)
  ctx.lineTo(cx + 10, cup + 14)
  ctx.lineTo(cx + 34, cup + 14)
  ctx.lineTo(cx + 34, cup - 26)
  ctx.moveTo(cx + 22, cup + 14)
  ctx.lineTo(cx + 22, foot)
  ctx.stroke()
  ctx.fillStyle = '#f7b267'
  ctx.beginPath()
  ctx.roundRect(cx - size / 2, foot, size, size, 6)
  ctx.fill()
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.6)'
  ctx.setLineDash([5, 5])
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(cx - size * 0.9, rest)
  ctx.lineTo(cx + size * 0.9, rest)
  ctx.stroke()
  ctx.setLineDash([])

  const highest = Math.max(4, Math.min(16, growth(natural()) * 1.15))
  const step = highest > 8 ? 4 : highest > 4 ? 2 : 1
  const left = narrow ? w * 0.42 : w * 0.38
  chart = new Chart(ctx, { x: left, y: top + 6, w: w - left - 14, h: h - top - 50 }, {
    x: [0, HIGHEST], y: [0, highest], xTicks: [0, 1, 2, 3, 4, 5], yTicks: Array.from({ length: Math.floor(highest / step) + 1 }, (_, i) => i * step),
    xLabel: L('shaking frequency (Hz)', 'हिलाने की आवृत्ति (Hz)'), yLabel: L('times larger', 'गुना बड़ा'),
  })
  chart.frame()
  chart.curve([[natural(), 0], [natural(), highest]], 'rgba(247, 178, 103, 0.85)', 1.5, [6, 5])
  chart.plot(growth, '#4cc9f0', 3.2)
  const height = Math.min(highest, growth(state.drive))
  handle(ctx, chart.toX(state.drive), chart.toY(height), '#4ade80')
  chart.dot(state.drive, height, '#4ade80', 6)
  ctx.font = `600 ${narrow ? 11 : 13}px system-ui, sans-serif`
  ctx.fillStyle = '#f7b267'
  const words = `f₀ = ${natural().toFixed(2)} Hz`
  const px = chart.toX(natural()) + 6
  ctx.fillText(words, Math.min(px, w - 14 - ctx.measureText(words).width), chart.toY(0) - 8)

  if (challenge && target !== null) targetBadge(ctx, `${L('Resonance at', 'अनुनाद')} ${target.toFixed(1)} Hz`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    // Small steps keep a stiff spring calm.
    const steps = 20
    for (let i = 0; i < steps; i++) {
      time += dt / steps
      const shake = SHAKE * Math.sin(TAU * state.drive * time)
      v += ((state.stiffness * (shake - x) - state.damping * v) / state.mass) * (dt / steps)
      x += v * (dt / steps)
    }
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.vibration'),
  subtitle: t('sub.vibration'),
  sliders: [
    { id: 'drive', label: L('Shaking frequency', 'हिलाने की आवृत्ति'), min: 0.1, max: HIGHEST, step: 0.1, value: START.drive, format: (v) => `${v.toFixed(1)} Hz` },
    { id: 'mass', label: L('Mass', 'द्रव्यमान'), min: 0.5, max: 5, step: 0.1, value: START.mass, format: (v) => `${v.toFixed(1)} kg` },
    { id: 'stiffness', label: L('Spring stiffness k', 'स्प्रिंग की कठोरता k'), min: 20, max: 500, step: 10, value: START.stiffness, format: (v) => `${v} N/m` },
    { id: 'damping', label: L('Damping c', 'अवमंदन c'), min: 1, max: 40, step: 1, value: START.damping, format: (v) => `${v} N·s/m` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.vibration',
  dragHint: L('Drag the green point to shake faster or slower', 'तेज़ या धीरे हिलाने के लिए हरे बिंदु को खींचें'),
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (px, py) => (chart && near(px, py, chart.toX(state.drive), Math.max(chart.box.y, chart.toY(growth(state.drive))), 28) ? 'point' : null),
  drag: (_, px) => shell.input('drive', chart!.fromX(px)),
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      x = v = 0
      Object.assign(state, START)
      for (const key of ['drive', 'mass', 'stiffness', 'damping'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 0.6 + Math.floor(Math.random() * 39) / 10
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  shell.setEquation(
    `\\begin{gathered} f_0 = \\dfrac{1}{2\\pi}\\sqrt{\\dfrac{k}{m}} = ${natural().toFixed(2)}\\ \\text{Hz} \\\\ \\text{${L('swing', 'दोलन')}} = ${growth(state.drive).toFixed(2)} \\times \\text{${L('shaking', 'हिलाना')}} \\\\ \\text{${L('behind by', 'पीछे')}}\\ ${lag().toFixed(0)}^\\circ \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(natural() - target) / target
  shell.showScore(challenge && target !== null, off < 0.03 ? 100 : Math.max(0, Math.round(88 - off * 90)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
