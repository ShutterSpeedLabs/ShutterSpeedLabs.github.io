import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart, ticks } from '../../lib/chart'
import { solveCycle, type Cycle, type GasState } from '../../lib/heat'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { cycle: 'otto' as Cycle, hot: 1800, cold: 300, ratio: 9 }
const state = { ...START }
let result = solve()
let challenge = false
let target: number | null = null
let playing = true
/** 0 to 4: which part of the cycle, and how far through it. */
let time = 0
let lastTime = 0

function solve() {
  return solveCycle(state.cycle, state.hot, state.cold, state.ratio)
}
const COLORS = ['#4cc9f0', '#f7b267', '#f87171', '#a78bfa']
const partName = (part: number) =>
  state.cycle === 'carnot'
    ? [L('squeeze, heat leaves', 'संपीडन, ऊष्मा बाहर'), L('squeeze, no heat', 'संपीडन, ऊष्मा नहीं'), L('expand, heat enters', 'प्रसार, ऊष्मा भीतर'), L('expand, no heat', 'प्रसार, ऊष्मा नहीं')][part]
    : [L('squeeze', 'संपीडन'), L('burn: heat enters', 'दहन: ऊष्मा भीतर'), L('power stroke', 'शक्ति स्ट्रोक'), L('exhaust: heat leaves', 'निकास: ऊष्मा बाहर')][part]

function here(): GasState {
  const part = Math.floor(time) % 4
  const points = result.parts[part]
  return points[Math.min(points.length - 1, Math.round((time % 1) * (points.length - 1)))]
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 56 : 30
  const now = here()
  const part = Math.floor(time) % 4
  const highest = Math.max(...result.corners.map(({ p }) => p))
  const cylinder = narrow ? 74 : 108

  // Cylinder: the piston stands where the volume of this moment puts it, the colour shows the temperature.
  const cx = narrow ? 8 : 18
  const tall = narrow ? h * 0.4 : h * 0.6
  const cy = top + (narrow ? 6 : 24)
  const wide = cylinder - 24
  const room = tall * 0.72
  const depth = 14 + now.V * room
  const heat = Math.max(0, Math.min(1, (now.T - 280) / (state.hot - 280)))
  ctx.fillStyle = `hsla(${200 + heat * 160}, 85%, 62%, ${0.35 + heat * 0.4})`
  ctx.fillRect(cx, cy, wide, depth)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.85)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(cx, cy + tall)
  ctx.lineTo(cx, cy)
  ctx.lineTo(cx + wide, cy)
  ctx.lineTo(cx + wide, cy + tall)
  ctx.stroke()
  ctx.fillStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.fillRect(cx + 3, cy + depth, wide - 6, 15)
  ctx.fillRect(cx + wide / 2 - 4, cy + depth + 15, 8, Math.max(8, tall - depth))
  ctx.font = '700 13px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.textAlign = 'center'
  ctx.fillText(`${Math.round(now.T)} K`, cx + wide / 2, cy + tall + 34)
  ctx.fillText(`${Math.round(now.p)} kPa`, cx + wide / 2, cy + tall + 51)
  ctx.textAlign = 'left'

  const x = cylinder + (narrow ? 48 : 62)
  const both = !narrow
  const pw = both ? (w - x - 14) * 0.56 : w - x - 10
  const ph = narrow ? h * 0.62 : h - top - 78
  const loop = result.parts.flat()
  const pv = new Chart(ctx, { x, y: top, w: pw, h: ph }, { x: [0, 1.08], y: [0, highest * 1.08], xTicks: [0, 0.5, 1], yTicks: ticks(0, highest * 1.05, 4), xLabel: L('volume (L)', 'आयतन (L)'), yLabel: 'p (kPa)' })
  pv.frame()
  // The area inside the loop is the work of one cycle.
  ctx.fillStyle = 'rgba(74, 222, 128, 0.16)'
  ctx.beginPath()
  for (const { V, p } of loop) ctx.lineTo(pv.toX(V), pv.toY(p))
  ctx.fill()
  result.parts.forEach((points, i) => pv.curve(points.map(({ V, p }) => [V, p]), COLORS[i], i === part ? 5 : 2.5))
  pv.dot(now.V, now.p, '#4ade80', 7)

  if (both) {
    const [low, high] = [Math.min(...loop.map(({ S }) => S)), Math.max(...loop.map(({ S }) => S))]
    const pad = (high - low) * 0.12
    const ts = new Chart(ctx, { x: x + pw + 58, y: top, w: w - x - pw - 58 - 14, h: ph }, { x: [low - pad, high + pad], y: [0, state.hot * 1.08], xTicks: [], yTicks: ticks(0, state.hot * 1.05, 4), xLabel: L('entropy', 'एन्ट्रॉपी'), yLabel: 'T (K)' })
    ts.frame()
    result.parts.forEach((points, i) => ts.curve(points.map(({ S, T }) => [S, T]), COLORS[i], i === part ? 5 : 2.5))
    ts.dot(now.S, now.T, '#4ade80', 7)
  }
  ctx.font = `700 ${narrow ? 13 : 17}px system-ui, sans-serif`
  ctx.fillStyle = COLORS[part]
  ctx.textAlign = 'center'
  ctx.fillText(`${part + 1}. ${partName(part)}`, narrow ? w / 2 : x + (w - x) / 2, h - 12)
  ctx.textAlign = 'left'
  if (challenge && target !== null) targetBadge(ctx, `${L('Efficiency', 'दक्षता')} ${target}%`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    time = (time + dt * 0.7) % 4
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.heat-engine'),
  subtitle: t('sub.heat-engine'),
  selects: [
    {
      id: 'cycle',
      label: L('Engine', 'इंजन'),
      options: [
        { value: 'otto', label: L('Petrol engine (Otto)', 'पेट्रोल इंजन (ऑटो)') },
        { value: 'diesel', label: L('Diesel engine', 'डीज़ल इंजन') },
        { value: 'carnot', label: L('Carnot: the best possible', 'कार्नो: सबसे अच्छा संभव') },
      ],
      value: START.cycle,
    },
  ],
  sliders: [
    { id: 'hot', label: L('Hottest temperature', 'सबसे अधिक तापमान'), min: 1200, max: 2500, step: 50, value: START.hot, format: (v) => `${v} K` },
    { id: 'cold', label: L('Coldest temperature', 'सबसे कम तापमान'), min: 280, max: 360, step: 5, value: START.cold, format: (v) => `${v} K` },
    { id: 'ratio', label: L('Compression ratio (not Carnot)', 'संपीडन अनुपात (कार्नो में नहीं)'), min: 5, max: 20, step: 1, value: START.ratio },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.heat-engine',
  onInput: (id, value) => {
    if (id === 'cycle') {
      state.cycle = value as Cycle
      limitHot()
    }
    else state[id as 'hot' | 'cold' | 'ratio'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      time = 0
      Object.assign(state, START)
      limitHot()
      state.hot = START.hot
      for (const key of ['cycle', 'hot', 'cold', 'ratio'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 45 + Math.floor(Math.random() * 24)
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

/** Burning fuel gets far hotter than anything that could heat a Carnot engine at a constant temperature. */
function limitHot(): void {
  if (state.cycle === 'carnot') shell.setSliderBounds('hot', 400, 700)
  else shell.setSliderBounds('hot', 1200, 2500)
  state.hot = Number(shell.values.hot)
}

function update(): void {
  result = solve()
  const { efficiency, work, heatIn } = result
  shell.setEquation(
    `\\begin{gathered} \\text{${L('efficiency', 'दक्षता')}} = \\dfrac{\\text{${L('work', 'कार्य')}}}{\\text{${L('heat in', 'ली गई ऊष्मा')}}} = \\dfrac{${work.toFixed(0)}}{${heatIn.toFixed(0)}} \\\\ = ${(efficiency * 100).toFixed(1)}\\% \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(efficiency * 100 - target)
  shell.showScore(challenge && target !== null, off <= 0.7 ? 100 : Math.max(0, Math.round(88 - off * 3)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
