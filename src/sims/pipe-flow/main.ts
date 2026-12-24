import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const FLUIDS = {
  water: { en: 'Water', hi: 'पानी', density: 1000, viscosity: 0.001, color: 'rgba(76, 201, 240, 0.28)' },
  oil: { en: 'Oil', hi: 'तेल', density: 870, viscosity: 0.1, color: 'rgba(247, 178, 103, 0.3)' },
  air: { en: 'Air', hi: 'हवा', density: 1.2, viscosity: 0.000018, color: 'rgba(160, 190, 230, 0.16)' },
}
type Fluid = keyof typeof FLUIDS

const START = { fluid: 'water' as Fluid, flow: 1, wide: 50, narrow: 25 }
/** Pressure in the wide part, in kPa above the air outside. */
const SUPPLY = 150
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = true
let time = 0
let lastTime = 0

const area = (diameter: number) => (Math.PI * (diameter / 1000) ** 2) / 4
const speed = (diameter: number) => state.flow / 1000 / area(diameter)
const fluid = () => FLUIDS[state.fluid]
/** Bernoulli without friction: faster means less pressure. */
const pressure = () => SUPPLY - (fluid().density * (speed(state.narrow) ** 2 - speed(state.wide) ** 2)) / 2000
const reynolds = (diameter: number) => (fluid().density * speed(diameter) * (diameter / 1000)) / fluid().viscosity
type Kind = 'laminar' | 'between' | 'turbulent'
const kind = (re: number): Kind => (re < 2300 ? 'laminar' : re < 4000 ? 'between' : 'turbulent')
const kindName = (which: Kind) =>
  ({ laminar: L('smooth (laminar)', 'सहज (स्तरीय)'), between: L('in between', 'बीच का'), turbulent: L('swirling (turbulent)', 'भँवरदार (विक्षुब्ध)') })[which]

const dots = Array.from({ length: 90 }, (_, i) => ({ x: (i * 0.7549) % 1, lane: (((i * 0.5698) % 1) * 2 - 1) * 0.92, seed: i * 1.7 }))

/** Half the height of the pipe at x (0 to 1), as a part of the widest pipe there is. */
function half(x: number): number {
  const [a, b] = [state.wide / 100, state.narrow / 100]
  const blend = (from: number, to: number, start: number, end: number) => {
    const s = Math.max(0, Math.min(1, (x - start) / (end - start)))
    return from + (to - from) * s * s * (3 - 2 * s)
  }
  return x < 0.5 ? blend(a, b, 0.32, 0.42) : blend(b, a, 0.66, 0.8)
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const middle = h * 0.62
  const tall = h * 0.21
  const edge = (x: number, side: number) => middle + side * half(x) * tall

  ctx.fillStyle = fluid().color
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.lineWidth = 3
  ctx.beginPath()
  for (let i = 0; i <= 100; i++) ctx.lineTo((i / 100) * w, edge(i / 100, -1))
  for (let i = 100; i >= 0; i--) ctx.lineTo((i / 100) * w, edge(i / 100, 1))
  ctx.fill()
  for (const side of [-1, 1]) {
    ctx.beginPath()
    for (let i = 0; i <= 100; i++) ctx.lineTo((i / 100) * w, edge(i / 100, side))
    ctx.stroke()
  }

  // Standing tubes show the pressure by how high the liquid climbs.
  const base = narrow ? 42 : 34
  const room = middle - tall - base - (challenge ? 22 : 4)
  const tube = (x: number, kPa: number, words: string) => {
    const px = x * w
    const foot = edge(x, -1)
    const level = foot - Math.max(0, Math.min(1.02, kPa / SUPPLY)) * room
    ctx.fillStyle = state.fluid === 'oil' ? 'rgba(247, 178, 103, 0.75)' : 'rgba(76, 201, 240, 0.75)'
    ctx.fillRect(px - 7, level, 14, foot - level + 2)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(px - 8, foot)
    ctx.lineTo(px - 8, foot - room * 1.08)
    ctx.moveTo(px + 8, foot)
    ctx.lineTo(px + 8, foot - room * 1.08)
    ctx.stroke()
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.font = `700 ${narrow ? 12 : 15}px system-ui, sans-serif`
    ctx.textAlign = 'left'
    ctx.fillText(words, px + 14, Math.max(base + (challenge ? 22 : 0), Math.min(foot - 8, level + 5)))
  }
  tube(0.14, SUPPLY, `${SUPPLY} kPa`)
  tube(0.54, pressure(), `${pressure().toFixed(1)} kPa`)

  for (const dot of dots) {
    const re = reynolds(state.narrow * (half(dot.x) / (state.narrow / 100)))
    const rough = kind(re) === 'turbulent' ? 0.17 : kind(re) === 'between' ? 0.07 : 0
    const lane = Math.max(-0.95, Math.min(0.95, dot.lane + rough * Math.sin(time * 7 + dot.seed * 5) + rough * 0.6 * Math.sin(time * 13 + dot.seed)))
    ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
    ctx.beginPath()
    ctx.arc(dot.x * w, middle + lane * half(dot.x) * tall, narrow ? 2 : 2.8, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.textAlign = 'center'
  const label = (x: number, diameter: number) => {
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.font = `700 ${narrow ? 12 : 16}px system-ui, sans-serif`
    ctx.fillText(`${speed(diameter).toFixed(2)} m/s`, x * w, middle + tall + (narrow ? 18 : 24))
    ctx.font = `${narrow ? 11 : 13}px system-ui, sans-serif`
    ctx.fillStyle = 'rgba(160, 190, 230, 0.95)'
    ctx.fillText(kindName(kind(reynolds(diameter))), x * w, middle + tall + (narrow ? 33 : 44))
  }
  label(0.17, state.wide)
  label(narrow ? 0.62 : 0.54, state.narrow)
  ctx.textAlign = 'left'
  if (challenge && target !== null) targetBadge(ctx, `${L('Speed in the middle', 'बीच में चाल')} ${target} m/s`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    time += dt
    // Slowed down or sped up so that every flow can be followed, but both parts keep their true ratio.
    const pace = 0.09 / Math.sqrt(speed(state.wide) * speed(state.narrow))
    for (const dot of dots) {
      const diameter = half(dot.x) * 100
      // Smooth flow is fastest in the middle; swirling flow is nearly the same everywhere.
      const profile = kind(reynolds(diameter)) === 'laminar' ? 2 * (1 - dot.lane ** 2) + 0.05 : 1.15 * (1 - Math.abs(dot.lane) ** 7) + 0.1
      dot.x = (dot.x + speed(diameter) * profile * pace * dt * 1.6) % 1
    }
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.pipe-flow'),
  subtitle: t('sub.pipe-flow'),
  selects: [
    {
      id: 'fluid',
      label: L('Fluid', 'तरल'),
      options: Object.entries(FLUIDS).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })),
      value: START.fluid,
    },
  ],
  sliders: [
    { id: 'flow', label: L('Flow rate', 'प्रवाह दर'), min: 0.1, max: 5, step: 0.1, value: START.flow, format: (v) => `${v.toFixed(1)} L/s` },
    { id: 'wide', label: L('Diameter at the ends', 'सिरों पर व्यास'), min: 40, max: 100, step: 5, value: START.wide, format: (v) => `${v} mm` },
    { id: 'narrow', label: L('Diameter in the middle', 'बीच में व्यास'), min: 20, max: 100, step: 5, value: START.narrow, format: (v) => `${v} mm` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.pipe-flow',
  onInput: (id, value) => {
    if (id === 'fluid') state.fluid = value as Fluid
    else state[id as 'flow' | 'wide' | 'narrow'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      Object.assign(state, START)
      for (const key of ['fluid', 'flow', 'wide', 'narrow'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 1 + Math.floor(Math.random() * 10)
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const [v1, v2] = [speed(state.wide), speed(state.narrow)]
  shell.setEquation(
    `\\begin{gathered} A_1 v_1 = A_2 v_2 \\\\ v_1 = ${v1.toFixed(2)} \\qquad v_2 = ${v2.toFixed(2)}\\ \\text{m/s} \\\\ p_2 = ${pressure().toFixed(1)}\\ \\text{kPa} \\\\ Re_2 = ${Math.round(reynolds(state.narrow))} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(v2 - target) / target
  shell.showScore(challenge && target !== null, off < 0.04 ? 100 : Math.max(0, Math.round(88 - off * 80)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
