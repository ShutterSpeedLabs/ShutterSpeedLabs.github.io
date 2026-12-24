import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { scatter, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { mode: 'food', place: 3, rate: 15, depth: 0.5 }
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = true
let clock = 0
let breath = 0
let lastTime = 0

/** Stations of the food: where they are drawn (0 to 1), usual time spent there, and what happens. */
const PLACES = [
  { en: 'Mouth', hi: 'मुँह', time: ['1 minute', '1 मिनट'], does: ['Teeth break the food up. Saliva begins with the starch.', 'दाँत भोजन को तोड़ते हैं। लार स्टार्च पर काम शुरू करती है।'] },
  { en: 'Food pipe', hi: 'ग्रासनली', time: ['10 seconds', '10 सेकंड'], does: ['Muscles push the food down in waves.', 'पेशियाँ भोजन को लहरों में नीचे धकेलती हैं।'] },
  { en: 'Stomach', hi: 'आमाशय', time: ['2 to 4 hours', '2 से 4 घंटे'], does: ['Acid kills germs. The digestion of proteins begins.', 'अम्ल रोगाणुओं को मारता है। प्रोटीन का पाचन शुरू होता है।'] },
  { en: 'Small intestine', hi: 'छोटी आँत', time: ['3 to 6 hours', '3 से 6 घंटे'], does: ['Digestion is finished. The nutrients go into the blood.', 'पाचन पूरा होता है। पोषक तत्व रक्त में जाते हैं।'] },
  { en: 'Large intestine', hi: 'बड़ी आँत', time: ['1 to 2 days', '1 से 2 दिन'], does: ['Water goes back into the body.', 'पानी शरीर में वापस जाता है।'] },
  { en: 'Rectum', hi: 'मलाशय', time: ['until you go', 'शौच जाने तक'], does: ['What could not be digested waits to leave the body.', 'जो पचा नहीं, वह शरीर से निकलने की प्रतीक्षा करता है।'] },
] as const

const air = () => state.rate * state.depth
/** Air in the lungs above what always stays there, 0 to 1. Breathing in is a little quicker than breathing out. */
const filled = (part: number) => (part < 0.42 ? (1 - Math.cos((part / 0.42) * Math.PI)) / 2 : (1 + Math.cos(((part - 0.42) / 0.58) * Math.PI)) / 2)

const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const RED = '#f87171'
const GREEN = '#4ade80'
type Point = [number, number]

function tube(ctx: CanvasRenderingContext2D, points: Point[], width: number, color: string): void {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.stroke()
  ctx.lineCap = 'butt'
}

function drawFood(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const s = Math.min((h - top - 14) / 1.0, w * 0.62)
  const ox = narrow ? s * 0.34 + 4 : w * 0.24
  const P = (x: number, y: number): Point => [ox + x * s, top + y * s]
  const pale = 'rgba(247, 178, 103, 0.35)'
  const lit = 'rgba(247, 178, 103, 0.95)'
  const color = (i: number) => (state.place === i + 1 ? lit : pale)
  // Head and body, only as an outline.
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(...P(0, 0.11), s * 0.09, s * 0.11, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(...P(-0.21, 0.25), s * 0.42, s * 0.73, s * 0.07)
  ctx.stroke()
  // The coils of the small intestine lie in the frame of the large one.
  const large: Point[] = [P(-0.13, 0.86), P(-0.13, 0.6), P(0.13, 0.6), P(0.13, 0.84), P(0.03, 0.88)]
  tube(ctx, large, s * 0.05, color(4))
  const coil: Point[] = Array.from({ length: 41 }, (_, i) => {
    const row = Math.floor(i / 10.25)
    const along = (i / 10.25) % 1
    return P((row % 2 ? 1 - along * 2 : along * 2 - 1) * 0.075, 0.66 + row * 0.052 + 0.012 * Math.sin(i))
  })
  tube(ctx, coil, s * 0.03, color(3))
  tube(ctx, [P(0.03, 0.88), P(0.02, 0.96)], s * 0.045, color(5))
  tube(ctx, [P(0, 0.17), P(0, 0.44)], s * 0.026, color(1))
  ctx.fillStyle = color(2)
  ctx.beginPath()
  ctx.ellipse(...P(0.045, 0.49), s * 0.085, s * 0.052, -0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = color(0)
  ctx.beginPath()
  ctx.ellipse(...P(0, 0.16), s * 0.035, s * 0.018, 0, 0, Math.PI * 2)
  ctx.fill()
  // The food: whole pieces first, then smaller and smaller ones, and less after the small intestine.
  const where: Point[][] = [[P(0, 0.16)], [P(0, 0.2), P(0, 0.42)], [P(0.045, 0.49)], coil, large, [P(0.03, 0.88), P(0.02, 0.96)]]
  const path = where[state.place - 1]
  const grain = [8, 7, 5, 3, 3.4, 4][state.place - 1] * (narrow ? 0.75 : 1)
  ctx.fillStyle = state.place > 3 ? '#8a6a45' : GREEN
  for (let i = 0; i < 9; i++) {
    const part = path.length === 1 ? 0 : (clock * 0.12 + i / 9) % 1
    const k = Math.min(path.length - 2, Math.floor(part * (path.length - 1)))
    const [x, y] = path.length === 1 ? path[0] : [0, 1].map((axis) => path[k][axis] + (path[k + 1][axis] - path[k][axis]) * (part * (path.length - 1) - k))
    const spread = path.length === 1 ? s * 0.028 : 0
    ctx.beginPath()
    ctx.arc(x + (scatter(i) - 0.5) * 2 * spread + (path.length === 1 ? Math.sin(clock * 3 + i) * 2 : 0), y + (scatter(i, 2) - 0.5) * spread, grain * 0.6, 0, Math.PI * 2)
    ctx.fill()
  }
  const { en, hi, time, does } = PLACES[state.place - 1]
  const x = narrow ? ox + s * 0.27 : w * 0.46
  const room = w - x - 10
  write(ctx, `${state.place}. ${L(en, hi)}`, x, top + (narrow ? 34 : 70), ORANGE, { size: narrow ? 17 : 26, weight: 700 })
  write(ctx, L(time[0], time[1]), x, top + (narrow ? 56 : 102), PALE, { size: narrow ? 12 : 16 })
  // The sentence, broken into lines that fit.
  const size = narrow ? 12.5 : 17
  ctx.font = `500 ${size}px system-ui, sans-serif`
  let row = ''
  let y = top + (narrow ? 82 : 144)
  for (const word of L(does[0], does[1]).split(' ')) {
    if (ctx.measureText(`${row} ${word}`).width > room && row) {
      write(ctx, row, x, y, MUTED, { size, weight: 500 })
      row = word
      y += size * 1.5
    } else row = row ? `${row} ${word}` : word
    ctx.font = `500 ${size}px system-ui, sans-serif`
  }
  write(ctx, row, x, y, MUTED, { size, weight: 500 })
}

function drawAir(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const s = narrow ? Math.min(h * 0.52, w * 0.5) : Math.min(h - top - 30, w * 0.42)
  const [cx, cy] = [narrow ? w * 0.28 : w * 0.24, top + s * 0.46]
  const full = filled(breath)
  const size = 0.82 + full * 0.16 * Math.min(1.6, state.depth / 0.5) ** 0.6
  // The wind pipe splits into two branches.
  tube(ctx, [[cx, top + 4], [cx, cy - s * 0.12]], s * 0.055, 'rgba(160, 190, 230, 0.6)')
  for (const side of [-1, 1]) {
    tube(ctx, [[cx, cy - s * 0.12], [cx + side * s * 0.13, cy]], s * 0.035, 'rgba(160, 190, 230, 0.6)')
    ctx.fillStyle = `rgba(244, 114, 182, ${0.35 + full * 0.3})`
    ctx.strokeStyle = '#f472b6'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.ellipse(cx + side * s * 0.2, cy + s * 0.08, s * 0.155 * size, s * 0.28 * size, side * 0.12, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  // The diaphragm moves down to draw the air in.
  const floor = cy + s * 0.34 + full * s * 0.07
  ctx.strokeStyle = RED
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(cx - s * 0.4, floor + s * 0.05)
  ctx.quadraticCurveTo(cx, floor - s * 0.1 * (1 - full), cx + s * 0.4, floor + s * 0.05)
  ctx.stroke()
  write(ctx, L('diaphragm', 'डायाफ़्राम'), cx, floor + s * 0.05 + 20, RED, { size: narrow ? 11 : 14, align: 'center' })
  const inwards = breath < 0.42
  const drops = 10
  ctx.fillStyle = inwards ? BLUE : ORANGE
  for (let i = 0; i < drops; i++) {
    const part = (clock * 0.9 + i / drops) % 1
    const along = inwards ? part : 1 - part
    ctx.beginPath()
    ctx.arc(cx + (scatter(i) - 0.5) * s * 0.03, top + 4 + along * (cy - s * 0.1 - top), 3.4, 0, Math.PI * 2)
    ctx.fill()
  }
  write(ctx, inwards ? L('in: 21% oxygen', 'भीतर: 21% ऑक्सीजन') : L('out: 16% oxygen', 'बाहर: 16% ऑक्सीजन'), cx + s * 0.07, top + 18, inwards ? BLUE : ORANGE, { size: narrow ? 11 : 14 })

  const seconds = 12
  const beat = 60 / state.rate
  const x = narrow ? 40 : w * 0.48 + 42
  const y = narrow ? top + s + 34 : top + 26
  const chart = new Chart(ctx, { x, y, w: w - x - 14, h: narrow ? h - y - 34 : h * 0.42 }, { x: [0, seconds], y: [0, 3.2], xTicks: [0, 3, 6, 9, 12], yTicks: [0, 1, 2, 3], xLabel: L('seconds', 'सेकंड'), yLabel: L('L', 'L') })
  chart.frame()
  chart.plot((time) => state.depth * filled((time / beat) % 1), BLUE, 3)
  chart.dot(breath * beat, state.depth * full, GREEN, 6)
  if (!narrow) {
    write(ctx, `${air().toFixed(1)} ${L('L of air each minute', 'L वायु हर मिनट')}`, x - 20, y + h * 0.42 + 74, GREEN, { size: 22, weight: 700, width: w })
    write(ctx, L(`about ${(air() * 0.05).toFixed(2)} L of oxygen go into the blood`, `लगभग ${(air() * 0.05).toFixed(2)} L ऑक्सीजन रक्त में जाती है`), x - 20, y + h * 0.42 + 104, PALE, { size: 14, width: w })
  } else write(ctx, `${air().toFixed(1)} L/${L('min', 'मिनट')}`, w * 0.6, top + s * 0.6, GREEN, { size: 20, weight: 700, width: w })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 50 : 8
  if (state.mode === 'food') drawFood(ctx, w, h, top)
  else drawAir(ctx, w, h, top)
  if (challenge && target !== null) targetBadge(ctx, `${L('Breathe', 'साँस लें')} ${target.toFixed(1)} L/${L('min', 'मिनट')}`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    clock += dt
    breath = (breath + (dt * state.rate) / 60) % 1
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const KEYS = ['mode', 'place', 'rate', 'depth'] as const
const shell = new SimShell({
  title: t('title.digestion-breathing'),
  subtitle: t('sub.digestion-breathing'),
  selects: [{ id: 'mode', label: L('Follow', 'किसका पीछा करें'), options: [{ value: 'food', label: L('Food: digestion', 'भोजन: पाचन') }, { value: 'air', label: L('Air: breathing', 'वायु: साँस लेना') }], value: START.mode }],
  sliders: [
    { id: 'place', label: L('Station of the food', 'भोजन का पड़ाव'), min: 1, max: PLACES.length, step: 1, value: START.place },
    { id: 'rate', label: L('Breaths each minute', 'हर मिनट साँसें'), min: 8, max: 50, step: 1, value: START.rate },
    { id: 'depth', label: L('Air in one breath', 'एक साँस में वायु'), min: 0.3, max: 3, step: 0.1, value: START.depth, format: (v) => `${v.toFixed(1)} L` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.digestion-breathing',
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'mode' ? String(value) : Number(value) })
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 5 + Math.floor(Math.random() * 56)
      if (challenge) {
        state.mode = 'air'
        shell.setValue('mode', 'air')
      }
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { en, hi, time } = PLACES[state.place - 1]
  shell.setEquation(
    state.mode === 'food'
      ? `\\begin{gathered} \\text{${L(en, hi)}} \\\\ \\text{${L(time[0], time[1])}} \\end{gathered}`
      : `\\begin{gathered} ${state.rate} \\times ${state.depth.toFixed(1)}\\ \\text{L} = ${air().toFixed(1)}\\ \\text{L/${L('min', 'मिनट')}} \\\\ \\text{${L('one breath', 'एक साँस')}}: ${(60 / state.rate).toFixed(1)}\\ \\text{s} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(air() - target) / target
  shell.showScore(challenge && target !== null, state.mode !== 'air' ? 0 : off < 0.03 ? 100 : Math.max(0, Math.round(88 - off * 80)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
