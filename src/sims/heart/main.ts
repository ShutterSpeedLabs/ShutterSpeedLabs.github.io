import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

/** Beats per minute and mL for each beat: usual values for a healthy adult. */
const ACTIVITIES = {
  rest: { en: 'Resting', hi: 'आराम', rate: 70, stroke: 70 },
  walk: { en: 'Walking', hi: 'चलना', rate: 100, stroke: 85 },
  run: { en: 'Running', hi: 'दौड़ना', rate: 160, stroke: 110 },
  athlete: { en: 'Trained athlete, resting', hi: 'प्रशिक्षित खिलाड़ी, आराम में', rate: 50, stroke: 100 },
}
type Activity = keyof typeof ACTIVITIES
const START = { activity: 'rest' as Activity, rate: 70, stroke: 70 }
const BLOOD = 5
const PER_MINUTE = L('L/min', 'L/मिनट')
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = true
/** Where we are in the beat, 0 to 1, and how far the blood has moved along its loop. */
let phase = 0.05
let moved = 0
let lastTime = 0

const output = () => (state.rate * state.stroke) / 1000
const beat = () => 60 / state.rate
/** The ventricles need about 0.3 s, a little less when the heart is fast. */
const squeeze = () => Math.min(0.55, (0.38 - 0.0011 * (state.rate - 40)) / beat())
const ATRIA = 0.12
const bump = (part: number) => (part > 0 && part < 1 ? Math.sin(part * Math.PI) : 0)
const atria = (p: number) => bump(p / ATRIA)
const ventricles = (p: number) => bump((p - ATRIA) / squeeze())
const pumping = (p: number) => p > ATRIA + squeeze() * 0.15 && p < ATRIA + squeeze()

const RED = '#f87171'
const BLUE = '#4cc9f0'
const PALE = 'rgba(232, 238, 247, 0.95)'

type Point = readonly [number, number]
/** The loop of the blood in a square of 1 × 1: body, right heart, lungs, left heart, body. */
const LOOP: Point[] = [
  [0.5, 0.93], [0.2, 0.93], [0.2, 0.41], [0.39, 0.41], [0.4, 0.6], [0.47, 0.53], [0.47, 0.07], [0.5, 0.07],
  [0.87, 0.07], [0.87, 0.41], [0.61, 0.41], [0.6, 0.6], [0.76, 0.6], [0.76, 0.93], [0.5, 0.93],
]
const LENGTHS = LOOP.slice(1).map(([x, y], i) => Math.hypot(x - LOOP[i][0], y - LOOP[i][1]))
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0)
/** Blood turns red in the lungs, after this part of the way. */
const LUNGS = LENGTHS.slice(0, 7).reduce((a, b) => a + b, 0) / TOTAL

function along(part: number): Point {
  let far = (part % 1) * TOTAL
  for (let i = 0; i < LENGTHS.length; i++) {
    if (far <= LENGTHS[i]) {
      const s = far / LENGTHS[i]
      return [LOOP[i][0] + (LOOP[i + 1][0] - LOOP[i][0]) * s, LOOP[i][1] + (LOOP[i + 1][1] - LOOP[i][1]) * s]
    }
    far -= LENGTHS[i]
  }
  return LOOP[0]
}

function drawHeart(ctx: CanvasRenderingContext2D, left: number, top: number, size: number): void {
  const X = (x: number) => left + x * size
  const Y = (y: number) => top + y * size
  const path = (points: readonly Point[], color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = size * 0.045
    ctx.lineJoin = 'round'
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(X(x), Y(y))
    ctx.stroke()
  }
  path(LOOP.slice(0, 8), 'rgba(76, 201, 240, 0.28)')
  path(LOOP.slice(7), 'rgba(248, 113, 113, 0.28)')
  // Four chambers. The left ventricle has the thickest wall, because it pushes blood through the whole body.
  const [a, v] = [atria(phase), ventricles(phase) * Math.min(1, state.stroke / 100)]
  const chamber = (x: number, y: number, rx: number, ry: number, wall: number, tight: number, color: string) => {
    const s = 1 - 0.24 * tight
    ctx.beginPath()
    ctx.ellipse(X(x), Y(y), rx * size, ry * size, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(200, 80, 100, 0.55)'
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(X(x), Y(y), (rx - wall) * size * s, (ry - wall) * size * s, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#10233c'
    ctx.fill()
    ctx.fillStyle = color
    ctx.fill()
  }
  chamber(0.375, 0.41, 0.078, 0.066, 0.014, a, 'rgba(76, 201, 240, 0.5)')
  chamber(0.625, 0.41, 0.078, 0.066, 0.014, a, 'rgba(248, 113, 113, 0.5)')
  chamber(0.385, 0.6, 0.092, 0.108, 0.02, v, 'rgba(76, 201, 240, 0.5)')
  chamber(0.615, 0.6, 0.096, 0.115, 0.036, v, 'rgba(248, 113, 113, 0.5)')

  // Valves let blood pass in one direction only: two into the ventricles, two out of them.
  const out = pumping(phase)
  const valve = (x: number, y: number, open: boolean, upright: boolean) => {
    ctx.strokeStyle = open ? '#4ade80' : PALE
    ctx.lineWidth = 3
    ctx.beginPath()
    const r = size * 0.026
    for (const side of [-1, 1]) {
      if (upright) {
        ctx.moveTo(X(x) + side * r, Y(y))
        ctx.lineTo(X(x) + (open ? side * r * 0.75 : 0), Y(y) + r * (open ? 1.2 : 0.45))
      } else {
        ctx.moveTo(X(x), Y(y) + side * r)
        ctx.lineTo(X(x) + r * (open ? 1.2 : 0.45), Y(y) + (open ? side * r * 0.75 : 0))
      }
    }
    ctx.stroke()
  }
  valve(0.385, 0.485, !(ventricles(phase) > 0), true)
  valve(0.615, 0.485, !(ventricles(phase) > 0), true)
  valve(0.47, 0.47, out, true)
  valve(0.715, 0.6, out, false)

  const count = 46
  for (let i = 0; i < count; i++) {
    const part = (moved + i / count) % 1
    const [x, y] = along(part)
    ctx.fillStyle = part < LUNGS ? BLUE : RED
    ctx.beginPath()
    ctx.arc(X(x), Y(y), size * 0.011 + 1, 0, Math.PI * 2)
    ctx.fill()
  }
  // Lungs and body cover the blood that passes through them.
  const font = Math.max(11, size * 0.034)
  for (const [y, words, color] of [[0.07, L('lungs', 'फेफड़े'), '#6b5136'], [0.93, L('body', 'शरीर'), '#4d4379']] as const) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(X(0.31), Y(y - 0.055), size * 0.38, size * 0.11, 12)
    ctx.fill()
    write(ctx, words, X(0.5), Y(y) + font * 0.35, PALE, { size: font * 1.15, align: 'center' })
  }

  write(ctx, L('right', 'दायाँ'), X(0.36), Y(0.755), BLUE, { size: font, align: 'center' })
  write(ctx, L('left', 'बायाँ'), X(0.63), Y(0.765), RED, { size: font, align: 'center' })
}

/** Pressures in mmHg: simplified curves with the usual highest and lowest values. */
const ventricle = (p: number) => 6 + 114 * ventricles(p) ** 0.7
function artery(p: number): number {
  const [open, close] = [ATRIA + squeeze() * 0.22, ATRIA + squeeze() * 0.72]
  if (p >= open && p <= close) return Math.max(80, ventricle(p))
  const since = (p < open ? p + 1 - close : p - close) / (1 - close + open)
  return 80 + (ventricle(close) - 80) * (1 - since) ** 1.3
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 48 : 8
  const size = narrow ? Math.min(w * 0.62, h - top - 10) : Math.min(w * 0.56, h - top - 14)
  drawHeart(ctx, narrow ? -size * 0.1 : 0, top, size)

  const x = narrow ? size * 0.84 + 34 : size * 0.95 + 62
  const box = { x, y: top + (narrow ? 26 : 34), w: w - x - 12, h: (h - top) * (narrow ? 0.44 : 0.46) }
  const seconds = 2
  const chart = new Chart(ctx, box, { x: [0, seconds], y: [0, 130], xTicks: narrow ? [0, 1, 2] : [0, 0.5, 1, 1.5, 2], yTicks: [0, 40, 80, 120], xLabel: L('seconds', 'सेकंड'), yLabel: 'mmHg' })
  chart.frame()
  const times = Array.from({ length: 401 }, (_, i) => (i / 400) * seconds)
  chart.curve(times.map((s) => [s, ventricle((s / beat()) % 1)]), RED, 2.6)
  chart.curve(times.map((s) => [s, artery((s / beat()) % 1)]), '#f7b267', 2.6)
  const now = phase * beat()
  chart.dot(now, ventricle(phase), RED, 5)
  chart.dot(now, artery(phase), '#f7b267', 5)
  const y = box.y + box.h + (narrow ? 44 : 60)
  const font = narrow ? 11 : 14
  write(ctx, L('left ventricle', 'बायाँ निलय'), x - 20, y, RED, { size: font, width: w })
  write(ctx, L('artery', 'धमनी'), x - 20, y + font * 1.6, '#f7b267', { size: font, width: w })
  write(ctx, `${output().toFixed(1)} ${PER_MINUTE}`, x - 20, y + font * 4.1, '#4ade80', { size: narrow ? 18 : 28, weight: 700, width: w })
  if (!narrow) write(ctx, L(`all ${BLOOD} L of blood pass in ${((BLOOD / output()) * 60).toFixed(0)} s`, `पूरा ${BLOOD} L रक्त ${((BLOOD / output()) * 60).toFixed(0)} s में गुज़रता है`), x - 20, y + font * 6, PALE, { size: 13, width: w })
  if (challenge && target !== null) targetBadge(ctx, `${L('Pump', 'पंप करें')} ${target.toFixed(1)} ${PER_MINUTE}`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    phase = (phase + dt / beat()) % 1
    // Blood moves in pushes: fast while the ventricles squeeze, slowly in between.
    moved = (moved + dt * output() * (0.004 + 0.021 * ventricles(phase))) % 1
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.heart'),
  subtitle: t('sub.heart'),
  selects: [{ id: 'activity', label: L('What the person is doing', 'व्यक्ति क्या कर रहा है'), options: Object.entries(ACTIVITIES).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })), value: START.activity }],
  sliders: [
    { id: 'rate', label: L('Heart rate', 'हृदय गति'), min: 40, max: 180, step: 5, value: START.rate, format: (v) => `${v} ${L('/min', '/मिनट')}` },
    { id: 'stroke', label: L('Blood pumped with each beat', 'हर धड़कन में पंप हुआ रक्त'), min: 40, max: 140, step: 5, value: START.stroke, format: (v) => `${v} mL` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.heart',
  onInput: (id, value) => {
    if (id === 'activity') {
      state.activity = value as Activity
      const { rate, stroke } = ACTIVITIES[state.activity]
      Object.assign(state, { rate, stroke })
      shell.setValue('rate', rate)
      shell.setValue('stroke', stroke)
    } else state[id as 'rate' | 'stroke'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      Object.assign(state, START)
      for (const key of ['activity', 'rate', 'stroke'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 3 + Math.floor(Math.random() * 35) / 2
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  shell.setEquation(
    `\\begin{gathered} ${state.rate} \\times ${state.stroke}\\ \\text{mL} = ${output().toFixed(2)}\\ \\text{${PER_MINUTE}} \\\\ \\text{${L('one beat', 'एक धड़कन')}} = \\dfrac{60}{${state.rate}} = ${beat().toFixed(2)}\\ \\text{s} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(output() - target) / target
  shell.showScore(challenge && target !== null, off < 0.03 ? 100 : Math.max(0, Math.round(88 - off * 80)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
