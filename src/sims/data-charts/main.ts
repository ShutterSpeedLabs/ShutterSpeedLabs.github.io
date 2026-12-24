import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const FRUITS = [
  { id: 'mango', en: 'Mango', hi: 'आम', color: '#f7b267' },
  { id: 'apple', en: 'Apple', hi: 'सेब', color: '#f87171' },
  { id: 'banana', en: 'Banana', hi: 'केला', color: '#e3c341' },
  { id: 'grapes', en: 'Grapes', hi: 'अंगूर', color: '#a78bfa' },
  { id: 'guava', en: 'Guava', hi: 'अमरूद', color: '#4ade80' },
] as const
type Fruit = (typeof FRUITS)[number]['id']
const MOST = 12
const START = { chart: 'bar', mango: 8, apple: 5, banana: 6, grapes: 3, guava: 2 }
const state: Record<Fruit, number> & { chart: string } = { ...START }
let challenge = false
let target: { total: number; best: Fruit; lead: number } | null = null
const view = { left: 0, each: 1, bottom: 0, unit: 1 }

const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const votes = () => FRUITS.map(({ id }) => state[id])
const total = () => votes().reduce((a, b) => a + b, 0)
const name = (id: Fruit) => {
  const { en, hi } = FRUITS.find((fruit) => fruit.id === id)!
  return L(en, hi)
}
/** The fruit with the most votes and how far it is ahead of the next one; null for a tie. */
function winner(): { best: Fruit; lead: number } | null {
  const sorted = [...FRUITS].sort((a, b) => state[b.id] - state[a.id])
  const lead = state[sorted[0].id] - state[sorted[1].id]
  return lead > 0 ? { best: sorted[0].id, lead } : null
}

function fruit(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, part = 1): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - r, y - r * 1.5, 2 * r * part, r * 3)
  ctx.clip()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#4ade80'
  ctx.lineWidth = Math.max(1.5, r * 0.18)
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.quadraticCurveTo(x, y - r * 1.3, x + r * 0.45, y - r * 1.35)
  ctx.stroke()
  ctx.restore()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 54 : 24
  const size = narrow ? 12 : 15
  if (state.chart === 'pie') {
    const r = Math.min(w * 0.3, (h - top - 30) / 2)
    const [cx, cy] = [narrow ? w * 0.34 : w * 0.36, top + (h - top - 14) / 2]
    let from = -Math.PI / 2
    const all = total()
    FRUITS.forEach(({ id, color }, i) => {
      const part = all ? state[id] / all : 0
      ctx.fillStyle = color
      ctx.strokeStyle = 'rgba(7, 17, 31, 0.9)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, from, from + part * Math.PI * 2)
      ctx.closePath()
      if (part) {
        ctx.fill()
        ctx.stroke()
      }
      from += part * Math.PI * 2
      const y = cy - 2.2 * size * 1.9 + i * size * 1.9
      ctx.fillStyle = color
      ctx.fillRect(cx + r + 20, y - size * 0.8, size, size)
      write(ctx, `${name(id)}: ${Math.round(part * 100)}%`, cx + r + 26 + size, y, PALE, { size, width: w })
    })
    if (!all) write(ctx, L('no votes yet', 'अभी कोई वोट नहीं'), cx, cy, MUTED, { size, align: 'center' })
  } else {
    const left = narrow ? 30 : 46
    const each = (w - left - 10) / FRUITS.length
    const bottom = h - 34
    const unit = (bottom - top) / MOST
    Object.assign(view, { left, each, bottom, unit })
    const pictures = state.chart === 'picture'
    ctx.lineWidth = 1
    for (let n = 0; n <= MOST; n += 2) {
      ctx.strokeStyle = n ? 'rgba(160, 190, 230, 0.18)' : 'rgba(160, 190, 230, 0.7)'
      ctx.beginPath()
      ctx.moveTo(left, bottom - n * unit)
      ctx.lineTo(w - 8, bottom - n * unit)
      ctx.stroke()
      if (!pictures) write(ctx, String(n), left - 7, bottom - n * unit + 4, MUTED, { size: 12, align: 'right', weight: 500 })
    }
    FRUITS.forEach(({ id, color }, i) => {
      const x = left + (i + 0.5) * each
      const value = state[id]
      if (pictures) {
        // One picture stands for two votes, so an odd number ends with half a picture.
        const r = Math.min(unit * 0.72, each * 0.32)
        for (let k = 0; k < Math.ceil(value / 2); k++) fruit(ctx, x, bottom - (k + 0.5) * 2 * unit, r, color, value - 2 * k === 1 ? 0.5 : 1)
      } else {
        ctx.fillStyle = color
        ctx.fillRect(x - each * 0.32, bottom - value * unit, each * 0.64, value * unit)
        handle(ctx, x, bottom - value * unit, color)
        write(ctx, String(value), x, bottom - value * unit - 18, PALE, { size: size + 2, align: 'center', weight: 700 })
      }
      write(ctx, name(id), x, bottom + 20, PALE, { size, align: 'center', width: w })
    })
    if (pictures) {
      fruit(ctx, w - 88, top - 2, 9, '#f7b267')
      write(ctx, L('= 2 votes', '= 2 वोट'), w - 74, top + 3, PALE, { size: 13, width: w })
    }
  }
  if (challenge && target) targetBadge(ctx, L(`${target.total} votes, ${name(target.best)} wins by ${target.lead}`, `${target.total} वोट, ${name(target.best)} ${target.lead} से आगे`), w)
}

const KEYS = ['chart', 'mango', 'apple', 'banana', 'grapes', 'guava'] as const
const shell = new SimShell({
  title: t('title.data-charts'),
  subtitle: t('sub.data-charts'),
  selects: [
    {
      id: 'chart',
      label: L('Chart', 'आलेख'),
      options: [
        { value: 'bar', label: L('Bar chart', 'दंड आलेख') },
        { value: 'picture', label: L('Picture chart', 'चित्रालेख') },
        { value: 'pie', label: L('Pie chart', 'वृत्त आलेख') },
      ],
      value: START.chart,
    },
  ],
  sliders: FRUITS.map(({ id, en, hi }) => ({ id, label: L(`Votes for ${en.toLowerCase()}`, `${hi} के वोट`), min: 0, max: MOST, step: 1, value: START[id] })),
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.data-charts',
  dragHint: L('Drag the top of a bar', 'दंड का सिरा खींचें'),
  onInput: (id, value) => {
    if (id === 'chart') state.chart = String(value)
    else state[id as Fruit] = Number(value)
    update()
  },
  grab: (x, y) => (state.chart === 'bar' ? (FRUITS.find(({ id }, i) => near(x, y, view.left + (i + 0.5) * view.each, view.bottom - state[id] * view.unit, 28))?.id ?? null) : null),
  drag: (id, _x, y) => shell.input(id, (view.bottom - y) / view.unit),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const pick = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1))
        const before = target?.best
        const others = FRUITS.map((fruit) => fruit.id).filter((fruit) => fruit !== before && fruit !== winner()?.best)
        target = { total: pick(20, 34), best: others[pick(0, others.length - 1)], lead: pick(2, 4) }
      }
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const best = winner()
  const words = best ? L(`${name(best.best)} leads by ${best.lead}`, `${name(best.best)} ${best.lead} से आगे`) : L('a tie at the top', 'शीर्ष पर बराबरी')
  shell.setEquation(`\\begin{gathered} ${votes().join(' + ')} = ${total()} \\\\ \\text{${words}} \\end{gathered}`)
  let points = 0
  if (target) {
    points = Math.max(0, 40 - 4 * Math.abs(total() - target.total))
    if (best?.best === target.best) points += 25 + Math.max(0, 25 - 8 * Math.abs(best.lead - target.lead))
    if (total() === target.total && best?.best === target.best && best.lead === target.lead) points = 100
  }
  shell.showScore(challenge && target !== null, Math.min(points, 100))
  shell.requestDraw()
}

update()
