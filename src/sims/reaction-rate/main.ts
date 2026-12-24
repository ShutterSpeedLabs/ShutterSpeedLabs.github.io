import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart, ticks } from '../../lib/chart'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { halfLife, left, rateConstant, type Order } from '../../lib/kinetics'
import { SimShell } from '../../lib/shell'

const START = { order: '1' as Order, catalyst: 'no', temperature: 25, amount: 1, time: 40 }
const LONGEST = 200
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = false
let lastTime = 0
let chart: Chart | null = null

const k = () => rateConstant(state.temperature, state.catalyst === 'yes')
const half = () => halfLife(state.order, k(), state.amount)
const now = (seconds = state.time) => left(state.order, k(), state.amount, seconds)
const BLUE = '#4cc9f0'
const GREEN = '#4ade80'
const ORANGE = '#f7b267'

const particles = Array.from({ length: 60 }, (_, i) => {
  const angle = i * 2.4
  return { x: (i * 0.7549) % 1, y: (i * 0.5698) % 1, vx: Math.cos(angle), vy: Math.sin(angle) }
})

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 54 : 26
  // The vessel: blue particles turn into green ones.
  const box = narrow ? { x: 10, y: top, w: w * 0.42, h: h * 0.38 } : { x: 16, y: top, w: w * 0.34, h: h * 0.44 }
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.lineWidth = 2.5
  ctx.strokeRect(box.x, box.y, box.w, box.h)
  const all = Math.round(30 * state.amount)
  const blue = Math.round((all * now()) / state.amount)
  const r = narrow ? 4 : 6.5
  particles.slice(0, all).forEach(({ x, y }, i) => {
    ctx.fillStyle = i < blue ? BLUE : GREEN
    ctx.beginPath()
    ctx.arc(box.x + r + 2 + x * (box.w - 2 * r - 4), box.y + r + 2 + y * (box.h - 2 * r - 4), r, 0, Math.PI * 2)
    ctx.fill()
  })

  // How the energy is shared out among the particles, and how many have enough. The hill is drawn far too close to be to scale.
  const hill = narrow ? { x: w * 0.42 + 30, y: top + 14, w: w * 0.58 - 42, h: h * 0.38 - 30 } : { x: 16, y: top + h * 0.44 + 42, w: w * 0.34, h: h * 0.56 - top - 74 }
  const warmth = (state.temperature + 273) / 298
  const share = (energy: number) => Math.sqrt(energy) * warmth ** -1.5 * Math.exp(-energy / warmth)
  const need = state.catalyst === 'yes' ? 2.3 : 3.2
  const energy = new Chart(ctx, hill, { x: [0, 6], y: [0, 0.5], xLabel: undefined })
  ctx.fillStyle = 'rgba(247, 178, 103, 0.45)'
  ctx.beginPath()
  ctx.moveTo(energy.toX(need), energy.toY(0))
  for (let e = need; e <= 6; e += 0.05) ctx.lineTo(energy.toX(e), energy.toY(share(e)))
  ctx.lineTo(energy.toX(6), energy.toY(0))
  ctx.fill()
  energy.frame()
  energy.plot(share, 'rgba(232, 238, 247, 0.9)', 2.2)
  energy.curve([[need, 0], [need, 0.42]], ORANGE, 2, [5, 4])
  write(ctx, L('enough energy', 'पर्याप्त ऊर्जा'), energy.toX(need) + 5, energy.toY(0.36), ORANGE, { size: 12 })
  write(ctx, L('energy of the particles →', 'कणों की ऊर्जा →'), hill.x, hill.y + hill.h + 16, 'rgba(160, 190, 230, 0.9)', { size: 11, weight: 500 })

  const x = narrow ? 36 : w * 0.34 + 66
  const y = narrow ? top + h * 0.38 + 40 : top
  const high = Math.max(1, state.amount) * 1.08
  chart = new Chart(ctx, { x, y, w: w - x - 14, h: h - y - 34 }, { x: [0, LONGEST], y: [0, high], xTicks: [0, 50, 100, 150, 200], yTicks: ticks(0, high, narrow ? 3 : 5), xLabel: L('time (s)', 'समय (s)'), yLabel: 'mol/L' })
  chart.frame()
  const seconds = Array.from({ length: 401 }, (_, i) => (i / 400) * LONGEST)
  chart.curve(seconds.map((s) => [s, state.amount - now(s)]), GREEN, 2.5)
  chart.curve(seconds.map((s) => [s, now(s)]), BLUE, 3.2)
  if (half() < LONGEST) {
    chart.curve([[0, state.amount / 2], [half(), state.amount / 2], [half(), 0]], ORANGE, 1.6, [5, 5])
    write(ctx, `t½ = ${half().toFixed(1)} s`, chart.toX(half()) + 6, chart.toY(0) - 8, ORANGE, { size: 13, width: w - 10 })
  }
  handle(ctx, chart.toX(state.time), chart.toY(now()), BLUE)
  chart.dot(state.time, now(), BLUE, 5)
  write(ctx, L('starting substance', 'आरंभिक पदार्थ'), x + 42, y - 7, BLUE, { size: 12 })
  const wide = ctx.measureText(L('starting substance', 'आरंभिक पदार्थ')).width
  write(ctx, L('product', 'उत्पाद'), x + 54 + wide, y - 7, GREEN, { size: 12 })
  if (challenge && target !== null) targetBadge(ctx, `${L('Half gone after', 'आधा समाप्त हो')} ${target} s${L('', ' में')}`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  // Warmer particles are faster, with the square root of the absolute temperature; drawn more strongly here.
  const speed = 0.16 * ((state.temperature + 273) / 298) ** 3
  for (const p of particles) {
    p.x += p.vx * speed * dt
    p.y += p.vy * speed * dt
    if (p.x < 0 || p.x > 1) p.vx = p.x < 0 ? Math.abs(p.vx) : -Math.abs(p.vx)
    if (p.y < 0 || p.y > 1) p.vy = p.y < 0 ? Math.abs(p.vy) : -Math.abs(p.vy)
  }
  if (playing) {
    state.time = Math.min(LONGEST, state.time + dt * 15)
    if (state.time === LONGEST) setPlaying(false)
    shell.setValue('time', Math.round(state.time))
    update()
  }
  shell.requestDraw()
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const KEYS = ['order', 'catalyst', 'temperature', 'amount', 'time'] as const
const shell = new SimShell({
  title: t('title.reaction-rate'),
  subtitle: t('sub.reaction-rate'),
  selects: [
    { id: 'catalyst', label: L('Catalyst', 'उत्प्रेरक'), options: [{ value: 'no', label: L('Without', 'बिना') }, { value: 'yes', label: L('With', 'के साथ') }], value: START.catalyst },
    {
      id: 'order',
      label: L('Order of the reaction', 'अभिक्रिया की कोटि'),
      options: [
        { value: '0', label: L('Zero order: rate = k', 'शून्य कोटि: दर = k') },
        { value: '1', label: L('First order: rate = k[A]', 'प्रथम कोटि: दर = k[A]') },
        { value: '2', label: L('Second order: rate = k[A]²', 'द्वितीय कोटि: दर = k[A]²') },
      ],
      value: START.order,
    },
  ],
  sliders: [
    { id: 'temperature', label: L('Temperature', 'तापमान'), min: 10, max: 80, step: 1, value: START.temperature, format: (v) => `${v} °C` },
    { id: 'amount', label: L('Concentration at the start', 'आरंभिक सांद्रता'), min: 0.2, max: 2, step: 0.1, value: START.amount, format: (v) => `${v.toFixed(1)} mol/L` },
    { id: 'time', label: L('Time', 'समय'), min: 0, max: LONGEST, step: 1, value: START.time, format: (v) => `${Math.round(v)} s` },
  ],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.reaction-rate',
  dragHint: L('Drag the blue point through time', 'नीले बिंदु को समय के साथ खींचें'),
  onInput: (id, value) => {
    if (id === 'time') setPlaying(false)
    Object.assign(state, { [id]: id === 'order' || id === 'catalyst' ? String(value) : Number(value) })
    update()
  },
  grab: (x, y) => (chart && near(x, y, chart.toX(state.time), chart.toY(now()), 28) ? 'point' : null),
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
      if (challenge && (id === 'new' || target === null)) target = 5 * (1 + Math.floor(Math.random() * 20))
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { order, amount } = state
  const value = k()
  const law = { '0': 'k', '1': 'k[A]', '2': 'k[A]^2' }[order]
  const rate = now() > 0 ? value * now() ** Number(order) : 0
  shell.setEquation(
    `\\begin{gathered} \\text{${L('rate', 'दर')}} = ${law} = ${rate.toFixed(4)}\\ \\text{mol/(L·s)} \\\\ k = ${value.toFixed(4)} \\qquad t_{1/2} = ${half().toFixed(1)}\\ \\text{s} \\\\ [A] = ${now().toFixed(2)}\\ \\text{${L('of', 'कुल')}}\\ ${amount.toFixed(1)}\\ \\text{mol/L} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(half() - target) / target
  shell.showScore(challenge && target !== null, off < 0.04 ? 100 : Math.max(0, Math.round(88 - off * 80)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
