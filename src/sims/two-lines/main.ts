import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { show: 'lines', m1: 1, c1: 1, m2: -1, c2: 5 }
const state = { ...START }
const REACH = 10
let challenge = false
let target: [number, number] | null = null
let chart: Chart | null = null

const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'
const at = (line: 1 | 2, x: number) => (line === 1 ? state.m1 * x + state.c1 : state.m2 * x + state.c2)
/** Where the two lines meet; null if they are parallel. */
const meet = (): [number, number] | null => {
  if (state.m1 === state.m2) return null
  const x = (state.c2 - state.c1) / (state.m1 - state.m2)
  return [x, at(1, x)]
}
/** The point for changing the slope sits at the farthest place that is still in the picture. */
const grip = (line: 1 | 2) => [4, 3, 2, 1].find((x) => Math.abs(at(line, x)) <= 9) ?? 1
/** Which side of each line belongs to the solution. */
const sides = () => ({ lines: null, above: [1, 1], below: [-1, -1], between: [1, -1] })[state.show] ?? null

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 52 : 14
  const size = Math.min(w - 40, h - top - 24)
  // As wide as the picture allows, with equal steps in both directions.
  const wide = Math.min(w - 40, size * 1.5)
  const reach = (REACH * wide) / size
  const marks = [-8, -4, 0, 4, 8]
  chart = new Chart(ctx, { x: (w - wide) / 2 + 6, y: top, w: wide, h: size }, { x: [-reach, reach], y: [-REACH, REACH], xTicks: marks.filter((v) => Math.abs(v) < reach), yTicks: marks })
  const { box } = chart
  const shade = sides()
  if (shade) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(box.x, box.y, box.w, box.h)
    ctx.clip()
    for (const line of [1, 2] as const) {
      const far = shade[line - 1] * 200
      ctx.fillStyle = line === 1 ? 'rgba(76, 201, 240, 0.22)' : 'rgba(247, 178, 103, 0.22)'
      ctx.beginPath()
      for (const [x, y] of [[-reach, at(line, -reach)], [reach, at(line, reach)], [reach, far], [-reach, far]]) ctx.lineTo(chart.toX(x), chart.toY(y))
      ctx.fill()
    }
    ctx.restore()
  }
  chart.frame()
  chart.plot((x) => at(1, x), BLUE, 3.2)
  chart.plot((x) => at(2, x), ORANGE, 3.2, state.m1 === state.m2 && state.c1 === state.c2 ? [12, 12] : undefined)
  for (const [line, color] of [[1, BLUE], [2, ORANGE]] as const) {
    handle(ctx, chart.toX(0), chart.toY(at(line, 0)), color)
    handle(ctx, chart.toX(grip(line)), chart.toY(at(line, grip(line))), color)
  }
  if (challenge && target) {
    ctx.strokeStyle = GREEN
    ctx.lineWidth = 3
    const [x, y] = [chart.toX(target[0]), chart.toY(target[1])]
    ctx.beginPath()
    ctx.moveTo(x - 9, y - 9)
    ctx.lineTo(x + 9, y + 9)
    ctx.moveTo(x + 9, y - 9)
    ctx.lineTo(x - 9, y + 9)
    ctx.stroke()
  }
  const point = meet()
  if (point && Math.abs(point[0]) <= reach && Math.abs(point[1]) <= REACH) {
    chart.dot(...point, GREEN, 7)
    const words = `(${tidy(point[0])}, ${tidy(point[1])})`
    const [x, y] = [chart.toX(point[0]), chart.toY(point[1])]
    ctx.font = '700 15px system-ui, sans-serif'
    const half = ctx.measureText(words).width / 2 + 6
    const middle = Math.max(half, Math.min(w - half, x))
    ctx.fillStyle = 'rgba(7, 17, 31, 0.82)'
    ctx.beginPath()
    ctx.roundRect(middle - half, y - 36, half * 2, 23, 6)
    ctx.fill()
    write(ctx, words, middle, y - 19, GREEN, { size: 15, align: 'center', weight: 700 })
  }
  if (challenge && target) targetBadge(ctx, `${L('Meet at', 'यहाँ मिलें')} (${tidy(target[0])}, ${tidy(target[1])})`, w)
}

const tidy = (value: number) => String(Number(value.toFixed(2))).replace('-', '−')

const KEYS = ['show', 'm1', 'c1', 'm2', 'c2'] as const
const shell = new SimShell({
  title: t('title.two-lines'),
  subtitle: t('sub.two-lines'),
  selects: [
    {
      id: 'show',
      label: L('Show', 'दिखाएँ'),
      options: [
        { value: 'lines', label: L('Two equations: only the lines', 'दो समीकरण: केवल रेखाएँ') },
        { value: 'above', label: L('Inequalities: above both lines', 'असमिकाएँ: दोनों रेखाओं के ऊपर') },
        { value: 'below', label: L('Inequalities: below both lines', 'असमिकाएँ: दोनों रेखाओं के नीचे') },
        { value: 'between', label: L('Above the blue, below the orange', 'नीली के ऊपर, नारंगी के नीचे') },
      ],
      value: START.show,
    },
  ],
  sliders: [
    { id: 'm1', label: L('Blue line: slope m₁', 'नीली रेखा: ढाल m₁'), min: -5, max: 5, step: 0.5, value: START.m1 },
    { id: 'c1', label: L('Blue line: height c₁ at x = 0', 'नीली रेखा: x = 0 पर ऊँचाई c₁'), min: -9, max: 9, step: 1, value: START.c1 },
    { id: 'm2', label: L('Orange line: slope m₂', 'नारंगी रेखा: ढाल m₂'), min: -5, max: 5, step: 0.5, value: START.m2 },
    { id: 'c2', label: L('Orange line: height c₂ at x = 0', 'नारंगी रेखा: x = 0 पर ऊँचाई c₂'), min: -9, max: 9, step: 1, value: START.c2 },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.two-lines',
  dragHint: L('Drag the points on the lines', 'रेखाओं पर बने बिंदुओं को खींचें'),
  onInput: (id, value) => {
    if (id === 'show') state.show = String(value)
    else state[id as 'm1' | 'c1' | 'm2' | 'c2'] = Number(value)
    update()
  },
  grab: (x, y) => {
    if (!chart) return null
    for (const line of [1, 2] as const) {
      if (near(x, y, chart.toX(grip(line)), chart.toY(at(line, grip(line))), 20)) return `m${line}`
      if (near(x, y, chart.toX(0), chart.toY(at(line, 0)), 20)) return `c${line}`
    }
    return null
  },
  drag: (what, _x, y, start) => {
    const line = Number(what[1]) as 1 | 2
    // While a slope is dragged its point stays at the same x.
    if (start) heldAt = grip(line)
    const height = chart!.fromY(y)
    if (what[0] === 'c') shell.input(what, height)
    else shell.input(what, (height - at(line, 0)) / heldAt)
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const pick = () => Math.floor(Math.random() * 11) - 5
        const here = meet()
        do target = [pick() || 2, pick()]
        while (here && Math.hypot(target[0] - here[0], target[1] - here[1]) < 2)
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})
let heldAt = 2

function update(): void {
  const right = (m: number, c: number) => {
    const slope = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`
    return slope ? `${slope}${c ? ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : ''}` : String(c)
  }
  const { show, m1, c1, m2, c2 } = state
  const [s1, s2] = (sides() ?? [0, 0]).map((s) => (s > 0 ? '\\ge' : s < 0 ? '\\le' : '='))
  const point = meet()
  const result = point
    ? `x = ${Number(point[0].toFixed(2))},\\ y = ${Number(point[1].toFixed(2))}`
    : `\\text{${c1 === c2 ? L('the same line: endless solutions', 'एक ही रेखा: अनगिनत हल') : L('parallel: no solution', 'समांतर: कोई हल नहीं')}}`
  shell.setEquation(`\\begin{gathered} y ${s1} ${right(m1, c1)} \\\\ y ${s2} ${right(m2, c2)} \\\\ ${show === 'lines' ? result : point ? `\\text{${L('corner', 'कोना')}}\\ (${Number(point[0].toFixed(2))},\\ ${Number(point[1].toFixed(2))})` : result} \\end{gathered}`)
  const off = target && point ? Math.hypot(point[0] - target[0], point[1] - target[1]) : 20
  shell.showScore(challenge && target !== null, off < 0.05 ? 100 : Math.max(0, Math.round(88 - off * 7)))
  shell.requestDraw()
}

update()
