import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart, ticks } from '../../lib/chart'
import { arrow, handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { start: 0, speed: 2, acceleration: 1, time: 4 }
const LONGEST = 10
type Motion = Pick<typeof START, 'start' | 'speed' | 'acceleration'>
const state = { ...START }
let challenge = false
let target: Motion | null = null
let playing = false
let lastTime = 0
let chart: Chart | null = null

const position = (time: number, { start, speed, acceleration }: Motion = state) => start + speed * time + (acceleration * time * time) / 2
const velocity = (time: number, { speed, acceleration }: Motion = state) => speed + acceleration * time
const TIMES = Array.from({ length: 101 }, (_, i) => (i / 100) * LONGEST)
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'

function range(values: number[], least: number): [number, number] {
  const low = Math.min(0, ...values)
  const high = Math.max(0, ...values)
  const room = Math.max(least - (high - low), (high - low) * 0.12)
  return [low - (low < 0 ? room / 2 : 0), high + (low < 0 ? room / 2 : room)]
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 48 : 8
  const { time } = state
  const all = [...TIMES.map((s) => position(s)), ...(challenge && target ? TIMES.map((s) => position(s, target!)) : [])]
  const [low, high] = range(all, 20)

  // The road, with the car at its place and an arrow for its velocity.
  const road = top + (narrow ? 44 : 62)
  const X = (metres: number) => 24 + ((metres - low) / (high - low)) * (w - 48)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(10, road)
  ctx.lineTo(w - 10, road)
  ctx.stroke()
  for (const metres of ticks(low, high, narrow ? 4 : 8)) {
    ctx.beginPath()
    ctx.moveTo(X(metres), road)
    ctx.lineTo(X(metres), road + 6)
    ctx.stroke()
    write(ctx, `${metres} m`, X(metres), road + 19, 'rgba(160, 190, 230, 0.9)', { size: 11, align: 'center', weight: 500, width: w })
  }
  const x = X(position(time))
  const v = velocity(time)
  ctx.fillStyle = BLUE
  ctx.beginPath()
  ctx.roundRect(x - 20, road - 20, 40, 13, 5)
  ctx.roundRect(x - 11, road - 29, 22, 12, 5)
  ctx.fill()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  for (const wheel of [-11, 11]) {
    ctx.beginPath()
    ctx.arc(x + wheel, road - 5, 5, 0, Math.PI * 2)
    ctx.fill()
  }
  if (Math.abs(v) > 0.05) arrow(ctx, x, road - 36, x + Math.sign(v) * (10 + Math.min(70, Math.abs(v) * 5)), road - 36, ORANGE, 3)

  const y = road + (narrow ? 46 : 52)
  const tall = narrow ? (h - y - 66) / 2 : h - y - 36
  const wide = narrow ? w - 54 : w / 2 - 62
  chart = new Chart(ctx, { x: 44, y, w: wide, h: tall }, { x: [0, LONGEST], y: [low, high], xTicks: [0, 2, 4, 6, 8, 10], yTicks: ticks(low, high, narrow ? 3 : 5), xLabel: narrow ? undefined : L('time (s)', 'समय (s)') })
  chart.frame()
  write(ctx, L('position (m)', 'स्थिति (m)'), 50, y - 7, BLUE, { size: 12 })
  if (challenge && target) chart.plot((s) => position(s, target!), GREEN, 3, [7, 6])
  chart.plot((s) => position(s), BLUE, 3)
  // The slope of this line is the velocity at this moment.
  chart.curve([[time - 1.6, position(time) - 1.6 * v], [time + 1.6, position(time) + 1.6 * v]], ORANGE, 2.5)
  handle(ctx, chart.toX(time), chart.toY(position(time)), GREEN)
  chart.dot(time, position(time), GREEN, 5)

  const speeds = range(TIMES.map((s) => velocity(s)), 8)
  const box = narrow ? { x: 44, y: y + tall + 36, w: wide, h: tall } : { x: w / 2 + 48, y, w: wide, h: tall }
  const second = new Chart(ctx, box, { x: [0, LONGEST], y: speeds, xTicks: [0, 2, 4, 6, 8, 10], yTicks: ticks(...speeds, narrow ? 3 : 5), xLabel: L('time (s)', 'समय (s)') })
  second.frame()
  write(ctx, L('velocity (m/s)', 'वेग (m/s)'), box.x + 6, box.y - 7, ORANGE, { size: 12 })
  // The area up to now is the change of position.
  ctx.fillStyle = 'rgba(247, 178, 103, 0.22)'
  ctx.beginPath()
  ctx.moveTo(second.toX(0), second.toY(0))
  ctx.lineTo(second.toX(0), second.toY(velocity(0)))
  ctx.lineTo(second.toX(time), second.toY(v))
  ctx.lineTo(second.toX(time), second.toY(0))
  ctx.fill()
  second.plot((s) => velocity(s), ORANGE, 3)
  second.dot(time, v, GREEN, 6)
  if (challenge && target) targetBadge(ctx, L('Match the green dashed curve', 'हरी टूटी रेखा से मिलाएँ'), w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    state.time = Math.min(LONGEST, state.time + dt)
    if (state.time === LONGEST) setPlaying(false)
    shell.setValue('time', Math.round(state.time * 10) / 10)
    update()
  }
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const shell = new SimShell({
  title: t('title.motion-graphs'),
  subtitle: t('sub.motion-graphs'),
  sliders: [
    { id: 'speed', label: L('Velocity at the start', 'आरंभ में वेग'), min: -10, max: 10, step: 1, value: START.speed, format: (v) => `${v} m/s` },
    { id: 'acceleration', label: L('Acceleration', 'त्वरण'), min: -2, max: 2, step: 0.2, value: START.acceleration, format: (v) => `${v.toFixed(1)} m/s²` },
    { id: 'start', label: L('Position at the start', 'आरंभ में स्थिति'), min: 0, max: 50, step: 5, value: START.start, format: (v) => `${v} m` },
    { id: 'time', label: L('Time', 'समय'), min: 0, max: LONGEST, step: 0.1, value: START.time, format: (v) => `${v.toFixed(1)} s` },
  ],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.motion-graphs',
  dragHint: L('Drag the green point through time', 'हरे बिंदु को समय के साथ खींचें'),
  onInput: (id, value) => {
    if (id === 'time') setPlaying(false)
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (x, y) => (chart && near(x, y, chart.toX(state.time), chart.toY(position(state.time)), 28) ? 'point' : null),
  drag: (_, x) => shell.input('time', chart!.fromX(x)),
  onButton: (id) => {
    if (id === 'run') {
      if (!playing && state.time >= LONGEST) state.time = 0
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      setPlaying(false)
      Object.assign(state, START)
      for (const key of ['speed', 'acceleration', 'start', 'time'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const pick = (low: number, high: number, step: number) => low + step * Math.floor(Math.random() * ((high - low) / step + 1))
        do target = { start: pick(0, 50, 5), speed: pick(-8, 8, 1), acceleration: Math.round(pick(-1.6, 1.6, 0.2) * 10) / 10 }
        while (!target.acceleration || !target.speed || off() < 6)
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

/** How far the two curves are apart, on average. */
const off = () => (target ? TIMES.reduce((sum, s) => sum + Math.abs(position(s) - position(s, target!)), 0) / TIMES.length : 0)

function update(): void {
  const { time, start } = state
  shell.setEquation(
    `\\begin{gathered} v = u + at = ${velocity(time).toFixed(1)}\\ \\text{m/s} \\\\ s = ut + \\tfrac12 at^2 = ${(position(time) - start).toFixed(1)}\\ \\text{m} \\\\ \\text{${L('position', 'स्थिति')}} = ${position(time).toFixed(1)}\\ \\text{m} \\end{gathered}`,
  )
  const far = off()
  shell.showScore(challenge && target !== null, far < 0.6 ? 100 : Math.max(0, Math.round(88 - far * 1.2)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
