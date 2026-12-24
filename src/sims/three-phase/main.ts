import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { connection: 'star', line: 400, resistance: 40 }
const COLORS = ['#f87171', '#f7b267', '#4cc9f0']
const NAMES = ['L1', 'L2', 'L3']
const TAU = Math.PI * 2
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = true
let angle = 0.6
let lastTime = 0

/** Voltage across each of the three equal resistors, and the current through it. */
const across = () => (state.connection === 'star' ? state.line / Math.sqrt(3) : state.line)
const through = () => across() / state.resistance
const lineCurrent = () => (state.connection === 'star' ? through() : through() * Math.sqrt(3))
const kilowatts = () => (3 * across() * through()) / 1000

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 52 : 20
  const r = narrow ? Math.min(w * 0.17, h * 0.17) : Math.min(w * 0.13, h * 0.24)
  const cx = 22 + r
  const cy = top + (narrow ? h * 0.2 : h * 0.26)

  // Three arrows, a third of a turn apart, turning together. Their heights are the voltages of this moment.
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, TAU)
  ctx.stroke()
  const x = cx + r + 34
  const chart = new Chart(ctx, { x, y: cy - r, w: w - x - 14, h: 2 * r }, { x: [0, 1.5], y: [-1, 1], xTicks: [], yTicks: [] })
  chart.frame()
  let sum = 0
  COLORS.forEach((color, i) => {
    const own = angle - (i * TAU) / 3
    sum += Math.sin(own)
    const [px, py] = [cx + Math.cos(own) * r, cy - Math.sin(own) * r]
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, py)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(px, py, 5, 0, TAU)
    ctx.fill()
    chart.plot((turns) => Math.sin(own - turns * TAU), color, 2.6)
    ctx.setLineDash([3, 4])
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(x, py)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.font = '700 12px system-ui, sans-serif'
    ctx.fillText(NAMES[i], x + 6 + i * 26, cy - r - 6)
  })
  ctx.fillStyle = 'rgba(74, 222, 128, 0.95)'
  ctx.textAlign = 'right'
  ctx.fillText(`${L('sum of the three', 'तीनों का योग')} = ${Math.abs(sum).toFixed(0)}`, w - 14, cy - r - 6)
  ctx.textAlign = 'left'

  // The load: three equal resistors in a star or in a triangle.
  const size = narrow ? h * 0.17 : h * 0.19
  const lx = narrow ? w * 0.27 : w * 0.27
  const ly = h - size * 1.05 - 6
  const corners = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * TAU) / 3
    return [lx + Math.cos(a) * size, ly + Math.sin(a) * size] as const
  })
  const resistor = ([x1, y1]: readonly [number, number], [x2, y2]: readonly [number, number], color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    const [dx, dy] = [x2 - x1, y2 - y1]
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x1 + dx * 0.32, y1 + dy * 0.32)
    ctx.moveTo(x1 + dx * 0.68, y1 + dy * 0.68)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ctx.save()
    ctx.translate(x1 + dx / 2, y1 + dy / 2)
    ctx.rotate(Math.atan2(dy, dx))
    const long = Math.hypot(dx, dy) * 0.36
    ctx.strokeRect(-long / 2, -7, long, 14)
    ctx.restore()
  }
  if (state.connection === 'star') corners.forEach((corner, i) => resistor(corner, [lx, ly], COLORS[i]))
  else corners.forEach((corner, i) => resistor(corner, corners[(i + 1) % 3], COLORS[i]))
  corners.forEach(([px, py], i) => {
    ctx.fillStyle = COLORS[i]
    ctx.beginPath()
    ctx.arc(px, py, 5, 0, TAU)
    ctx.fill()
    ctx.font = '700 13px system-ui, sans-serif'
    ctx.textAlign = i === 1 ? 'left' : i === 2 ? 'right' : 'left'
    ctx.fillText(NAMES[i], px + (i === 2 ? -9 : 9), py + 4)
  })
  ctx.textAlign = 'left'

  const tx = narrow ? w * 0.52 : w * 0.52
  const font = narrow ? 12 : 16
  const rows: [string, string][] = [
    [L('Across each resistor', 'हर प्रतिरोधक पर'), `${across().toFixed(0)} V`],
    [L('Through each resistor', 'हर प्रतिरोधक में'), `${through().toFixed(2)} A`],
    [L('In each line wire', 'हर लाइन तार में'), `${lineCurrent().toFixed(2)} A`],
    [L('Power together', 'कुल शक्ति'), `${kilowatts().toFixed(2)} kW`],
  ]
  rows.forEach(([words, value], i) => {
    const y = ly - size * 0.62 + i * (font * 1.9)
    ctx.font = `${font - 1}px system-ui, sans-serif`
    ctx.fillStyle = 'rgba(160, 190, 230, 0.95)'
    ctx.fillText(words, tx, y)
    ctx.font = `700 ${font}px system-ui, sans-serif`
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.textAlign = 'right'
    ctx.fillText(value, w - 14, y)
    ctx.textAlign = 'left'
  })
  if (challenge && target !== null) targetBadge(ctx, `${L('Power', 'शक्ति')} ${target} kW`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    angle += dt * 1.6
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.three-phase'),
  subtitle: t('sub.three-phase'),
  selects: [
    {
      id: 'connection',
      label: L('Connection', 'संयोजन'),
      options: [
        { value: 'star', label: L('Star (Y)', 'स्टार (Y)') },
        { value: 'delta', label: L('Delta (Δ)', 'डेल्टा (Δ)') },
      ],
      value: START.connection,
    },
  ],
  sliders: [
    { id: 'line', label: L('Voltage between two lines', 'दो लाइनों के बीच विभवांतर'), min: 100, max: 500, step: 4, value: START.line, format: (v) => `${v} V` },
    { id: 'resistance', label: L('Each resistor', 'हर प्रतिरोधक'), min: 10, max: 200, step: 5, value: START.resistance, format: (v) => `${v} Ω` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.three-phase',
  onInput: (id, value) => {
    if (id === 'connection') state.connection = String(value)
    else state[id as 'line' | 'resistance'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      Object.assign(state, START)
      for (const key of ['connection', 'line', 'resistance'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 1 + Math.floor(Math.random() * 15)
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const star = state.connection === 'star'
  shell.setEquation(
    star
      ? `\\begin{gathered} V_{R} = \\dfrac{V_L}{\\sqrt3} = ${across().toFixed(0)}\\ \\text{V} \\\\ I_L = I_{R} = ${lineCurrent().toFixed(2)}\\ \\text{A} \\\\ P = 3 V_{R} I_{R} = ${kilowatts().toFixed(2)}\\ \\text{kW} \\end{gathered}`
      : `\\begin{gathered} V_{R} = V_L = ${across().toFixed(0)}\\ \\text{V} \\\\ I_L = \\sqrt3\\, I_{R} = ${lineCurrent().toFixed(2)}\\ \\text{A} \\\\ P = 3 V_{R} I_{R} = ${kilowatts().toFixed(2)}\\ \\text{kW} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(kilowatts() - target) / target
  shell.showScore(challenge && target !== null, off < 0.03 ? 100 : Math.max(0, Math.round(88 - off * 70)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
