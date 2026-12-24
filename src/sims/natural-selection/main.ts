import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near, scatter, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { shares, TURN, type Surroundings } from '../../lib/selection'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'

const LONGEST = 60
const COUNT = 60
/** The challenge needs evolution, not just a lucky start. */
const LEAST = 20
const START = { where: 'dark' as Surroundings, start: 5, eaten: 20, generation: 0 }
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = false
let clock = 0
let lastTime = 0
let chart: Chart | null = null
let curve = solve()

function solve(): number[] {
  return shares(state.start / 100, state.eaten / 100, state.where, LONGEST)
}
const share = () => curve[state.generation]
const darkBark = () => state.where === 'dark' || (state.where === 'change' && state.generation <= TURN)

function moth(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, turn: number, dark: boolean): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.fillStyle = raw(dark ? '#2b2a30' : '#e6e1d2')
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, -size * 0.35)
    ctx.lineTo(side * size, -size * 0.1)
    ctx.lineTo(side * size * 0.75, size * 0.55)
    ctx.lineTo(0, size * 0.35)
    ctx.fill()
  }
  ctx.fillStyle = raw(dark ? '#17161b' : '#b7b09a')
  ctx.beginPath()
  ctx.ellipse(0, 0, size * 0.16, size * 0.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 52 : 10
  const bark = narrow ? { x: 8, y: top, w: w - 16, h: h * 0.44 } : { x: 12, y: top, w: w * 0.5, h: h - top - 40 }
  const isDark = darkBark()
  // Tree bark, in the same colours in both themes: what matters is how well a moth hides on it.
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(bark.x, bark.y, bark.w, bark.h, 10)
  ctx.clip()
  ctx.fillStyle = raw(isDark ? '#3a383e' : '#d6cfbb')
  ctx.fillRect(bark.x, bark.y, bark.w, bark.h)
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = raw(isDark ? `rgba(${20 + (i % 3) * 25}, ${20 + (i % 3) * 24}, ${26 + (i % 3) * 24}, 0.55)` : `rgba(${150 + (i % 3) * 32}, ${142 + (i % 3) * 32}, ${120 + (i % 3) * 34}, 0.6)`)
    ctx.lineWidth = 2 + scatter(i, 3) * 4
    const x = bark.x + scatter(i) * bark.w
    const y = bark.y + scatter(i, 2) * bark.h
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + scatter(i, 4) * 10 - 5, y + 18 + scatter(i, 5) * 60)
    ctx.stroke()
  }
  const dark = Math.round(COUNT * share())
  const cols = narrow ? 12 : 8
  const rows = Math.ceil(COUNT / cols)
  const size = Math.min(bark.w / cols, bark.h / rows) * 0.36
  // Each place on the bark turns dark in its own order, so that the moths do not all change in one corner.
  const order = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => scatter(a, 7) - scatter(b, 7))
  const rank = new Map(order.map((place, i) => [place, i]))
  for (let i = 0; i < COUNT; i++) {
    const x = bark.x + ((i % cols) + 0.5 + (scatter(i, 8) - 0.5) * 0.45) * (bark.w / cols)
    const y = bark.y + (Math.floor(i / cols) + 0.5 + (scatter(i, 9) - 0.5) * 0.45) * (bark.h / rows)
    moth(ctx, x, y, size, scatter(i, 10) * 2 - 1, rank.get(i)! < dark)
  }
  ctx.restore()
  // The bird hunts by eye.
  const bx = bark.x + bark.w * (0.5 + 0.42 * Math.sin(clock * 0.7))
  const by = bark.y + bark.h * (0.5 + 0.38 * Math.sin(clock * 1.1 + 1))
  const flap = Math.sin(clock * 11) * 7
  ctx.strokeStyle = raw('#f7b267')
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(bx - 17, by - 6 + flap)
  ctx.quadraticCurveTo(bx - 7, by - 9, bx, by)
  ctx.quadraticCurveTo(bx + 7, by - 9, bx + 17, by - 6 + flap)
  ctx.stroke()

  const x = narrow ? 42 : w * 0.5 + 66
  const y = narrow ? top + h * 0.44 + 28 : top + 22
  chart = new Chart(ctx, { x, y, w: w - x - 14, h: h - y - 40 }, { x: [0, LONGEST], y: [0, 100], xTicks: [0, 20, 40, 60], yTicks: [0, 25, 50, 75, 100], xLabel: L('generations', 'पीढ़ियाँ') })
  chart.frame()
  write(ctx, L('dark moths (%)', 'गहरे पतंगे (%)'), x + 4, y - 7, '#4cc9f0', { size: 12 })
  if (state.where === 'change') chart.curve([[TURN, 0], [TURN, 100]], 'rgba(247, 178, 103, 0.9)', 1.6, [5, 5])
  chart.curve(curve.map((p, i) => [i, p * 100]), '#4cc9f0', 3)
  handle(ctx, chart.toX(state.generation), chart.toY(share() * 100), '#4ade80')
  chart.dot(state.generation, share() * 100, '#4ade80', 5)
  if (!narrow) write(ctx, isDark ? L('dark bark: light moths are easy to see', 'गहरी छाल: हल्के पतंगे आसानी से दिखते हैं') : L('light bark: dark moths are easy to see', 'हल्की छाल: गहरे पतंगे आसानी से दिखते हैं'), bark.x + bark.w / 2, h - 14, 'rgba(232, 238, 247, 0.95)', { size: 14, align: 'center', width: w })
  if (challenge && target !== null) targetBadge(ctx, L(`${target}% dark, after ${LEAST} generations or more`, `${target}% गहरे, ${LEAST} या अधिक पीढ़ियों बाद`), w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  clock += dt
  if (playing) {
    due += dt * 6
    if (due >= 1) {
      due = 0
      state.generation = Math.min(LONGEST, state.generation + 1)
      if (state.generation === LONGEST) setPlaying(false)
      shell.setValue('generation', state.generation)
      update()
    }
  }
  shell.requestDraw()
  requestAnimationFrame(tick)
}
let due = 0

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const shell = new SimShell({
  title: t('title.natural-selection'),
  subtitle: t('sub.natural-selection'),
  selects: [
    {
      id: 'where',
      label: L('Where the moths live', 'पतंगे कहाँ रहते हैं'),
      options: [
        { value: 'dark', label: L('Dark bark (soot)', 'गहरी छाल (कालिख)') },
        { value: 'light', label: L('Light bark (clean air)', 'हल्की छाल (साफ़ हवा)') },
        { value: 'change', label: L('Dark, then light after 30 generations', 'गहरी, फिर 30 पीढ़ियों बाद हल्की') },
      ],
      value: START.where,
    },
  ],
  sliders: [
    { id: 'generation', label: L('Generations', 'पीढ़ियाँ'), min: 0, max: LONGEST, step: 1, value: START.generation },
    { id: 'start', label: L('Dark moths at the start', 'आरंभ में गहरे पतंगे'), min: 1, max: 99, step: 1, value: START.start, format: (v) => `${v} %` },
    { id: 'eaten', label: L('Visible moths eaten each time', 'हर बार खाए गए दिखने वाले पतंगे'), min: 0, max: 50, step: 1, value: START.eaten, format: (v) => `${v} %` },
  ],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.natural-selection',
  dragHint: L('Drag the green point through the generations', 'हरे बिंदु को पीढ़ियों के साथ खींचें'),
  onInput: (id, value) => {
    if (id === 'generation') setPlaying(false)
    if (id === 'where') state.where = value as Surroundings
    else state[id as 'start' | 'eaten' | 'generation'] = Math.round(Number(value))
    update()
  },
  grab: (x, y) => (chart && near(x, y, chart.toX(state.generation), chart.toY(share() * 100), 28) ? 'point' : null),
  drag: (_, x) => shell.input('generation', chart!.fromX(x)),
  onButton: (id) => {
    if (id === 'run') {
      if (!playing && state.generation >= LONGEST) state.generation = 0
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      setPlaying(false)
      Object.assign(state, START)
      for (const key of ['where', 'generation', 'start', 'eaten'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 10 + 5 * Math.floor(Math.random() * 17)
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  curve = solve()
  const now = share() * 100
  const half = curve.findIndex((p) => (curve[0] < 0.5 ? p >= 0.5 : p <= 0.5))
  shell.setEquation(
    `\\begin{gathered} \\text{${L('dark moths', 'गहरे पतंगे')}} = ${now.toFixed(1)}\\% \\\\ \\text{${half > 0 ? L(`half after ${half} generations`, `${half} पीढ़ियों बाद आधे`) : L('the half is never crossed', 'आधा कभी पार नहीं होता')}} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(now - target)
  const late = state.generation >= LEAST
  shell.showScore(challenge && target !== null, off <= 1.5 && late ? 100 : Math.max(0, Math.round((late ? 88 : 50) - off)), !playing)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
