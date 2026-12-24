import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

/** Supply in V, and the collector voltage of a transistor that is fully switched on. */
const SUPPLY = 12
const FULL_ON = 0.2
const START = { bias: 30, signal: 10, beta: 100, rc: 2 }
const state = { ...START }
let challenge = false
let target: number | null = null
let time = 0
let lastTime = 0
let chart: Chart | null = null

/** Collector current in mA for a base current in µA. The load resistor sets the limit. */
const collector = (base: number) => Math.max(0, Math.min((base * state.beta) / 1000, (SUPPLY - FULL_ON) / state.rc))
const voltage = (base: number) => SUPPLY - collector(base) * state.rc
const base = (phase: number) => state.bias + state.signal * Math.sin(phase * Math.PI * 2)
const bottomCut = () => ((state.bias + state.signal) * state.beta * state.rc) / 1000 > SUPPLY - FULL_ON + 1e-9
const topCut = () => state.bias < state.signal
const swing = () => voltage(base(0.75)) - voltage(base(0.25))

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 60 : 30
  const highest = Math.max(4, Math.ceil(SUPPLY / state.rc / 2) * 2)
  const cw = narrow ? w - 54 : w * 0.5
  const ch = narrow ? h * 0.44 : h - top - 46
  chart = new Chart(ctx, { x: 40, y: top, w: cw, h: ch }, { x: [0, 13], y: [0, highest * 1.08], xTicks: [0, 3, 6, 9, 12], yTicks: [0, highest / 2, highest], xLabel: 'VCE (V)', yLabel: 'I (mA)' })
  chart.frame()

  // One curve for each base current, and the straight load line set by the supply and Rc.
  const step = [5, 10, 20, 50].find((s) => (highest * 1000) / state.beta / s <= 7) ?? 100
  for (let ib = step; (ib * state.beta) / 1000 <= highest * 1.05; ib += step) {
    const flat = (ib * state.beta) / 1000
    chart.plot((v) => flat * Math.min(1, v / FULL_ON), 'rgba(160, 190, 230, 0.4)', 1.4)
    ctx.fillStyle = 'rgba(160, 190, 230, 0.85)'
    ctx.font = '10px system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(`${ib} µA`, chart.toX(13), chart.toY(flat) - 3)
    ctx.textAlign = 'left'
  }
  chart.curve([[0, SUPPLY / state.rc], [SUPPLY, 0]], '#f7b267', 2.5)
  chart.curve([[voltage(base(0.25)), collector(base(0.25))], [voltage(base(0.75)), collector(base(0.75))]], 'rgba(76, 201, 240, 0.95)', 7)
  const now = base(time)
  chart.dot(voltage(now), collector(now), '#a78bfa', 6)
  handle(ctx, chart.toX(voltage(state.bias)), chart.toY(collector(state.bias)), '#4ade80')
  chart.dot(voltage(state.bias), collector(state.bias), '#4ade80', 5)
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = '#f7b267'
  ctx.fillText(L('load line', 'भार रेखा'), chart.toX(0.6), top - 8)

  // Signal in and out over two periods.
  const x = narrow ? 40 : cw + 92
  const y = narrow ? top + ch + 46 : top
  const plot = new Chart(ctx, { x, y, w: w - x - 14, h: h - y - (narrow ? 24 : 46) }, { x: [0, 2], y: [0, 12.6], yTicks: narrow ? [0, 6, 12] : [0, 3, 6, 9, 12], xTicks: [0, 1, 2], xLabel: narrow ? undefined : L('periods', 'आवर्त'), yLabel: 'V' })
  plot.frame()
  plot.plot(() => voltage(state.bias), 'rgba(74, 222, 128, 0.8)', 1.4, [4, 4])
  plot.plot((phase) => voltage(base(phase)), '#4cc9f0', 3.5)
  plot.dot(time, voltage(now), '#a78bfa', 6)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText(L('output VCE', 'आउटपुट VCE'), x + 18, y - 8)
  const fault = topCut() ? L('top cut off', 'ऊपर से कटा') : bottomCut() ? L('bottom cut off', 'नीचे से कटा') : ''
  if (fault) {
    ctx.fillStyle = '#f87171'
    ctx.fillText(topCut() && bottomCut() ? L('cut off at both ends', 'दोनों ओर से कटा') : fault, x + 30 + ctx.measureText(L('output VCE', 'आउटपुट VCE')).width, y - 8)
  }
  if (challenge && target !== null) targetBadge(ctx, `VCE = ${target.toFixed(1)} V, ${L('nothing cut off', 'कुछ भी कटा न हो')}`, w)
}

function tick(stamp: number): void {
  time = (time + Math.min(0.05, (stamp - (lastTime || stamp)) / 1000) / 2) % 2
  lastTime = stamp
  shell.requestDraw()
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.transistor-amplifier'),
  subtitle: t('sub.transistor-amplifier'),
  sliders: [
    { id: 'bias', label: L('Base current at rest', 'विराम में बेस धारा'), min: 0, max: 100, step: 1, value: START.bias, format: (v) => `${Math.round(v)} µA` },
    { id: 'signal', label: L('Signal on the base', 'बेस पर संकेत'), min: 0, max: 40, step: 1, value: START.signal, format: (v) => `${Math.round(v)} µA` },
    { id: 'beta', label: L('Current gain β', 'धारा लब्धि β'), min: 50, max: 300, step: 10, value: START.beta },
    { id: 'rc', label: L('Collector resistor Rc', 'संग्राहक प्रतिरोधक Rc'), min: 0.5, max: 5, step: 0.1, value: START.rc, format: (v) => `${v.toFixed(1)} kΩ` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.transistor-amplifier',
  dragHint: L('Drag the green point along the load line', 'हरे बिंदु को भार रेखा पर खींचें'),
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (x, y) => (chart && near(x, y, chart.toX(voltage(state.bias)), chart.toY(collector(state.bias)), 26) ? 'point' : null),
  drag: (_, x) => shell.input('bias', ((SUPPLY - chart!.fromX(x)) / state.rc / state.beta) * 1000),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['bias', 'signal', 'beta', 'rc'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 4 + Math.floor(Math.random() * 9) / 2
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const rest = voltage(state.bias)
  const cut = topCut() || bottomCut()
  shell.setEquation(
    `\\begin{gathered} I_C = \\beta I_B = ${collector(state.bias).toFixed(2)}\\ \\text{mA} \\\\ V_{CE} = 12 - I_C R_C = ${rest.toFixed(1)}\\ \\text{V} \\\\ \\text{${cut ? L('distorted: part is cut off', 'विकृत: कुछ भाग कटा है') : L('clean', 'साफ़') + `, ${swing().toFixed(1)} V ` + L('from peak to peak', 'शिखर से शिखर')}} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(rest - target)
  shell.showScore(challenge && target !== null, off <= 0.15 && !cut && state.signal > 0 ? 100 : Math.max(0, Math.round((cut || !state.signal ? 60 : 88) - off * 10)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
