import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near, scatter, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { fit, squares, type Fit, type Pair } from '../../lib/regression'
import { SimShell } from '../../lib/shell'

const DATA = {
  study: { en: 'Hours of study and marks', hi: 'पढ़ाई के घंटे और अंक', x: ['hours of study', 'पढ़ाई के घंटे'], y: ['marks', 'अंक'], slope: 6, start: 28 },
  phone: { en: 'Hours on the phone and marks', hi: 'फ़ोन पर घंटे और अंक', x: ['hours on the phone', 'फ़ोन पर घंटे'], y: ['marks', 'अंक'], slope: -5, start: 82 },
  shoes: { en: 'Letters in the name and marks', hi: 'नाम के अक्षर और अंक', x: ['letters in the name', 'नाम के अक्षर'], y: ['marks', 'अंक'], slope: 0, start: 55 },
} as const
type DataId = keyof typeof DATA
const COUNT = 14
const START = { data: 'study' as DataId, outlier: 'no', best: 'show', spread: 8, slope: 3, start: 40, class: 1 }
const state = { ...START }
let challenge = false
let points: Pair[] = []
let line: Fit = { slope: 0, start: 0, r: 0 }
let chart: Chart | null = null

const PALE = 'rgba(232, 238, 247, 0.95)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'

function build(): void {
  const { slope, start } = DATA[state.data]
  points = Array.from({ length: COUNT }, (_, i): Pair => {
    const x = 0.6 + ((i + 0.15 + 0.7 * scatter(i, state.class)) / COUNT) * 8.8
    // Two numbers together give small deviations more often than large ones.
    const off = scatter(i, state.class + 40) + scatter(i, state.class + 80) - 1
    return [Math.round(x * 10) / 10, Math.max(2, Math.min(98, Math.round(start + slope * x + off * state.spread * 2.2)))]
  })
  if (state.outlier === 'yes') points[COUNT - 2] = [8.8, state.data === 'phone' ? 95 : 8]
  line = fit(points)
}

const mine = () => squares(points, state.slope, state.start)
const least = () => squares(points, line.slope, line.start)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 54 : 30
  const { x: across, y: up } = DATA[state.data]
  chart = new Chart(ctx, { x: 44, y: top, w: w - 60, h: h - top - 46 }, { x: [0, 10], y: [0, 100], xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 25, 50, 75, 100], xLabel: L(across[0], across[1]), yLabel: L(up[0], up[1]) })
  chart.frame()
  // The distance of every point from your line.
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.5)'
  ctx.lineWidth = 1.6
  for (const [x, y] of points) {
    ctx.beginPath()
    ctx.moveTo(chart.toX(x), chart.toY(y))
    ctx.lineTo(chart.toX(x), chart.toY(state.start + state.slope * x))
    ctx.stroke()
  }
  const show = state.best === 'show' && !challenge
  if (show) chart.plot((x) => line.start + line.slope * x, GREEN, 3, [9, 6])
  chart.plot((x) => state.start + state.slope * x, ORANGE, 3.4)
  points.forEach(([x, y], i) => chart!.dot(x, y, state.outlier === 'yes' && i === COUNT - 2 ? '#f87171' : BLUE, narrow ? 5 : 7))
  handle(ctx, chart.toX(0), chart.toY(state.start), ORANGE)
  handle(ctx, chart.toX(8), chart.toY(state.start + state.slope * 8), ORANGE)
  const size = narrow ? 11 : 14
  write(ctx, L('your line', 'आपकी रेखा'), 130, top - 10, ORANGE, { size })
  if (show) write(ctx, L('best line', 'सर्वोत्तम रेखा'), 130 + (narrow ? 72 : 100), top - 10, GREEN, { size })
  const strong = Math.abs(line.r) > 0.8 ? L('strong', 'प्रबल') : Math.abs(line.r) > 0.4 ? L('medium', 'मध्यम') : L('weak', 'दुर्बल')
  const words = Math.abs(line.r) < 0.25 ? L('no clear correlation', 'कोई स्पष्ट सहसंबंध नहीं') : `${strong} ${line.r > 0 ? L('positive correlation', 'धनात्मक सहसंबंध') : L('negative correlation', 'ऋणात्मक सहसंबंध')}`
  write(ctx, words, w - 14, top + 16, PALE, { size: size + 1, align: 'right', weight: 700 })
  if (challenge) targetBadge(ctx, L('Lay your line as well as you can', 'अपनी रेखा जितनी हो सके ठीक रखें'), w)
}

const KEYS = ['data', 'outlier', 'best', 'slope', 'start', 'spread', 'class'] as const
const WORDS = ['data', 'outlier', 'best']
const shell = new SimShell({
  title: t('title.correlation'),
  subtitle: t('sub.correlation'),
  selects: [
    { id: 'data', label: L('Data of a class', 'कक्षा के आँकड़े'), options: Object.entries(DATA).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })), value: START.data },
    { id: 'outlier', label: L('One student who does not fit', 'एक विद्यार्थी जो मेल नहीं खाता'), options: [{ value: 'no', label: L('No', 'नहीं') }, { value: 'yes', label: L('Yes', 'हाँ') }], value: START.outlier },
    { id: 'best', label: L('Best line', 'सर्वोत्तम रेखा'), options: [{ value: 'show', label: L('Show', 'दिखाएँ') }, { value: 'hide', label: L('Hide', 'छिपाएँ') }], value: START.best },
  ],
  sliders: [
    { id: 'slope', label: L('Slope of your line', 'आपकी रेखा की ढाल'), min: -10, max: 10, step: 0.1, value: START.slope, format: (v) => v.toFixed(1) },
    { id: 'start', label: L('Height of your line at 0', '0 पर आपकी रेखा की ऊँचाई'), min: 0, max: 100, step: 1, value: START.start },
    { id: 'spread', label: L('How much the points are spread', 'बिंदु कितने बिखरे हैं'), min: 0, max: 25, step: 1, value: START.spread },
    { id: 'class', label: L('Another class', 'दूसरी कक्षा'), min: 1, max: 30, step: 1, value: START.class },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.correlation',
  dragHint: L('Drag the two ends of the orange line', 'नारंगी रेखा के दोनों सिरे खींचें'),
  onInput: (id, value) => {
    Object.assign(state, { [id]: WORDS.includes(id) ? String(value) : Number(value) })
    if (id !== 'slope' && id !== 'start' && id !== 'best') build()
    update()
  },
  grab: (x, y) => {
    if (!chart) return null
    if (near(x, y, chart.toX(8), chart.toY(state.start + state.slope * 8), 28)) return 'slope'
    return near(x, y, chart.toX(0), chart.toY(state.start), 28) ? 'start' : null
  },
  drag: (id, _x, y) => {
    const value = chart!.fromY(y)
    if (id === 'start') {
      // The far end stays where it is.
      const end = state.start + state.slope * 8
      shell.input('start', value)
      shell.input('slope', (end - state.start) / 8)
    } else shell.input('slope', (value - state.start) / 8)
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      set(START)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge) {
        let next = state.class
        while (next === state.class) next = 1 + Math.floor(Math.random() * 30)
        set({ ...state, class: next, data: Math.random() < 0.5 ? 'study' : 'phone', outlier: 'no', spread: 8 + Math.floor(Math.random() * 8), slope: 0, start: 50 })
      }
    }
    update()
  },
  draw,
})

function set(values: typeof START): void {
  Object.assign(state, values)
  for (const key of KEYS) shell.setValue(key, values[key])
  build()
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const sign = (value: number) => `${value < 0 ? '-' : '+'} ${Math.abs(value).toFixed(1)}`
  const own = `\\text{${L('you', 'आप')}}: y = ${state.start} ${sign(state.slope)}x,\\ \\Sigma d^2 = ${mine().toFixed(0)}`
  shell.setEquation(
    challenge || state.best === 'hide'
      ? `\\begin{gathered} ${own} \\end{gathered}`
      : `\\begin{gathered} ${own} \\\\ \\text{${L('best', 'सर्वोत्तम')}}: y = ${line.start.toFixed(1)} ${sign(line.slope)}x,\\ \\Sigma d^2 = ${least().toFixed(0)} \\\\ r = ${line.r.toFixed(2)} \\end{gathered}`,
  )
  // Compared with a level line through the mean, which uses no knowledge about x.
  const level = least() / Math.max(1e-9, 1 - line.r ** 2)
  const part = (mine() - least()) / Math.max(1, level - least())
  shell.showScore(challenge, part < 0.015 ? 100 : Math.max(0, Math.round(88 - part * 60)))
  shell.requestDraw()
}

build()
update()
