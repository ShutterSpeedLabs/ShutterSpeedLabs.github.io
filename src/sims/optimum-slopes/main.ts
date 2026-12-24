import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart, ticks } from '../../lib/chart'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { LAWS, solve, type Law } from '../../lib/slope-field'

const START = { mode: 'box', law: 'growth' as Law, cut: 3, sheet: 30, side: 6, fence: 40, first: 1 }
const state = { ...START }
let challenge = false
let chart: Chart | null = null

const MUTED = 'rgba(160, 190, 230, 0.9)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'

/** What is made as large as possible: value and slope for a choice x, the best x, and the largest x there is. */
function goal() {
  if (state.mode === 'box') {
    const s = state.sheet
    return { x: state.cut, best: s / 6, end: s / 2, value: (x: number) => x * (s - 2 * x) ** 2, slope: (x: number) => (s - 2 * x) * (s - 6 * x), unit: 'cm³' }
  }
  const p = state.fence
  return { x: state.side, best: p / 4, end: p / 2, value: (x: number) => x * (p - 2 * x), slope: (x: number) => p - 4 * x, unit: 'm²' }
}

function drawBox(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number): void {
  const { sheet, cut } = state
  const size = Math.min(wide, tall * 0.5)
  const unit = size / sheet
  const [cx, top] = [x + wide / 2, y]
  // The sheet with its four corners cut out.
  const left = cx - size / 2
  ctx.fillStyle = 'rgba(247, 178, 103, 0.35)'
  ctx.fillRect(left + cut * unit, top, size - 2 * cut * unit, size)
  ctx.fillRect(left, top + cut * unit, size, size - 2 * cut * unit)
  ctx.strokeStyle = ORANGE
  ctx.lineWidth = 2
  ctx.setLineDash([5, 4])
  ctx.strokeRect(left + cut * unit, top + cut * unit, size - 2 * cut * unit, size - 2 * cut * unit)
  ctx.setLineDash([])
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.8)'
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ctx.strokeRect(left + a * (size - cut * unit), top + b * (size - cut * unit), cut * unit, cut * unit)
  write(ctx, `${cut} cm`, left + (cut * unit) / 2, top - 6, '#f87171', { size: 13, align: 'center' })
  // The folded box, seen from above and from the side.
  const base = sheet - 2 * cut
  const scale = Math.min((wide * 0.62) / Math.max(base * 1.45, 1), (tall * 0.36) / Math.max(base * 0.45 + cut, 1), unit * 1.1)
  const [w, d, h] = [base * scale, base * scale * 0.45, cut * scale]
  const [bx, by] = [cx - (w + d) / 2, y + tall - 8]
  const p = (a: number, b: number, c: number): [number, number] => [bx + a * w + b * d, by - b * d - c * h]
  const face = (points: [number, number][], color: string) => {
    ctx.beginPath()
    for (const q of points) ctx.lineTo(...q)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = ORANGE
    ctx.lineWidth = 2
    ctx.stroke()
  }
  face([p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)], 'rgba(247, 178, 103, 0.25)')
  face([p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], 'rgba(247, 178, 103, 0.4)')
  face([p(0, 0, 0), p(0, 1, 0), p(0, 1, 1), p(0, 0, 1)], 'rgba(247, 178, 103, 0.4)')
  face([p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], 'rgba(247, 178, 103, 0.55)')
  face([p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], 'rgba(247, 178, 103, 0.7)')
}

function drawFence(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number): void {
  const { fence, side } = state
  const across = fence - 2 * side
  const unit = Math.min(wide / fence, (tall - 40) / (fence / 2))
  const cx = x + wide / 2
  ctx.fillStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.fillRect(x, y, wide, 14)
  write(ctx, L('wall', 'दीवार'), x + 6, y - 6, MUTED, { size: 13 })
  ctx.fillStyle = 'rgba(74, 222, 128, 0.3)'
  ctx.fillRect(cx - (across * unit) / 2, y + 14, across * unit, side * unit)
  ctx.strokeStyle = ORANGE
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(cx - (across * unit) / 2, y + 14)
  ctx.lineTo(cx - (across * unit) / 2, y + 14 + side * unit)
  ctx.lineTo(cx + (across * unit) / 2, y + 14 + side * unit)
  ctx.lineTo(cx + (across * unit) / 2, y + 14)
  ctx.stroke()
  write(ctx, `${Number(across.toFixed(1))} m`, cx, y + 14 + side * unit + 22, ORANGE, { size: 14, align: 'center', weight: 700 })
  write(ctx, `${side} m`, cx - (across * unit) / 2 - 8, y + 14 + (side * unit) / 2 + 5, ORANGE, { size: 14, align: 'right', weight: 700, width: x + wide + 400 })
}

function drawGoal(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const { x, best, end, value, slope, unit } = goal()
  const box = narrow ? { x: 30, y: top + 16, w: w - 60, h: h * 0.44 } : { x: 24, y: top + 26, w: w * 0.36, h: h - top - 60 }
  if (state.mode === 'box') drawBox(ctx, box.x, box.y, box.w, box.h)
  else drawFence(ctx, box.x, box.y, box.w, box.h)
  const gx = narrow ? 52 : w * 0.36 + 92
  const gy = narrow ? top + h * 0.44 + 50 : top + 20
  const high = value(best) * 1.15
  chart = new Chart(ctx, { x: gx, y: gy, w: w - gx - 14, h: h - gy - 40 }, { x: [0, end], y: [0, high], xTicks: ticks(0, end, 5), yTicks: ticks(0, high, narrow ? 3 : 5), xLabel: state.mode === 'box' ? L('cut (cm)', 'काट (cm)') : L('side at the wall (m)', 'दीवार से लगी भुजा (m)'), yLabel: unit })
  chart.frame()
  chart.plot(value, BLUE, 3.2)
  // The tangent: level at the top.
  const reach = end * 0.17
  chart.curve([[x - reach, value(x) - reach * slope(x)], [x + reach, value(x) + reach * slope(x)]], ORANGE, 3)
  handle(ctx, chart.toX(x), chart.toY(value(x)), GREEN)
  chart.dot(x, value(x), GREEN, 5)
  if (narrow) write(ctx, `${Number(value(x).toFixed(1))} ${unit}`, w - 14, gy - 7, GREEN, { size: 15, align: 'right', weight: 700 })
  else write(ctx, `${Number(value(x).toFixed(1))} ${unit}`, chart.toX(x) + (slope(x) > 0 ? -18 : 18), chart.toY(value(x)) - 10, GREEN, { size: 16, align: slope(x) > 0 ? 'right' : 'left', weight: 700, width: w })
}

function drawField(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const law = LAWS[state.law]
  chart = new Chart(ctx, { x: 40, y: top + 20, w: w - 56, h: h - top - 62 }, { x: [0, 10], y: [-3, 9], xTicks: [0, 2, 4, 6, 8, 10], yTicks: [-2, 0, 2, 4, 6, 8], xLabel: 'x', yLabel: 'y' })
  chart.frame()
  const across = w < 560 ? 14 : 24
  const step = chart.box.w / across
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.75)'
  ctx.lineWidth = 2
  for (let i = 0.5; i < across; i++) {
    for (let j = 0.5; j * step < chart.box.h; j++) {
      const [px, py] = [chart.box.x + i * step, chart.box.y + j * step]
      const slope = law.at(chart.fromX(px), chart.fromY(py))
      // The slope as it looks on the screen, where one step up is not as long as one to the right.
      const turn = Math.atan2(-slope * (chart.box.h / 12), chart.box.w / 10)
      const [dx, dy] = [Math.cos(turn) * step * 0.34, Math.sin(turn) * step * 0.34]
      ctx.beginPath()
      ctx.moveTo(px - dx, py - dy)
      ctx.lineTo(px + dx, py + dy)
      ctx.stroke()
    }
  }
  chart.curve(solve(state.law, state.first, 10), GREEN, 4)
  handle(ctx, chart.toX(0), chart.toY(state.first), GREEN)
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 48 : 6
  if (state.mode === 'field') drawField(ctx, w, h, top)
  else drawGoal(ctx, w, h, top)
  if (challenge) targetBadge(ctx, state.mode === 'box' ? L('Make the largest box', 'सबसे बड़ा डिब्बा बनाएँ') : L('Fence the largest field', 'सबसे बड़ा खेत घेरें'), w)
}

const KEYS = ['mode', 'law', 'cut', 'sheet', 'side', 'fence', 'first'] as const
const shell = new SimShell({
  title: t('title.optimum-slopes'),
  subtitle: t('sub.optimum-slopes'),
  selects: [
    {
      id: 'mode',
      label: L('Problem', 'प्रश्न'),
      options: [
        { value: 'box', label: L('The largest box from a sheet', 'एक शीट से सबसे बड़ा डिब्बा') },
        { value: 'fence', label: L('The largest field at a wall', 'दीवार से लगा सबसे बड़ा खेत') },
        { value: 'field', label: L('Follow the slopes: y′ = …', 'ढालों का पीछा करें: y′ = …') },
      ],
      value: START.mode,
    },
    { id: 'law', label: L('Rule for the slopes', 'ढालों का नियम'), options: Object.entries(LAWS).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })), value: START.law },
  ],
  sliders: [
    { id: 'cut', label: L('Box: corner cut out', 'डिब्बा: कटा कोना'), min: 0.1, max: 14.9, step: 0.1, value: START.cut, format: (v) => `${v.toFixed(1)} cm` },
    { id: 'sheet', label: L('Box: side of the sheet', 'डिब्बा: शीट की भुजा'), min: 12, max: 60, step: 3, value: START.sheet, format: (v) => `${v} cm` },
    { id: 'side', label: L('Field: side at the wall', 'खेत: दीवार से लगी भुजा'), min: 0.5, max: 19.5, step: 0.5, value: START.side, format: (v) => `${v.toFixed(1)} m` },
    { id: 'fence', label: L('Field: length of the fence', 'खेत: बाड़ की लंबाई'), min: 20, max: 100, step: 2, value: START.fence, format: (v) => `${v} m` },
    { id: 'first', label: L('Slopes: start at y =', 'ढाल: आरंभ y ='), min: -2, max: 8, step: 0.5, value: START.first },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.optimum-slopes',
  dragHint: L('Drag the green point', 'हरे बिंदु को खींचें'),
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'mode' || id === 'law' ? String(value) : Number(value) })
    limits()
    if (state.mode === 'field') challenge = false
    update()
  },
  grab: (x, y) => {
    if (!chart) return null
    if (state.mode === 'field') return near(x, y, chart.toX(0), chart.toY(state.first), 28) ? 'first' : null
    const { x: at, value } = goal()
    return near(x, y, chart.toX(at), chart.toY(value(at)), 28) ? (state.mode === 'box' ? 'cut' : 'side') : null
  },
  drag: (id, x, y) => shell.input(id, id === 'first' ? chart!.fromY(y) : chart!.fromX(x)),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      set(START)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge) {
        const other = <T,>(list: T[], now: T) => {
          const rest = list.filter((value) => value !== now)
          return rest[Math.floor(Math.random() * rest.length)]
        }
        // Every new round changes between the two problems.
        if (state.mode === 'box') set({ ...state, mode: 'fence', fence: other([20, 24, 28, 32, 48, 60, 72, 80], state.fence), side: 1 })
        else set({ ...state, mode: 'box', sheet: other([12, 18, 24, 36, 42, 48, 54, 60], state.sheet), cut: 1 })
      }
    }
    update()
  },
  draw,
})

function set(values: typeof START): void {
  Object.assign(state, values)
  shell.setSliderBounds('cut', 0.1, state.sheet / 2 - 0.1)
  shell.setSliderBounds('side', 0.5, state.fence / 2 - 0.5)
  for (const key of KEYS) shell.setValue(key, values[key])
}

/** A cut cannot be larger than half of the sheet, and two sides not longer than the fence. */
function limits(): void {
  shell.setSliderBounds('cut', 0.1, state.sheet / 2 - 0.1)
  shell.setSliderBounds('side', 0.5, state.fence / 2 - 0.5)
  state.cut = Number(shell.values.cut)
  state.side = Number(shell.values.side)
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { mode, law, sheet, fence, first } = state
  if (mode === 'field') {
    const [until, end] = solve(law, first, 10).at(-1)!
    shell.setEquation(`\\begin{gathered} ${LAWS[law].tex} \\\\ y(0) = ${first},\\ ${until > 9.99 ? `y(10) = ${end.toFixed(1)}` : `\\text{${L('the curve runs away', 'वक्र बेकाबू हो जाता है')}}`} \\end{gathered}`)
    shell.showScore(false)
  } else {
    const { x, value, slope, best } = goal()
    const tidy = (n: number) => Number(n.toFixed(1))
    shell.setEquation(
      mode === 'box'
        ? `\\begin{gathered} V = x(${sheet} - 2x)^2 = ${tidy(value(x))}\\ \\text{cm}^3 \\\\ V' = (${sheet} - 2x)(${sheet} - 6x) = ${tidy(slope(x))} \\end{gathered}`
        : `\\begin{gathered} A = x(${fence} - 2x) = ${tidy(value(x))}\\ \\text{m}^2 \\\\ A' = ${fence} - 4x = ${tidy(slope(x))} \\end{gathered}`,
    )
    const part = value(x) / value(best)
    shell.showScore(challenge, part > 0.9995 ? 100 : Math.max(0, Math.min(89, Math.round(part * 89))))
  }
  shell.requestDraw()
}

update()
