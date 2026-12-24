import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart, ticks } from '../../lib/chart'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { mix, SUBSTANCES, warm, type Phase, type Warmth } from '../../lib/warming'

type Name = keyof typeof SUBSTANCES
const START = { mode: 'heat', substance: 'water' as Name, mass: 0.5, power: 1000, start: -20, hot: 90, time: 2 }
const LONGEST = 30
/** The heater switches itself off here. */
const HIGHEST = 150
/** In the second experiment something hot goes into 1 kg of water at 20 °C and evens out with this time constant. */
const WATER = { mass: 1, start: 20 }
const MINUTES = 3
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = false
let lastTime = 0
let flicker = 0
let chart: Chart | null = null

const NAMES: Record<Name, [string, string]> = { water: ['Water', 'पानी'], oil: ['Cooking oil', 'खाने का तेल'], aluminium: ['Aluminium', 'ऐलुमिनियम'], iron: ['Iron', 'लोहा'] }
const COLORS: Record<Name, string> = { water: '#4cc9f0', oil: '#e3c341', aluminium: '#b8c4d6', iron: '#8d99ae' }
const phaseName = (phase: Phase) =>
  ({
    solid: state.substance === 'water' ? L('ice is getting warmer', 'बर्फ़ गर्म हो रही है') : L('it is getting warmer', 'वह गर्म हो रहा है'),
    melting: L('melting: the temperature waits', 'पिघलना: तापमान रुका है'),
    liquid: L('water is getting warmer', 'पानी गर्म हो रहा है'),
    boiling: L('boiling: the temperature waits', 'उबलना: तापमान रुका है'),
    gas: L('all steam', 'सारा भाप'),
  })[phase]

const heating = () => state.mode === 'heat'
const energy = (minutes: number) => (state.power * minutes * 60) / 1000
function at(minutes: number): Warmth {
  const result = warm(SUBSTANCES[state.substance], state.mass, state.start, energy(minutes))
  return { ...result, temperature: Math.min(HIGHEST, result.temperature) }
}
const heat = () => SUBSTANCES[state.substance].heat[1]
const together = () => mix(state.mass, state.hot, heat(), WATER.mass, WATER.start)
const hotAt = (minutes: number) => together() + (state.hot - together()) * Math.exp(-minutes / MINUTES)
const coldAt = (minutes: number) => together() + (WATER.start - together()) * Math.exp(-minutes / MINUTES)
const shown = () => (heating() ? at(state.time).temperature : coldAt(state.time))

function thermometer(ctx: CanvasRenderingContext2D, x: number, y: number, tall: number, temperature: number): void {
  const part = Math.max(0, Math.min(1, (temperature + 40) / 190))
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x - 6, y, 12, tall, 6)
  ctx.stroke()
  ctx.fillStyle = '#f87171'
  ctx.beginPath()
  ctx.arc(x, y + tall + 5, 10, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(x - 3, y + tall - part * (tall - 6), 6, part * (tall - 6) + 2)
}

function drawVessel(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number): void {
  const color = COLORS[state.substance]
  const now = at(state.time)
  const glass = () => {
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x, y + tall)
    ctx.lineTo(x + wide, y + tall)
    ctx.lineTo(x + wide, y)
    ctx.stroke()
  }
  if (!heating()) {
    ctx.fillStyle = 'rgba(76, 201, 240, 0.35)'
    ctx.fillRect(x, y + tall * 0.2, wide, tall * 0.8)
    const size = Math.min(wide * 0.5, tall * 0.5) * (0.6 + state.mass * 0.4)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x + wide / 2 - size / 2, y + tall - size * 0.8 - 6, size, size * 0.8, 5)
    ctx.fill()
    // Heat always flows from the hot thing to the cold one, until both are equal.
    const strong = (hotAt(state.time) - coldAt(state.time)) / (state.hot - WATER.start)
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.1 + 0.9 * strong})`
    ctx.lineWidth = 1 + 3 * strong
    for (const side of [-1, 1]) {
      ctx.beginPath()
      for (let i = 0; i <= 20; i++) ctx.lineTo(x + wide / 2 + side * (size / 2 + 4 + i * (wide / 2 - size / 2 - 12) / 20), y + tall - size * 0.4 + Math.sin(i * 0.9 - flicker * 6 * side) * 4)
      ctx.stroke()
    }
    glass()
    return
  }
  const level = tall * (0.35 + 0.45 * state.mass)
  const gone = now.phase === 'boiling' ? now.done : now.phase === 'gas' ? 1 : 0
  const liquid = state.substance === 'water' ? (now.phase === 'melting' ? now.done : now.phase === 'solid' ? 0 : 1 - gone) : state.substance === 'oil' ? 1 : 0
  if (liquid > 0) {
    const high = level * (now.phase === 'melting' ? 0.35 + 0.65 * liquid : liquid)
    ctx.fillStyle = state.substance === 'oil' ? 'rgba(227, 195, 65, 0.55)' : 'rgba(76, 201, 240, 0.5)'
    ctx.fillRect(x, y + tall - high, wide, high)
  }
  if (state.substance !== 'oil') {
    // Ice cubes that melt away, or a block of metal.
    const left = state.substance === 'water' ? (now.phase === 'solid' ? 1 : now.phase === 'melting' ? 1 - now.done : 0) : 1
    const hot = Math.max(0, Math.min(1, now.temperature / HIGHEST))
    if (left > 0) {
      ctx.fillStyle = state.substance === 'water' ? 'rgba(200, 232, 255, 0.85)' : color
      const across = state.substance === 'water' ? 3 : 1
      const size = (wide / across - 8) * Math.sqrt(left)
      for (let i = 0; i < across; i++) {
        for (let j = 0; j < (across === 1 ? 1 : 2); j++) {
          const high = across === 1 ? level * 0.8 : Math.min(size, level / 2 - 6)
          ctx.beginPath()
          ctx.roundRect(x + (i + 0.5) * (wide / across) - size / 2, y + tall - 5 - high - j * (level / 2), size, high, 4)
          ctx.fill()
        }
      }
      if (state.substance !== 'water') {
        ctx.fillStyle = `rgba(248, 113, 113, ${hot * 0.45})`
        ctx.fillRect(x + 4, y + tall - 5 - level * 0.8, wide - 8, level * 0.8)
      }
    }
  }
  if (now.phase === 'boiling' || now.phase === 'gas') {
    ctx.fillStyle = 'rgba(232, 238, 247, 0.55)'
    for (let i = 0; i < 9; i++) {
      const rise = (flicker * 0.5 + i / 9) % 1
      ctx.beginPath()
      ctx.arc(x + wide * (0.15 + 0.7 * ((i * 0.37) % 1)) + Math.sin(rise * 9 + i) * 5, y + tall - 8 - rise * (tall + 24), 3 + rise * 4, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  glass()
  // The flame grows with the power of the heater.
  const flame = 10 + state.power / 90
  for (const [size, tint] of [[1, 'rgba(247, 178, 103, 0.9)'], [0.55, 'rgba(255, 230, 120, 0.95)']] as const) {
    ctx.fillStyle = tint
    for (let i = 0; i < 3; i++) {
      const fx = x + wide * (0.25 + 0.25 * i)
      const high = flame * size * (0.9 + 0.1 * Math.sin(flicker * 14 + i * 2))
      ctx.beginPath()
      ctx.moveTo(fx - 7 * size, y + tall + 40)
      ctx.quadraticCurveTo(fx - 8 * size, y + tall + 40 - high * 0.5, fx, y + tall + 40 - high)
      ctx.quadraticCurveTo(fx + 8 * size, y + tall + 40 - high * 0.5, fx + 7 * size, y + tall + 40)
      ctx.fill()
    }
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 56 : 30
  const wide = narrow ? w * 0.2 : w * 0.17
  const tall = narrow ? h * 0.4 : h * 0.45
  const y = top + (narrow ? 12 : 30)
  drawVessel(ctx, narrow ? 12 : 26, y, wide, tall)
  const now = shown()
  const mid = (narrow ? 12 : 26) + wide / 2
  write(ctx, `${now.toFixed(1)} °C`, mid, y + tall + (narrow ? 62 : 72), '#f87171', { size: narrow ? 14 : 19, align: 'center', weight: 700, width: w })
  if (!narrow) thermometer(ctx, 26 + wide + 24, y, tall - 14, now)

  const x = narrow ? wide + 52 : wide + 116
  const [low, high] = heating() ? [-40, 160] : [0, 100]
  chart = new Chart(ctx, { x, y: top, w: w - x - 16, h: h - top - 64 }, { x: [0, LONGEST], y: [low, high], xTicks: [0, 10, 20, 30], yTicks: ticks(low, high, 5), xLabel: L('time (min)', 'समय (मिनट)'), yLabel: '°C' })
  chart.frame()
  const minutes = Array.from({ length: 601 }, (_, i) => (i / 600) * LONGEST)
  if (heating()) {
    chart.curve(minutes.map((m) => [m, at(m).temperature]), COLORS[state.substance], 3.2)
    write(ctx, phaseName(at(state.time).phase), x + (w - x) / 2, h - 12, 'rgba(232, 238, 247, 0.95)', { size: narrow ? 12 : 15, align: 'center', width: w })
  } else {
    chart.plot(hotAt, '#f87171', 3)
    chart.plot(coldAt, '#4cc9f0', 3)
    chart.plot(() => together(), 'rgba(74, 222, 128, 0.8)', 1.5, [5, 5])
    chart.dot(state.time, hotAt(state.time), '#f87171', 6)
    write(ctx, L('hot object cools, water warms', 'गर्म वस्तु ठंडी, पानी गर्म होता है'), x + (w - x) / 2, h - 12, 'rgba(232, 238, 247, 0.95)', { size: narrow ? 12 : 15, align: 'center', width: w })
  }
  handle(ctx, chart.toX(state.time), chart.toY(now), '#4ade80')
  chart.dot(state.time, now, '#4ade80', 5)
  if (challenge && target !== null) targetBadge(ctx, `${L('Reach', 'पहुँचें')} ${target} °C`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  flicker += dt
  if (playing) {
    // One second on the screen is two minutes in the kitchen.
    state.time = Math.min(LONGEST, state.time + dt * 2)
    if (state.time === LONGEST) setPlaying(false)
    shell.setValue('time', Math.round(state.time * 10) / 10)
    update()
  }
  shell.requestDraw()
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const KEYS = ['mode', 'substance', 'mass', 'power', 'start', 'hot', 'time'] as const
const shell = new SimShell({
  title: t('title.heating-curve'),
  subtitle: t('sub.heating-curve'),
  selects: [
    {
      id: 'mode',
      label: L('Experiment', 'प्रयोग'),
      options: [
        { value: 'heat', label: L('Heat it on a burner', 'बर्नर पर गर्म करें') },
        { value: 'mix', label: L('Put something hot into water', 'गर्म वस्तु को पानी में डालें') },
      ],
      value: START.mode,
    },
    { id: 'substance', label: L('Substance', 'पदार्थ'), options: Object.entries(NAMES).map(([value, [en, hi]]) => ({ value, label: L(en, hi) })), value: START.substance },
  ],
  sliders: [
    { id: 'time', label: L('Time', 'समय'), min: 0, max: LONGEST, step: 0.1, value: START.time, format: (v) => `${v.toFixed(1)} ${L('min', 'मिनट')}` },
    { id: 'mass', label: L('Mass', 'द्रव्यमान'), min: 0.1, max: 1, step: 0.1, value: START.mass, format: (v) => `${v.toFixed(1)} kg` },
    { id: 'power', label: L('Power of the burner', 'बर्नर की शक्ति'), min: 100, max: 2000, step: 100, value: START.power, format: (v) => `${v} W` },
    { id: 'start', label: L('Starting temperature (burner)', 'आरंभिक तापमान (बर्नर)'), min: -40, max: 40, step: 5, value: START.start, format: (v) => `${v} °C` },
    { id: 'hot', label: L('Temperature of the hot object', 'गर्म वस्तु का तापमान'), min: 30, max: 95, step: 5, value: START.hot, format: (v) => `${v} °C` },
  ],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.heating-curve',
  dragHint: L('Drag the green point through time', 'हरे बिंदु को समय के साथ खींचें'),
  onInput: (id, value) => {
    if (id === 'time') setPlaying(false)
    Object.assign(state, { [id]: id === 'mode' || id === 'substance' ? String(value) : Number(value) })
    update()
  },
  grab: (x, y) => (chart && near(x, y, chart.toX(state.time), chart.toY(shown()), 28) ? 'point' : null),
  drag: (_, x) => shell.input('time', chart!.fromX(x)),
  onButton: (id) => {
    if (id === 'run') {
      if (!playing && state.time >= LONGEST) state.time = 0
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      setPlaying(false)
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 25 + Math.floor(Math.random() * 14) * 5
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const now = shown()
  if (heating()) {
    const { phase } = at(state.time)
    const [solid, liquid, gas] = SUBSTANCES[state.substance].heat
    const rule = phase === 'melting' ? 'Q = m \\times 334\\ \\text{kJ/kg}' : phase === 'boiling' ? 'Q = m \\times 2260\\ \\text{kJ/kg}' : `Q = m c\\,\\Delta T, \\quad c = ${phase === 'solid' ? solid : phase === 'liquid' ? liquid : gas}`
    shell.setEquation(
      `\\begin{gathered} Q = P t = ${energy(state.time).toFixed(0)}\\ \\text{kJ} \\\\ ${rule} \\\\ T = ${now.toFixed(1)}\\ ^\\circ\\text{C} \\end{gathered}`,
    )
  } else {
    const moved = (state.hot - together()) * state.mass * heat()
    shell.setEquation(
      `\\begin{gathered} \\text{${L('heat lost', 'दी गई ऊष्मा')}} = \\text{${L('heat gained', 'ली गई ऊष्मा')}} = ${moved.toFixed(1)}\\ \\text{kJ} \\\\ \\text{${L('both end at', 'दोनों का अंत')}}\\ ${together().toFixed(1)}\\ ^\\circ\\text{C} \\end{gathered}`,
    )
  }
  const off = target === null ? 0 : Math.abs(now - target)
  shell.showScore(challenge && target !== null, off <= 1 ? 100 : Math.max(0, Math.round(88 - off)), !playing)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
