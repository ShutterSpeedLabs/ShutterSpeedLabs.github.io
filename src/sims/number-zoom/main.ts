import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { mode: 'add', a: 4, b: -7, x: 3.47 }
const state = { ...START }
const REACH = 12
let challenge = false
/** For decimals the number to find; otherwise where to start and where to land. */
let target: { from: number; to: number } | null = null
let rows: { y: number; from: number; step: number }[] = []
const line = { left: 0, wide: 1, y: 0 }

const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'
const RED = '#f87171'
const signed = (value: number) => String(value).replace('-', '−')
const change = () => (state.mode === 'subtract' ? -state.b : state.b)
const result = () => state.a + change()
/** Digits of the decimal number, in thousandths to avoid rounding errors. */
const whole = () => Math.round(state.x * 1000)

function drawJump(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const reach = Math.max(REACH, Math.abs(result()) + 1)
  Object.assign(line, { left: 20, wide: w - 40, y: top + (h - top) * 0.62 })
  const X = (value: number) => line.left + ((value + reach) / (2 * reach)) * line.wide
  // Below zero is cold, above zero is warm.
  ctx.fillStyle = 'rgba(76, 201, 240, 0.14)'
  ctx.fillRect(line.left, line.y - 26, X(0) - line.left, 52)
  ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
  ctx.fillRect(X(0), line.y - 26, line.left + line.wide - X(0), 52)
  ctx.strokeStyle = PALE
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(line.left, line.y)
  ctx.lineTo(line.left + line.wide, line.y)
  ctx.stroke()
  for (let n = -Math.floor(reach); n <= reach; n++) {
    ctx.lineWidth = n === 0 ? 4 : 1.6
    ctx.beginPath()
    ctx.moveTo(X(n), line.y - (n === 0 ? 20 : 8))
    ctx.lineTo(X(n), line.y + (n === 0 ? 20 : 8))
    ctx.stroke()
    if (!narrow || n % 2 === 0 || n === state.a || n === result()) write(ctx, signed(n), X(n), line.y + 40, n === state.a ? BLUE : n === result() ? GREEN : MUTED, { size: narrow ? 11 : 14, align: 'center', weight: n === 0 || n === state.a || n === result() ? 700 : 500 })
  }
  const steps = change()
  const color = steps < 0 ? RED : ORANGE
  // One hop for every whole step.
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  for (let i = 0; i < Math.abs(steps); i++) {
    const [from, to] = [X(state.a + Math.sign(steps) * i), X(state.a + Math.sign(steps) * (i + 1))]
    ctx.beginPath()
    ctx.ellipse((from + to) / 2, line.y - 10, Math.abs(to - from) / 2, narrow ? 14 : 24, 0, Math.PI, 0)
    ctx.stroke()
  }
  const high = line.y - (narrow ? 44 : 74)
  if (steps) {
    arrow(ctx, X(state.a), high, X(result()), high, color, 4)
    write(ctx, `${steps > 0 ? '+' : '−'}${Math.abs(steps)}`, (X(state.a) + X(result())) / 2, high - 12, color, { size: narrow ? 16 : 22, align: 'center', weight: 700 })
  }
  handle(ctx, X(state.a), line.y, BLUE)
  ctx.fillStyle = GREEN
  ctx.beginPath()
  ctx.arc(X(result()), line.y, 8, 0, Math.PI * 2)
  ctx.fill()
  const words = state.mode === 'subtract' ? `${signed(state.a)} − (${signed(state.b)}) = ${signed(result())}` : `${signed(state.a)} + (${signed(state.b)}) = ${signed(result())}`
  write(ctx, words, w / 2, h - 16, PALE, { size: narrow ? 18 : 24, align: 'center', weight: 700 })
}

function drawZoom(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const n = whole()
  Object.assign(line, { left: 26, wide: w - 52 })
  const each = (h - top - 46) / 4
  const names = [L('ones', 'इकाई'), L('tenths', 'दशमांश'), L('hundredths', 'शतांश'), L('thousandths', 'सहस्रांश')]
  const colors = [BLUE, ORANGE, '#a78bfa', GREEN]
  // Every line shows a tenth of the one above it, ten times as large.
  rows = [1000, 100, 10, 1].map((step, i) => ({ y: top + each * (i + 0.62), from: Math.floor(n / (step * 10)) * step * 10, step }))
  rows.forEach(({ y, from, step }, i) => {
    const X = (value: number) => line.left + ((value - from) / (step * 10)) * line.wide
    const inside = Math.floor(n / step) * step
    if (i < 3) {
      const next = rows[i + 1]
      ctx.fillStyle = 'rgba(160, 190, 230, 0.12)'
      ctx.beginPath()
      ctx.moveTo(X(inside), y)
      ctx.lineTo(X(inside + step), y)
      ctx.lineTo(line.left + line.wide, next.y)
      ctx.lineTo(line.left, next.y)
      ctx.fill()
      ctx.strokeStyle = colors[i]
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.moveTo(X(inside), y)
      ctx.lineTo(X(inside + step), y)
      ctx.stroke()
    }
    ctx.strokeStyle = PALE
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(line.left, y)
    ctx.lineTo(line.left + line.wide, y)
    for (let k = 0; k <= 10; k++) {
      ctx.moveTo(X(from + k * step), y - 6)
      ctx.lineTo(X(from + k * step), y + 6)
    }
    ctx.stroke()
    for (let k = 0; k <= 10; k++) if (!narrow || k % 2 === 0) write(ctx, ((from + k * step) / 1000).toFixed(i), X(from + k * step), y + 21, MUTED, { size: narrow ? 10 : 12, align: 'center', weight: 500, width: w })
    handle(ctx, X(n), y, colors[i], 13)
    write(ctx, names[i], line.left, y - 13, colors[i], { size: narrow ? 11 : 13 })
  })
  write(ctx, (n / 1000).toFixed(3), w / 2, h - 10, PALE, { size: narrow ? 20 : 26, align: 'center', weight: 700 })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 48 : 10
  if (state.mode === 'zoom') drawZoom(ctx, w, h, top)
  else drawJump(ctx, w, h, top)
  if (challenge && target) targetBadge(ctx, state.mode === 'zoom' ? `${L('Find', 'खोजें')} ${target.to.toFixed(3)}` : L(`Start at ${signed(target.from)}, land on ${signed(target.to)}`, `${signed(target.from)} से चलें, ${signed(target.to)} पर पहुँचें`), w)
}

const KEYS = ['mode', 'a', 'b', 'x'] as const
const shell = new SimShell({
  title: t('title.number-zoom'),
  subtitle: t('sub.number-zoom'),
  selects: [
    {
      id: 'mode',
      label: L('What to do', 'क्या करना है'),
      options: [
        { value: 'add', label: L('Add, also below zero', 'जोड़ें, शून्य से नीचे भी') },
        { value: 'subtract', label: L('Subtract, also below zero', 'घटाएँ, शून्य से नीचे भी') },
        { value: 'zoom', label: L('Zoom into decimals', 'दशमलव में गहराई से देखें') },
      ],
      value: START.mode,
    },
  ],
  sliders: [
    { id: 'a', label: L('Start', 'आरंभ'), min: -10, max: 10, step: 1, value: START.a },
    { id: 'b', label: L('Number to add or subtract', 'जोड़ने या घटाने की संख्या'), min: -10, max: 10, step: 1, value: START.b },
    { id: 'x', label: L('Decimal number', 'दशमलव संख्या'), min: 0, max: 9.999, step: 0.001, value: START.x, format: (v) => v.toFixed(3) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.number-zoom',
  dragHint: L('Drag a point on any of the lines', 'किसी भी रेखा पर बिंदु को खींचें'),
  onInput: (id, value) => {
    const other = id === 'mode' && (value === 'zoom') !== (state.mode === 'zoom')
    Object.assign(state, { [id]: id === 'mode' ? String(value) : Number(value) })
    // A target for jumping makes no sense for decimals, and the other way round.
    if (other) pick()
    update()
  },
  grab: (x, y) => {
    if (state.mode === 'zoom') {
      const row = rows.findIndex(({ y: ry, from, step }) => near(x, y, line.left + ((whole() - from) / (step * 10)) * line.wide, ry, 22))
      return row < 0 ? null : String(row)
    }
    const reach = Math.max(REACH, Math.abs(result()) + 1)
    return near(x, y, line.left + ((state.a + reach) / (2 * reach)) * line.wide, line.y, 26) ? 'start' : null
  },
  drag: (what, x) => {
    const part = Math.max(0, Math.min(1, (x - line.left) / line.wide))
    if (what === 'start') {
      const reach = Math.max(REACH, Math.abs(result()) + 1)
      shell.input('a', part * 2 * reach - reach)
      return
    }
    const { from, step } = rows[Number(what)]
    // The finer digits stay as they are, except on the line that is being dragged.
    shell.input('x', Math.min(9999, from + Math.min(step * 10 - 1, Math.round((part * step * 10) / Math.max(1, step / 10)) * Math.max(1, step / 10))) / 1000)
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
      target = null
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) pick()
    }
    update()
  },
  draw,
})

function pick(): void {
  const random = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1))
  if (state.mode === 'zoom') target = { from: 0, to: random(1001, 9899) / 1000 }
  else {
    const from = random(1, 8) * (Math.random() < 0.5 ? -1 : 1)
    target = { from, to: -Math.sign(from) * random(1, 10 - Math.abs(from)) }
  }
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { mode, a, b } = state
  if (mode === 'zoom') {
    const digits = String(whole()).padStart(4, '0')
    shell.setEquation(`\\begin{gathered} ${(whole() / 1000).toFixed(3)} = ${digits[0]} + \\dfrac{${digits[1]}}{10} + \\dfrac{${digits[2]}}{100} + \\dfrac{${digits[3]}}{1000} \\end{gathered}`)
  } else {
    const put = (value: number) => (value < 0 ? `(${value})` : String(value))
    const extra = mode === 'subtract' && b < 0 ? ` \\\\ ${put(a)} + ${-b} = ${result()}` : mode === 'add' && b < 0 ? ` \\\\ ${put(a)} - ${-b} = ${result()}` : ''
    shell.setEquation(`\\begin{gathered} ${put(a)} ${mode === 'add' ? '+' : '-'} ${put(b)} = ${result()}${extra} \\end{gathered}`)
  }
  let points = 0
  if (target) {
    if (mode === 'zoom') {
      const off = Math.abs(state.x - target.to)
      points = off < 0.0005 ? 100 : Math.max(0, Math.round(88 - Math.log10(1 + off * 1000) * 20))
    } else points = a === target.from && result() === target.to ? 100 : Math.max(0, 85 - 5 * (Math.abs(a - target.from) + Math.abs(result() - target.to)))
  }
  shell.showScore(challenge && target !== null, points)
  shell.requestDraw()
}

update()
