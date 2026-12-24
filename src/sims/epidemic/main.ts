import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near, scatter, write } from '../../lib/draw'
import { course, threshold } from '../../lib/epidemic'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

/** Rounded values from medical textbooks: people infected by one, and days of being infectious. */
const DISEASES = {
  flu: { en: 'Seasonal flu', hi: 'मौसमी फ़्लू', spread: 1.5, days: 4 },
  covid: { en: 'Covid-19, first form', hi: 'कोविड-19, पहला रूप', spread: 3, days: 8 },
  polio: { en: 'Polio', hi: 'पोलियो', spread: 6, days: 14 },
  measles: { en: 'Measles', hi: 'ख़सरा', spread: 15, days: 8 },
}
type Disease = keyof typeof DISEASES
const START = { disease: 'covid' as Disease, spread: 3, days: 8, vaccinated: 0, day: 45 }
const LONGEST = 180
const PEOPLE = 200
const state = { ...START }
let challenge = false
let playing = false
let due = 0
let lastTime = 0
let chart: Chart | null = null
let curve = solve()

function solve() {
  return course(state.spread, state.days, state.vaccinated / 100, LONGEST)
}
const now = () => curve[state.day]
/** Everybody who caught it until the end. */
const caught = () => curve[LONGEST].over + curve[LONGEST].ill
const peak = () => curve.reduce((best, { ill }, day) => (ill > curve[best].ill ? day : best), 0)
const PALE = 'rgba(232, 238, 247, 0.95)'
const COLORS = { open: '#4cc9f0', ill: '#f87171', over: '#a78bfa', safe: '#4ade80' }

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 52 : 12
  const box = narrow ? { x: 8, y: top, w: w - 16, h: h * 0.38 } : { x: 14, y: top, w: w * 0.4, h: h - top - 56 }
  const cols = narrow ? 25 : 10
  const rows = PEOPLE / cols
  const { ill, over } = now()
  const counts = { safe: Math.round((state.vaccinated / 100) * PEOPLE), ill: Math.round(ill * PEOPLE), over: Math.round(over * PEOPLE) }
  // One ill person is always shown while there is still any.
  if (ill > 0.0004 && !counts.ill) counts.ill = 1
  // Everybody has a fixed place in a random order, so that a person who recovers stays where they are.
  const size = Math.min(box.w / cols, box.h / rows)
  const order = Array.from({ length: PEOPLE }, (_, i) => i).sort((a, b) => scatter(a, 3) - scatter(b, 3))
  order.forEach((place, i) => {
    const kind = i < counts.safe ? 'safe' : i < counts.safe + counts.over ? 'over' : i < counts.safe + counts.over + counts.ill ? 'ill' : 'open'
    const x = box.x + ((place % cols) + 0.5) * (box.w / cols)
    const y = box.y + (Math.floor(place / cols) + 0.5) * (box.h / rows)
    const r = size * 0.36
    ctx.fillStyle = COLORS[kind]
    ctx.beginPath()
    ctx.arc(x, y - r * 0.55, r * 0.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(x, y + r * 0.75, r * 0.85, r * 0.75, 0, Math.PI, 0)
    ctx.fill()
  })
  const names = { open: L('can catch it', 'हो सकता है'), ill: L('ill', 'बीमार'), over: L('recovered', 'ठीक हुए'), safe: L('vaccinated', 'टीका लगा') }
  let x = narrow ? 10 : 14
  const foot = narrow ? box.y + box.h + 18 : h - 18
  for (const key of ['open', 'ill', 'over', 'safe'] as const) {
    ctx.fillStyle = COLORS[key]
    ctx.beginPath()
    ctx.arc(x + 5, foot - 4, 5, 0, Math.PI * 2)
    ctx.fill()
    write(ctx, names[key], x + 14, foot, PALE, { size: narrow ? 11 : 12 })
    x += ctx.measureText(names[key]).width + (narrow ? 24 : 28)
  }

  const gx = narrow ? 38 : w * 0.4 + 62
  const gy = narrow ? box.y + box.h + 46 : top + 22
  chart = new Chart(ctx, { x: gx, y: gy, w: w - gx - 14, h: h - gy - (narrow ? 34 : 76) }, { x: [0, LONGEST], y: [0, 100], xTicks: [0, 60, 120, 180], yTicks: [0, 25, 50, 75, 100], xLabel: L('days', 'दिन'), yLabel: '%' })
  chart.frame()
  for (const key of ['open', 'over', 'ill'] as const) chart.curve(curve.map((value, day) => [day, value[key] * 100]), COLORS[key], key === 'ill' ? 3.6 : 2.4)
  chart.curve([[state.day, 0], [state.day, 100]], 'rgba(232, 238, 247, 0.4)', 1.4, [4, 4])
  handle(ctx, chart.toX(state.day), chart.toY(ill * 100), COLORS.ill)
  chart.dot(state.day, ill * 100, COLORS.ill, 5)
  if (!narrow) {
    const words = caught() < 0.02 ? L('The disease dies out by itself', 'रोग अपने आप समाप्त हो जाता है') : L(`${(caught() * 100).toFixed(0)}% catch it, most are ill on day ${peak()}`, `${(caught() * 100).toFixed(0)}% को होता है, सबसे अधिक बीमार दिन ${peak()} पर`)
    write(ctx, words, gx + (w - gx) / 2 - 8, h - 14, caught() < 0.02 ? COLORS.safe : COLORS.ill, { size: 15, align: 'center', weight: 700, width: w })
  }
  if (challenge) targetBadge(ctx, L('Stop it with as few vaccinations as possible', 'कम से कम टीकों से इसे रोकें'), w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    due += dt * 14
    if (due >= 1) {
      state.day = Math.min(LONGEST, state.day + Math.floor(due))
      due %= 1
      if (state.day === LONGEST) setPlaying(false)
      shell.setValue('day', state.day)
      update()
    }
  }
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const KEYS = ['disease', 'spread', 'days', 'vaccinated', 'day'] as const
const shell = new SimShell({
  title: t('title.epidemic'),
  subtitle: t('sub.epidemic'),
  selects: [{ id: 'disease', label: L('Disease', 'रोग'), options: Object.entries(DISEASES).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })), value: START.disease }],
  sliders: [
    { id: 'vaccinated', label: L('Vaccinated before it starts', 'शुरू होने से पहले टीका'), min: 0, max: 95, step: 1, value: START.vaccinated, format: (v) => `${v} %` },
    { id: 'day', label: L('Day', 'दिन'), min: 0, max: LONGEST, step: 1, value: START.day },
    { id: 'spread', label: L('People infected by one ill person', 'एक बीमार से संक्रमित लोग'), min: 1, max: 16, step: 0.5, value: START.spread },
    { id: 'days', label: L('Days of being infectious', 'संक्रामक रहने के दिन'), min: 3, max: 14, step: 1, value: START.days },
  ],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.epidemic',
  dragHint: L('Drag the red point through the days', 'लाल बिंदु को दिनों के साथ खींचें'),
  onInput: (id, value) => {
    if (id === 'day') setPlaying(false)
    if (id === 'disease') {
      state.disease = value as Disease
      const { spread, days } = DISEASES[state.disease]
      Object.assign(state, { spread, days })
      shell.setValue('spread', spread)
      shell.setValue('days', days)
    } else state[id as 'spread' | 'days' | 'vaccinated' | 'day'] = Number(value)
    update()
  },
  grab: (x, y) => (chart && near(x, y, chart.toX(state.day), chart.toY(now().ill * 100), 28) ? 'point' : null),
  drag: (_, x) => shell.input('day', chart!.fromX(x)),
  onButton: (id) => {
    if (id === 'run') {
      if (!playing && state.day >= LONGEST) state.day = 0
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      setPlaying(false)
      set(START)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge) {
        const list = [2, 2.5, 3, 4, 5, 6, 8, 10, 12].filter((value) => value !== state.spread)
        set({ ...state, spread: list[Math.floor(Math.random() * list.length)], vaccinated: 0 })
      }
    }
    update()
  },
  draw,
})

function set(values: typeof START): void {
  Object.assign(state, values)
  for (const key of KEYS) shell.setValue(key, values[key])
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  curve = solve()
  const { spread, vaccinated } = state
  const safe = threshold(spread)
  const left = spread * (1 - vaccinated / 100)
  shell.setEquation(
    `\\begin{gathered} \\text{${L('one ill person infects', 'एक बीमार से')}}\\ ${spread} \\times ${(1 - vaccinated / 100).toFixed(2)} = ${left.toFixed(2)} \\\\ \\text{${L('it stops if', 'रुकता है यदि')}}\\ v > 1 - \\dfrac{1}{${spread}} = ${(safe * 100).toFixed(0)}\\% \\end{gathered}`,
  )
  const need = Math.ceil(safe * 100 - 1e-9)
  const off = vaccinated - need
  shell.showScore(challenge, off >= 0 && off <= 1 ? 100 : Math.max(0, Math.round(88 - Math.abs(off) * 1.4)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
