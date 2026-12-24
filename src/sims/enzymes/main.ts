import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near, scatter, write } from '../../lib/draw'
import { byAcid, byAmount, byHeat, ENZYMES, intact, speed, type EnzymeId } from '../../lib/enzyme'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { enzyme: 'amylase' as EnzymeId, axis: 'temperature', temperature: 25, ph: 7, amount: 5 }
const GOAL = 0.85
const state = { ...START }
let challenge = false
let clock = 0
let lastTime = 0
let chart: Chart | null = null

const now = () => speed(state.enzyme, state.temperature, state.ph, state.amount)
const AXES = {
  temperature: { key: 'temperature', range: [0, 100], ticks: [0, 20, 40, 60, 80, 100], words: ['temperature (°C)', 'तापमान (°C)'], at: (x: number) => speed(state.enzyme, x, state.ph, state.amount) },
  ph: { key: 'ph', range: [0, 14], ticks: [0, 2, 4, 6, 8, 10, 12, 14], words: ['pH', 'pH'], at: (x: number) => speed(state.enzyme, state.temperature, x, state.amount) },
  amount: { key: 'amount', range: [0, 20], ticks: [0, 5, 10, 15, 20], words: ['starting substance (mmol/L)', 'आरंभिक पदार्थ (mmol/L)'], at: (x: number) => speed(state.enzyme, state.temperature, state.ph, x) },
} as const
const axis = () => AXES[state.axis as keyof typeof AXES]
const PALE = 'rgba(232, 238, 247, 0.95)'
const GREEN = '#4ade80'
const ORANGE = '#f7b267'

function drawEnzyme(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number): void {
  const { color } = ENZYMES[state.enzyme]
  const whole = intact(state.enzyme, state.temperature) * byAcid(state.enzyme, state.ph) ** 0.35
  const [cx, cy, r] = [x + wide / 2, y + tall * 0.58, Math.min(wide * 0.34, tall * 0.34)]
  // A round molecule with a notch. When it loses its shape, the notch no longer fits.
  ctx.beginPath()
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 2
    const notch = Math.abs(((a - Math.PI * 1.5 + Math.PI * 3) % (Math.PI * 2)) - Math.PI)
    const dent = notch < 0.42 ? 0.5 * whole : 0
    const bumps = 0.05 * Math.sin(a * 5) + (1 - whole) * (0.16 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 7))
    const far = r * (1 + bumps - dent)
    ctx.lineTo(cx + Math.cos(a) * far, cy + Math.sin(a) * far)
  }
  ctx.closePath()
  ctx.fillStyle = color
  ctx.globalAlpha = 0.55 + 0.35 * whole
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = PALE
  ctx.lineWidth = 2
  ctx.stroke()
  write(ctx, L('enzyme', 'एंज़ाइम'), cx, cy + r * 0.35, '#07111f', { size: 14, align: 'center', weight: 800 })

  // The substance falls into the notch, is split in two and leaves.
  const rate = now()
  const film = (clock * (0.15 + rate * 1.5)) % 1
  const piece = r * 0.27
  const key = (px: number, py: number, split: number) => {
    ctx.fillStyle = split ? GREEN : ORANGE
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.roundRect(px + (side < 0 ? -piece - split : split), py - piece, piece, piece * 2, side < 0 ? [6, 0, 0, 10] : [0, 6, 10, 0])
      ctx.fill()
    }
  }
  const seat = cy - r * 0.72
  if (whole > 0.45 && rate > 0.02) {
    const part = film < 0.45 ? film / 0.45 : 1
    if (film < 0.65) key(cx, y + piece + (seat - y - piece) * part, 0)
    else {
      const away = (film - 0.65) / 0.35
      key(cx, seat - away * tall * 0.4, 2 + away * wide * 0.28)
    }
  } else {
    const bounce = Math.abs(Math.sin(clock * 1.6))
    key(cx + Math.sin(clock * 0.8) * r * 0.3, cy - r * 1.35 - bounce * tall * 0.16, 0)
  }
  // The crowd in the background shows how much substance there is.
  ctx.globalAlpha = 0.5
  for (let i = 0; i < Math.round(state.amount * 1.4); i++) {
    const px = x + 12 + scatter(i) * (wide - 24) + Math.sin(clock + i) * 4
    const py = y + 10 + scatter(i, 2) * (tall - 20) + Math.cos(clock * 0.9 + i * 2) * 4
    if (Math.hypot(px - cx, py - cy) < r * 1.3) continue
    ctx.fillStyle = ORANGE
    ctx.fillRect(px - 5, py - 5, 10, 10)
  }
  ctx.globalAlpha = 1
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 54 : 28
  const picture = narrow ? { x: 6, y: top - 14, w: w * 0.44, h: h * 0.44 } : { x: 10, y: top - 10, w: w * 0.4, h: h - top - 44 }
  drawEnzyme(ctx, picture.x, picture.y, picture.w, picture.h)
  const { range, ticks, words, at, key } = axis()
  const x = narrow ? 40 : w * 0.4 + 58
  const y = narrow ? top + h * 0.44 + 6 : top + 6
  chart = new Chart(ctx, { x, y, w: w - x - 14, h: h - y - 40 }, { x: [range[0], range[1]], y: [0, 105], xTicks: [...ticks], yTicks: [0, 25, 50, 75, 100], xLabel: L(words[0], words[1]) })
  chart.frame()
  write(ctx, L('speed (% of the top speed)', 'चाल (अधिकतम का %)'), x + 4, y - 9, ENZYMES[state.enzyme].color, { size: 12, width: w })
  chart.plot((value) => at(value) * 100, ENZYMES[state.enzyme].color, 3.2)
  const value = state[key]
  handle(ctx, chart.toX(value), chart.toY(now() * 100), GREEN)
  chart.dot(value, now() * 100, GREEN, 5)
  const broken = intact(state.enzyme, state.temperature) < 0.5
  const words2 = broken ? L('Too hot: the enzyme has lost its shape', 'बहुत गर्म: एंज़ाइम का आकार बिगड़ गया') : byAcid(state.enzyme, state.ph) < 0.3 ? L('Wrong pH: the lock is bent', 'ग़लत pH: ताला मुड़ गया') : byHeat(state.enzyme, state.temperature) < 0.3 ? L('Too cold: they rarely meet', 'बहुत ठंडा: वे कम ही मिलते हैं') : byAmount(state.amount) < 0.4 ? L('Too little substance', 'पदार्थ बहुत कम') : L('The key fits the lock', 'चाबी ताले में बैठती है')
  if (narrow) {
    write(ctx, `${(now() * 100).toFixed(0)}%`, w * 0.72, top + h * 0.2, GREEN, { size: 30, align: 'center', weight: 700 })
    const lines = words2.split(': ')
    lines.forEach((part, i) => write(ctx, part, w * 0.72, top + h * 0.2 + 22 + i * 16, PALE, { size: 11, align: 'center', width: w }))
  } else write(ctx, words2, picture.x + picture.w / 2, h - 14, broken ? '#f87171' : PALE, { size: 15, align: 'center', weight: 700, width: w })
  if (challenge) targetBadge(ctx, L(`Reach ${GOAL * 100}% or more`, `${GOAL * 100}% या अधिक पाएँ`), w)
}

function tick(stamp: number): void {
  clock += Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  shell.requestDraw()
  requestAnimationFrame(tick)
}

const KEYS = ['enzyme', 'axis', 'temperature', 'ph', 'amount'] as const
const shell = new SimShell({
  title: t('title.enzymes'),
  subtitle: t('sub.enzymes'),
  selects: [
    { id: 'enzyme', label: L('Enzyme', 'एंज़ाइम'), options: (Object.keys(ENZYMES) as EnzymeId[]).map((value) => ({ value, label: L(ENZYMES[value].en, ENZYMES[value].hi) })), value: START.enzyme },
    {
      id: 'axis',
      label: L('Graph against', 'ग्राफ़ किसके साथ'),
      options: [
        { value: 'temperature', label: L('Temperature', 'तापमान') },
        { value: 'ph', label: 'pH' },
        { value: 'amount', label: L('Amount of substance', 'पदार्थ की मात्रा') },
      ],
      value: START.axis,
    },
  ],
  sliders: [
    { id: 'temperature', label: L('Temperature', 'तापमान'), min: 0, max: 100, step: 1, value: START.temperature, format: (v) => `${v} °C` },
    { id: 'ph', label: 'pH', min: 1, max: 13, step: 0.1, value: START.ph, format: (v) => v.toFixed(1) },
    { id: 'amount', label: L('Substance that is split', 'जो पदार्थ टूटता है'), min: 0.5, max: 20, step: 0.5, value: START.amount, format: (v) => `${v.toFixed(1)} mmol/L` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.enzymes',
  dragHint: L('Drag the green point along the curve', 'हरे बिंदु को वक्र पर खींचें'),
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'enzyme' || id === 'axis' ? String(value) : Number(value) })
    update()
  },
  grab: (x, y) => (chart && near(x, y, chart.toX(state[axis().key]), chart.toY(now() * 100), 28) ? 'point' : null),
  drag: (_, x) => shell.input(axis().key, chart!.fromX(x)),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      set(START)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge) {
        const others = (Object.keys(ENZYMES) as EnzymeId[]).filter((enzyme) => enzyme !== state.enzyme)
        const enzyme = others[Math.floor(Math.random() * others.length)]
        // Start far away from the best conditions.
        set({ ...state, enzyme, temperature: 10 + Math.floor(Math.random() * 12), ph: enzyme === 'pepsin' ? 6 : 4, amount: 2 })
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
  const { enzyme, temperature, ph, amount } = state
  const percent = (value: number) => `${(value * 100).toFixed(0)}\\%`
  shell.setEquation(
    `\\begin{gathered} \\text{${L('heat', 'ताप')}}\\ ${percent(byHeat(enzyme, temperature))},\\ \\text{pH}\\ ${percent(byAcid(enzyme, ph))} \\\\ \\text{${L('amount', 'मात्रा')}}\\ \\dfrac{S}{K_m + S} = ${percent(byAmount(amount))} \\\\ \\text{${L('speed', 'चाल')}} = ${percent(now())} \\end{gathered}`,
  )
  shell.showScore(challenge, now() >= GOAL ? 100 : Math.min(89, Math.round((now() / GOAL) * 89)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
