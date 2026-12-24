import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart, ticks } from '../../lib/chart'
import { near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { kind: 'arithmetic', first: 3, difference: 4, ratio: 1.5, rate: 8, n: 8 }
/** Savings at the start. */
const MONEY = 1000
const state = { ...START }
let challenge = false
let target: number | null = null
let chart: Chart | null = null

const saving = () => state.kind === 'interest'
/** The n-th term. For savings: the money after n years with compound interest. */
function term(n: number): number {
  if (saving()) return MONEY * (1 + state.rate / 100) ** n
  return state.kind === 'arithmetic' ? state.first + (n - 1) * state.difference : state.first * state.ratio ** (n - 1)
}
const simple = (n: number) => MONEY * (1 + (n * state.rate) / 100)
const sum = (n: number) => Array.from({ length: n }, (_, i) => term(i + 1)).reduce((a, b) => a + b, 0)
const tidy = (value: number) => {
  const size = Math.abs(value)
  return String(Number(value.toFixed(size >= 1000 ? 0 : size >= 10 ? 1 : 2)))
}
const ORANGE = '#f7b267'
const GREEN = '#4ade80'

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 60 : 34
  const from = saving() ? 0 : 1
  const last = Math.max(8, state.n)
  const all = Array.from({ length: last - from + 1 }, (_, i) => from + i)
  const values = all.map(term)
  const high = Math.max(1, ...values.slice(0, state.n - from + 1)) * 1.12
  const low = Math.min(0, ...values.slice(0, state.n - from + 1)) * 1.12
  const x = high >= 10000 ? 62 : 46
  chart = new Chart(ctx, { x, y: top, w: w - x - 12, h: h - top - 46 }, { x: [from - 0.5, last + 0.5], y: [low, high], yTicks: ticks(low, high, 5) })
  chart.frame()
  const each = (w - x - 12) / all.length
  const zero = chart.toY(0)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, top - 2, w - x, h - top - 42)
  ctx.clip()
  all.forEach((n, i) => {
    const inside = n <= state.n
    const y = chart!.toY(values[i])
    const left = chart!.toX(n) - each * 0.36
    ctx.fillStyle = n === state.n ? GREEN : inside ? 'rgba(76, 201, 240, 0.75)' : 'rgba(76, 201, 240, 0.16)'
    ctx.fillRect(left, Math.min(y, zero), each * 0.72, Math.max(1.5, Math.abs(y - zero)))
    // What simple interest would give, and what each step adds.
    if (saving()) {
      ctx.fillStyle = 'rgba(247, 178, 103, 0.85)'
      ctx.fillRect(left, chart!.toY(simple(n)) - 1.5, each * 0.72, 3)
    } else if (n > 1 && inside) {
      ctx.fillStyle = 'rgba(247, 178, 103, 0.8)'
      ctx.fillRect(left, Math.min(y, chart!.toY(values[i - 1])), each * 0.72, Math.max(1.5, Math.abs(chart!.toY(values[i - 1]) - y)))
      if (n === state.n) {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.45)'
        ctx.fillRect(left, Math.min(y, chart!.toY(values[i - 1])), each * 0.72, Math.max(1.5, Math.abs(chart!.toY(values[i - 1]) - y)))
      }
    }
  })
  ctx.restore()
  all.forEach((n, i) => {
    if (narrow && all.length > 12 && n % 2 && n !== state.n) return
    write(ctx, String(n), chart!.toX(n), h - 28, n === state.n ? GREEN : 'rgba(160, 190, 230, 0.9)', { size: 12, align: 'center' })
    if (n === state.n || (n < state.n && each > 40)) write(ctx, tidy(values[i]), chart!.toX(n), Math.max(top - 6, Math.min(chart!.toY(values[i]), zero) - 6), n === state.n ? GREEN : 'rgba(232, 238, 247, 0.9)', { size: n === state.n ? 15 : 12, align: 'center', weight: 700, width: w })
  })
  write(ctx, saving() ? L('years', 'वर्ष') : L('number of the term', 'पद की संख्या'), w - 12, h - 9, 'rgba(160, 190, 230, 0.9)', { size: 12, align: 'right' })
  const note = saving()
    ? L('orange line: simple interest', 'नारंगी रेखा: साधारण ब्याज')
    : state.kind === 'arithmetic' ? L(`always ${state.difference < 0 ? '−' : '+'}${Math.abs(state.difference)}`, `हर बार ${state.difference < 0 ? '−' : '+'}${Math.abs(state.difference)}`) : L(`always × ${state.ratio}`, `हर बार × ${state.ratio}`)
  write(ctx, note, x, h - 9, ORANGE, { size: 13 })
  if (challenge && target !== null) targetBadge(ctx, `${L('Make the sum', 'योग बनाएँ')} ${target}`, w)
}

const KEYS = ['kind', 'first', 'difference', 'ratio', 'rate', 'n'] as const
const shell = new SimShell({
  title: t('title.sequences'),
  subtitle: t('sub.sequences'),
  selects: [
    {
      id: 'kind',
      label: L('Kind', 'प्रकार'),
      options: [
        { value: 'arithmetic', label: L('Arithmetic: add the same', 'समांतर श्रेढ़ी: उतना ही जोड़ें') },
        { value: 'geometric', label: L('Geometric: multiply by the same', 'गुणोत्तर श्रेढ़ी: उतने से ही गुणा') },
        { value: 'interest', label: L('Savings: compound interest', 'बचत: चक्रवृद्धि ब्याज') },
      ],
      value: START.kind,
    },
  ],
  sliders: [
    { id: 'n', label: L('Number of terms, or years', 'पदों की संख्या, या वर्ष'), min: 1, max: 20, step: 1, value: START.n },
    { id: 'first', label: L('First term a', 'पहला पद a'), min: 1, max: 20, step: 1, value: START.first },
    { id: 'difference', label: L('Difference d (arithmetic)', 'सार्व अंतर d (समांतर)'), min: -5, max: 10, step: 1, value: START.difference },
    { id: 'ratio', label: L('Ratio r (geometric)', 'सार्व अनुपात r (गुणोत्तर)'), min: 0.5, max: 2, step: 0.1, value: START.ratio, format: (v) => v.toFixed(1) },
    { id: 'rate', label: L('Interest each year (savings)', 'हर वर्ष ब्याज (बचत)'), min: 1, max: 15, step: 1, value: START.rate, format: (v) => `${v} %` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.sequences',
  dragHint: L('Drag the green bar to the left or right', 'हरी पट्टी को दाएँ-बाएँ खींचें'),
  onInput: (id, value) => {
    if (id === 'kind') state.kind = String(value)
    else state[id as 'first' | 'difference' | 'ratio' | 'rate' | 'n'] = Number(value)
    update()
  },
  grab: (x, y) => (chart && y > chart.box.y && y < chart.box.y + chart.box.h && near(x, 0, chart.toX(state.n), 0, 22) ? 'bar' : null),
  drag: (_, x) => shell.input('n', chart!.fromX(x)),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const pick = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1))
        const before = target
        do {
          const [a, d, n] = [pick(1, 12), pick(1, 8), pick(5, 12)]
          target = (n * (2 * a + (n - 1) * d)) / 2
        } while (target === before || target === sum(state.n))
      }
      if (challenge && saving()) {
        state.kind = 'arithmetic'
        shell.setValue('kind', 'arithmetic')
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { kind, first, difference, ratio, rate, n } = state
  const minus = difference < 0 ? `(${difference})` : difference
  const lines = {
    arithmetic: ['a_n = a + (n - 1)d', `a_{${n}} = ${first} + ${n - 1} \\times ${minus} = ${tidy(term(n))}`, `S_{${n}} = \\tfrac{n}{2}(a + a_n) = ${tidy(sum(n))}`],
    geometric: [`a_{${n}} = a r^{n-1} = ${first} \\times ${ratio}^{${n - 1}} = ${tidy(term(n))}`, `S_{${n}} = ${tidy(sum(n))}`],
    interest: [`${MONEY} \\times ${(1 + rate / 100).toFixed(2)}^{${n}} = ${term(n).toFixed(0)}`, `\\text{${L('simple interest', 'साधारण ब्याज')}}: ${simple(n).toFixed(0)}`],
  }[kind]!
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const off = target === null ? 0 : Math.abs(sum(n) - target) / target
  shell.showScore(challenge && target !== null, saving() ? 0 : off < 0.005 ? 100 : Math.max(0, Math.round(88 - off * 80)))
  shell.requestDraw()
}

update()
