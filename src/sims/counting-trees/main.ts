import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrange, binomial, choose, reduce, twoBalls, type Fraction } from '../../lib/chance'
import { Chart } from '../../lib/chart'
import { near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { mode: 'tree', back: 'no', red: 3, blue: 2, n: 6, k: 2, p: 50 }
const state = { ...START }
let challenge = false
let target: Fraction | null = null
const view = { x: 0, each: 1, y: 0, tall: 1 }

const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const RED = '#f87171'
const BLUE = '#4cc9f0'
const GREEN = '#4ade80'
const said = (f: Fraction) => `${f[0]}/${f[1]}`
const tree = () => twoBalls(state.red, state.blue, state.back === 'yes')
/** Chance of one red and one blue ball, in any order. */
const different = (): Fraction => {
  const { both } = tree()
  return reduce([both[1][0] + both[2][0], both[1][1]])
}

function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function drawTree(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  // The bag.
  const bag = narrow ? { x: 8, y: top + 4, w: w - 16, h: 40 } : { x: 14, y: top + (h - top) * 0.28, w: w * 0.17, h: (h - top) * 0.4 }
  ctx.strokeStyle = MUTED
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(bag.x, bag.y, bag.w, bag.h, 14)
  ctx.stroke()
  const all = state.red + state.blue
  const cols = narrow ? 18 : 4
  const size = Math.min(bag.w / cols, bag.h / Math.ceil(all / cols))
  const r = Math.min(size * 0.4, 14)
  for (let i = 0; i < all; i++) ball(ctx, bag.x + ((i % cols) + 0.5) * (bag.w / cols), bag.y + bag.h - (Math.floor(i / cols) + 0.5) * Math.min(size, narrow ? 40 : 34), r, i < state.red ? RED : BLUE)

  const { first, second, both } = tree()
  const left = narrow ? 14 : w * 0.17 + 40
  const [x1, x2] = [left + (w - left) * 0.3, left + (w - left) * 0.62]
  const y0 = narrow ? top + 54 : top + 6
  const tall = h - y0 - 38
  const start: [number, number] = [left, y0 + tall / 2]
  const mid = [0.25, 0.75].map((part): [number, number] => [x1, y0 + tall * part])
  const ends = [0.115, 0.385, 0.615, 0.885].map((part): [number, number] => [x2, y0 + tall * part])
  const font = narrow ? 12 : 16
  const branch = (from: [number, number], to: [number, number], f: Fraction, color: string) => {
    const none = f[0] === 0
    ctx.strokeStyle = none ? 'rgba(160, 190, 230, 0.3)' : color
    ctx.lineWidth = none ? 1.5 : 2 + 5 * (f[0] / f[1])
    ctx.beginPath()
    ctx.moveTo(...from)
    ctx.lineTo(...to)
    ctx.stroke()
    const down = to[1] > from[1]
    write(ctx, said(f), (from[0] + to[0]) / 2 - 4, (from[1] + to[1]) / 2 + (down ? font * 1.4 : -font * 0.7), PALE, { size: font, align: 'center', weight: 700 })
  }
  first.forEach((f, i) => branch(start, mid[i], f, i ? BLUE : RED))
  second.forEach((f, i) => branch(mid[i < 2 ? 0 : 1], ends[i], f, i % 2 ? BLUE : RED))
  mid.forEach(([x, y], i) => ball(ctx, x, y, narrow ? 8 : 11, i ? BLUE : RED))
  both.forEach((f, i) => {
    const [x, y] = ends[i]
    ball(ctx, x, y, narrow ? 7 : 10, i % 2 ? BLUE : RED)
    const mixed = i === 1 || i === 2
    write(ctx, `${said(f)}${narrow ? '' : ` = ${((f[0] / f[1]) * 100).toFixed(1)}%`}`, x + 18, y + 6, mixed ? GREEN : PALE, { size: font + 1, weight: 700, width: w })
  })
  write(ctx, `${L('two different colours', 'दो अलग रंग')}: ${said(different())} = ${((different()[0] / different()[1]) * 100).toFixed(1)}%`, w / 2, h - 12, GREEN, { size: narrow ? 13 : 18, align: 'center', weight: 700, width: w })
}

function drawPascal(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const { n } = state
  const k = Math.min(state.k, n)
  // The people to choose from; the first k are chosen.
  const size = Math.min((w - 40) / n, 56)
  const y = top + (narrow ? 20 : 30)
  for (let i = 0; i < n; i++) {
    const x = w / 2 + (i - (n - 1) / 2) * size
    const color = i < k ? GREEN : 'rgba(160, 190, 230, 0.5)'
    ball(ctx, x, y, size * 0.17, color)
    ctx.beginPath()
    ctx.ellipse(x, y + size * 0.48, size * 0.27, size * 0.24, 0, Math.PI, 0)
    ctx.fill()
  }
  // Pascal's triangle: every number is the sum of the two above it.
  const rows = Math.max(n, 5) + 1
  const from = y + size * 0.6 + 16
  const each = (h - from - 34) / rows
  const wide = Math.min((w - 16) / rows, narrow ? 34 : 62)
  Object.assign(view, { x: w / 2, each: wide, y: from, tall: each })
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j <= i; j++) {
      const x = w / 2 + (j - i / 2) * wide
      const cy = from + (i + 0.5) * each
      const hit = i === n && j === k
      const above = i === n - 1 && (j === k || j === k - 1)
      if (hit || above || i === n) {
        ctx.fillStyle = hit ? GREEN : above ? 'rgba(247, 178, 103, 0.55)' : 'rgba(76, 201, 240, 0.22)'
        ctx.beginPath()
        ctx.roundRect(x - wide * 0.45, cy - each * 0.42, wide * 0.9, each * 0.84, 6)
        ctx.fill()
      }
      write(ctx, String(choose(i, j)), x, cy + 5, hit ? '#07111f' : PALE, { size: Math.min(narrow ? 11 : 16, each * 0.62), align: 'center', weight: hit ? 800 : 600 })
    }
  }
  write(ctx, L(`${choose(n, k)} ways to choose ${k} of ${n}; ${arrange(n, k)} if the order counts`, `${n} में से ${k} चुनने के ${choose(n, k)} तरीके; क्रम गिनें तो ${arrange(n, k)}`), w / 2, h - 11, GREEN, { size: narrow ? 12 : 16, align: 'center', weight: 700, width: w })
}

function drawBinomial(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const { n } = state
  const p = state.p / 100
  const k = Math.min(state.k, n)
  const chances = Array.from({ length: n + 1 }, (_, i) => binomial(n, p, i))
  const high = Math.max(...chances) * 118
  const chart = new Chart(ctx, { x: 44, y: top + 24, w: w - 60, h: h - top - 82 }, { x: [-0.6, n + 0.6], y: [0, high], yTicks: high > 60 ? [0, 25, 50, 75, 100].filter((v) => v < high) : [0, 10, 20, 30, 40, 50].filter((v) => v < high), yLabel: '%' })
  chart.frame()
  const each = chart.box.w / (n + 1.2)
  Object.assign(view, { x: chart.toX(0), each, y: chart.box.y, tall: chart.box.h })
  chances.forEach((chance, i) => {
    ctx.fillStyle = i === k ? GREEN : 'rgba(76, 201, 240, 0.7)'
    const y = chart.toY(chance * 100)
    ctx.fillRect(chart.toX(i) - each * 0.38, y, each * 0.76, chart.box.y + chart.box.h - y)
    write(ctx, String(i), chart.toX(i), chart.box.y + chart.box.h + 18, i === k ? GREEN : MUTED, { size: 14, align: 'center', weight: 700 })
    if (each > 38 || i === k) write(ctx, `${(chance * 100).toFixed(1)}`, chart.toX(i), y - 6, i === k ? GREEN : PALE, { size: 13, align: 'center' })
  })
  write(ctx, L(`exactly ${k} hits in ${n} tries: ${(chances[k] * 100).toFixed(1)}%`, `${n} कोशिशों में ठीक ${k} सफलताएँ: ${(chances[k] * 100).toFixed(1)}%`), w / 2, h - 13, GREEN, { size: w < 560 ? 14 : 18, align: 'center', weight: 700, width: w })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 48 : 6
  ;({ tree: drawTree, choose: drawPascal, binomial: drawBinomial })[state.mode]!(ctx, w, h, top)
  if (challenge && target) targetBadge(ctx, `${L('Two different colours', 'दो अलग रंग')}: ${said(target)}`, w)
}

const KEYS = ['mode', 'back', 'red', 'blue', 'n', 'k', 'p'] as const
const shell = new SimShell({
  title: t('title.counting-trees'),
  subtitle: t('sub.counting-trees'),
  selects: [
    {
      id: 'mode',
      label: L('Show', 'दिखाएँ'),
      options: [
        { value: 'tree', label: L('Tree: two balls out of a bag', 'वृक्ष: थैले से दो गेंदें') },
        { value: 'choose', label: L('Choose k out of n', 'n में से k चुनें') },
        { value: 'binomial', label: L('Many tries: binomial', 'कई कोशिशें: द्विपद') },
      ],
      value: START.mode,
    },
    { id: 'back', label: L('Put the first ball back?', 'पहली गेंद वापस रखें?'), options: [{ value: 'no', label: L('No', 'नहीं') }, { value: 'yes', label: L('Yes', 'हाँ') }], value: START.back },
  ],
  sliders: [
    { id: 'red', label: L('Red balls', 'लाल गेंदें'), min: 1, max: 9, step: 1, value: START.red },
    { id: 'blue', label: L('Blue balls', 'नीली गेंदें'), min: 1, max: 9, step: 1, value: START.blue },
    { id: 'n', label: L('n: people or tries', 'n: लोग या कोशिशें'), min: 1, max: 10, step: 1, value: START.n },
    { id: 'k', label: L('k: chosen, or hits', 'k: चुने गए, या सफलताएँ'), min: 0, max: 10, step: 1, value: START.k },
    { id: 'p', label: L('Chance of a hit in one try', 'एक कोशिश में सफलता की प्रायिकता'), min: 5, max: 95, step: 5, value: START.p, format: (v) => `${v} %` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.counting-trees',
  dragHint: L('Tap a bar or a number in the last row to choose k', 'k चुनने के लिए पट्टी या अंतिम पंक्ति की संख्या छुएँ'),
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'mode' || id === 'back' ? String(value) : Number(value) })
    if (id === 'n') limit()
    if (state.mode !== 'tree') challenge = false
    update()
  },
  grab: (x, y) => {
    if (state.mode === 'binomial') return y > view.y && y < view.y + view.tall + 24 && x > view.x - view.each / 2 ? 'k' : null
    return state.mode === 'choose' && near(0, y, 0, view.y + (state.n + 0.5) * view.tall, view.tall / 2) ? 'k' : null
  },
  drag: (_, x) => shell.input('k', state.mode === 'binomial' ? (x - view.x) / view.each : (x - view.x) / view.each + state.n / 2),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      shell.setSliderBounds('k', 0, START.n)
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const pick = () => 1 + Math.floor(Math.random() * 6)
        const before = target ? said(target) : ''
        do {
          const { both } = twoBalls(pick(), pick(), false)
          target = reduce([both[1][0] * 2, both[1][1]])
        } while (said(target) === before || said(target) === said(different()) || target[1] === 1)
      }
      if (challenge) {
        state.mode = 'tree'
        shell.setValue('mode', 'tree')
      }
    }
    update()
  },
  draw,
})

/** Nobody can choose more than there are. */
function limit(): void {
  shell.setSliderBounds('k', 0, state.n)
  state.k = Number(shell.values.k)
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { mode, n } = state
  const p = state.p / 100
  const k = Math.min(state.k, n)
  const over = (f: Fraction) => `\\dfrac{${f[0]}}{${f[1]}}`
  const { first, second } = tree()
  const lines = {
    tree: () => [`P = ${over(first[0])} \\cdot ${over(second[1])} + ${over(first[1])} \\cdot ${over(second[2])}`, `= ${over(different())}`],
    choose: () => [`\\binom{${n}}{${k}} = \\dfrac{${n}!}{${k}!\\,${n - k}!} = ${choose(n, k)}`, `${choose(n, k)} \\times ${k}! = ${arrange(n, k)}`],
    binomial: () => [`P(${k}) = \\binom{${n}}{${k}} \\times ${p.toFixed(2)}^{${k}} \\times ${(1 - p).toFixed(2)}^{${n - k}}`, `= ${binomial(n, p, k).toFixed(3)}`],
  }[mode]!()
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const now = different()
  const off = target ? Math.abs(now[0] / now[1] - target[0] / target[1]) : 0
  shell.showScore(challenge && target !== null, off < 1e-9 ? 100 : Math.max(0, Math.round(86 - off * 150)))
  shell.requestDraw()
}

limit()
update()
