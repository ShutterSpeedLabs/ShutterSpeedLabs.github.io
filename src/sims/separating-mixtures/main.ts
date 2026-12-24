import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near, scatter, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'

const MIXTURES = {
  sand: ['Sand and water', 'रेत और पानी'],
  salt: ['Salt and water', 'नमक और पानी'],
  ink: ['Black ink', 'काली स्याही'],
  alcohol: ['Alcohol and water', 'ऐल्कोहॉल और पानी'],
  iron: ['Iron filings and sand', 'लौह चूर्ण और रेत'],
} as const
const METHODS = {
  filter: ['Filter', 'छानना'],
  evaporate: ['Evaporate', 'वाष्पन'],
  distil: ['Distil', 'आसवन'],
  paper: ['Chromatography', 'क्रोमैटोग्राफ़ी'],
  magnet: ['Magnet', 'चुंबक'],
} as const
type Mixture = keyof typeof MIXTURES
type Method = keyof typeof METHODS
/** 2: separates them, 1: only partly, 0: does not work. */
type Result = [works: 0 | 1 | 2, en: string, hi: string]

const DISSOLVED: Result = [0, 'What is dissolved runs through the paper too', 'घुला हुआ पदार्थ भी काग़ज़ से निकल जाता है']
const NOT_MAGNETIC: Result = [0, 'Nothing here is magnetic', 'यहाँ कुछ भी चुंबकीय नहीं है']
const NO_COLOUR: Result = [0, 'There are no colours to spread out', 'यहाँ फैलने वाले रंग नहीं हैं']
const RESULTS: Record<Mixture, Record<Method, Result>> = {
  sand: {
    filter: [2, 'Sand stays in the paper, clear water runs through', 'रेत काग़ज़ में रहती है, साफ़ पानी निकल जाता है'],
    evaporate: [1, 'The sand is left, but the water is lost', 'रेत बचती है, पर पानी खो जाता है'],
    distil: [2, 'It works, but filtering is much quicker', 'काम करता है, पर छानना बहुत जल्दी होता है'],
    paper: NO_COLOUR,
    magnet: NOT_MAGNETIC,
  },
  salt: {
    filter: DISSOLVED,
    evaporate: [1, 'Salt crystals are left, but the water is lost', 'नमक के क्रिस्टल बचते हैं, पर पानी खो जाता है'],
    distil: [2, 'Pure water drips out, the salt stays behind', 'शुद्ध पानी टपकता है, नमक पीछे रह जाता है'],
    paper: NO_COLOUR,
    magnet: NOT_MAGNETIC,
  },
  ink: {
    filter: DISSOLVED,
    evaporate: [0, 'The dyes are left, still mixed', 'रंजक बचते हैं, पर अब भी मिले हुए'],
    distil: [1, 'Clear water comes out, the dyes stay mixed', 'साफ़ पानी निकलता है, रंजक मिले ही रहते हैं'],
    paper: [2, 'Each dye travels a different distance', 'हर रंजक अलग दूरी तक जाता है'],
    magnet: NOT_MAGNETIC,
  },
  alcohol: {
    filter: DISSOLVED,
    evaporate: [0, 'Both liquids disappear into the air', 'दोनों द्रव हवा में चले जाते हैं'],
    distil: [2, 'Alcohol boils at 78 °C and comes over first', 'ऐल्कोहॉल 78 °C पर उबलकर पहले निकलता है'],
    paper: NO_COLOUR,
    magnet: NOT_MAGNETIC,
  },
  iron: {
    filter: [0, 'Two solids: neither runs through', 'दो ठोस: कोई भी नहीं निकलता'],
    evaporate: [0, 'Neither of them turns into a gas', 'दोनों में से कोई गैस नहीं बनता'],
    distil: [0, 'Neither of them boils here', 'दोनों में से कोई यहाँ नहीं उबलता'],
    paper: NO_COLOUR,
    magnet: [2, 'Iron sticks to the magnet, sand stays', 'लोहा चुंबक से चिपकता है, रेत रह जाती है'],
  },
}
const GOALS: { words: [string, string]; mixture: Mixture; method: Method }[] = [
  { words: ['clear water from sandy water', 'रेतीले पानी से साफ़ पानी'], mixture: 'sand', method: 'filter' },
  { words: ['dry salt from salt water', 'नमकीन पानी से सूखा नमक'], mixture: 'salt', method: 'evaporate' },
  { words: ['pure water from salt water', 'नमकीन पानी से शुद्ध पानी'], mixture: 'salt', method: 'distil' },
  { words: ['the dyes of an ink', 'स्याही के रंजक'], mixture: 'ink', method: 'paper' },
  { words: ['alcohol from water', 'पानी से ऐल्कोहॉल'], mixture: 'alcohol', method: 'distil' },
  { words: ['iron out of sand', 'रेत से लोहा'], mixture: 'iron', method: 'magnet' },
]
/** Dyes of the ink: how far each one travels compared with the water. */
const DYES = [{ rf: 0.3, color: '#e3c341' }, { rf: 0.55, color: '#f472b6' }, { rf: 0.8, color: '#4cc9f0' }]
/** The water climbs this far up the paper, in cm. */
const PAPER = 10

const START = { mixture: 'salt' as Mixture, method: 'filter' as Method, progress: 60 }
const state = { ...START }
let challenge = false
let goal: number | null = null
let playing = false
let clock = 0
let lastTime = 0
let slider = { x: 0, y: 0, w: 1 }

const done = () => state.progress / 100
const result = () => RESULTS[state.mixture][state.method]
const dry = () => state.mixture === 'iron'
const PALE = 'rgba(232, 238, 247, 0.95)'
const GLASS = 'rgba(160, 190, 230, 0.9)'
const SAND = '#c9a26b'
const liquid = () => ({ sand: 'rgba(120, 190, 225, 0.5)', salt: 'rgba(76, 201, 240, 0.42)', ink: 'rgba(56, 52, 92, 0.92)', alcohol: 'rgba(150, 170, 240, 0.45)', iron: 'rgba(0, 0, 0, 0)' })[state.mixture]
const CLEAR = 'rgba(76, 201, 240, 0.42)'

function line(ctx: CanvasRenderingContext2D, points: [number, number][], color = GLASS, width = 3): void {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.stroke()
}

/** A cup filled up to a part of its height. */
function cup(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number, part: number, color: string): void {
  ctx.fillStyle = color
  ctx.fillRect(x, y + tall * (1 - part), wide, tall * part)
  line(ctx, [[x, y], [x, y + tall], [x + wide, y + tall], [x + wide, y]])
}

/** Loose grains lying in a heap. */
function grains(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number, count: number, color: string, r = 2.6): void {
  ctx.fillStyle = color
  for (let i = 0; i < count; i++) {
    const across = scatter(i)
    const high = scatter(i, 2) * (1 - Math.abs(across * 2 - 1) ** 2)
    ctx.beginPath()
    ctx.arc(x + across * wide, y - high * tall, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function flame(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  for (const [size, color] of [[1, '#f7b267'], [0.55, '#ffe678']] as const) {
    const high = 30 * size * (0.92 + 0.08 * Math.sin(clock * 13))
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x - 9 * size, y)
    ctx.quadraticCurveTo(x - 10 * size, y - high * 0.5, x, y - high)
    ctx.quadraticCurveTo(x + 10 * size, y - high * 0.5, x + 9 * size, y)
    ctx.fill()
  }
}

function drops(ctx: CanvasRenderingContext2D, x: number, from: number, to: number, color: string): void {
  if (done() <= 0 || done() >= 1) return
  ctx.fillStyle = color
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(x, from + (to - from) * ((clock * 0.9 + i / 3) % 1), 3.5, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawFilter(ctx: CanvasRenderingContext2D, cx: number, top: number, s: number): void {
  const rim = s * 0.24
  const neck = top + s * 0.34
  const level = dry() ? 0 : 1 - done()
  // The paper cone holds back everything that is not dissolved.
  ctx.fillStyle = 'rgba(232, 238, 247, 0.28)'
  ctx.beginPath()
  ctx.moveTo(cx - rim, top + 6)
  ctx.lineTo(cx, neck)
  ctx.lineTo(cx + rim, top + 6)
  ctx.fill()
  if (level > 0.01) {
    const part = 0.88 * Math.sqrt(level)
    ctx.fillStyle = liquid()
    ctx.beginPath()
    ctx.moveTo(cx - rim * part, neck - (neck - top - 6) * part)
    ctx.lineTo(cx, neck)
    ctx.lineTo(cx + rim * part, neck - (neck - top - 6) * part)
    ctx.fill()
  }
  if (state.mixture === 'sand') grains(ctx, cx - rim * 0.42, neck - s * 0.1, rim * 0.84, s * 0.05, 60, SAND)
  if (dry()) {
    grains(ctx, cx - rim * 0.6, neck - s * 0.15, rim * 1.2, s * 0.08, 70, SAND)
    grains(ctx, cx - rim * 0.55, neck - s * 0.15, rim * 1.1, s * 0.08, 40, '#6d7787')
  }
  line(ctx, [[cx - rim - 5, top], [cx - 6, neck + 4], [cx - 6, neck + s * 0.12]])
  line(ctx, [[cx + rim + 5, top], [cx + 6, neck + 4], [cx + 6, neck + s * 0.12]])
  const wide = s * 0.36
  cup(ctx, cx - wide / 2, top + s * 0.56, wide, s * 0.36, dry() ? 0 : 0.75 * done(), state.mixture === 'sand' ? CLEAR : liquid())
  if (!dry()) drops(ctx, cx, neck + s * 0.13, top + s * 0.88, state.mixture === 'sand' ? CLEAR : liquid())
}

function drawEvaporate(ctx: CanvasRenderingContext2D, cx: number, top: number, s: number): void {
  const [wide, y] = [s * 0.62, top + s * 0.42]
  const left = dry() ? 0 : 1 - done()
  const dish = (part: number) => {
    ctx.beginPath()
    ctx.moveTo(cx - (wide / 2) * part, y + s * 0.15 * (1 - part))
    ctx.quadraticCurveTo(cx, y + s * 0.3 - s * 0.08 * part * 0.2, cx + (wide / 2) * part, y + s * 0.15 * (1 - part))
    ctx.closePath()
  }
  if (left > 0.01) {
    ctx.fillStyle = liquid()
    dish(0.45 + 0.45 * left)
    ctx.fill()
  }
  const bed = y + s * 0.125
  if (state.mixture === 'sand') grains(ctx, cx - s * 0.14, bed, s * 0.28, s * 0.05, 60, SAND)
  if (dry()) {
    grains(ctx, cx - s * 0.17, bed, s * 0.34, s * 0.07, 70, SAND)
    grains(ctx, cx - s * 0.16, bed, s * 0.32, s * 0.07, 40, '#6d7787')
  }
  if (state.mixture === 'salt') {
    ctx.fillStyle = PALE
    for (let i = 0; i < Math.round(34 * Math.max(0, done() - 0.35) * 1.55); i++) {
      const size = 4 + (i % 3) * 2
      ctx.fillRect(cx - s * 0.17 + scatter(i) * s * 0.34, bed - scatter(i, 2) * s * 0.03, size, size)
    }
  }
  if (state.mixture === 'ink' && done() > 0.4) grains(ctx, cx - s * 0.15, bed, s * 0.3, s * 0.03, Math.round(70 * done()), '#4a4470')
  ctx.strokeStyle = GLASS
  ctx.lineWidth = 4
  dish(1)
  ctx.stroke()
  if (!dry() && done() < 1) {
    for (let i = 0; i < 5; i++) {
      const up = (clock * 0.35 + i / 5) % 1
      line(ctx, Array.from({ length: 9 }, (_, j) => [cx + (i - 2) * s * 0.1 + Math.sin(j * 0.9 + clock * 2 + i) * 4, y - 14 - up * s * 0.22 - j * 4]), `rgba(232, 238, 247, ${0.5 * (1 - up)})`, 2)
    }
  }
  line(ctx, [[cx - wide * 0.4, y + s * 0.42], [cx - wide * 0.3, y + s * 0.17]])
  line(ctx, [[cx + wide * 0.4, y + s * 0.42], [cx + wide * 0.3, y + s * 0.17]])
  flame(ctx, cx, y + s * 0.4)
}

function drawDistil(ctx: CanvasRenderingContext2D, cx: number, top: number, s: number, wide: number): void {
  const span = Math.min(wide * 0.8, s * 1.3)
  const [fx, fy, r] = [cx - span / 2 + s * 0.14, top + s * 0.52, s * 0.145]
  const [bx, by] = [cx + span / 2 - s * 0.13, top + s * 0.62]
  const mouth: [number, number] = [bx, by - s * 0.05]
  const neck: [number, number] = [fx, top + s * 0.16]
  // The flask: what is left boils.
  const left = dry() ? 0 : 1 - 0.85 * done()
  ctx.save()
  ctx.beginPath()
  ctx.arc(fx, fy, r, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = state.mixture === 'alcohol' && done() > 0.5 ? CLEAR : liquid()
  ctx.fillRect(fx - r, fy + r - 2 * r * 0.62 * left, 2 * r, 2 * r)
  if (state.mixture === 'sand' || dry()) grains(ctx, fx - r * 0.7, fy + r * 0.8, r * 1.4, r * 0.3, 60, SAND)
  if (dry()) grains(ctx, fx - r * 0.6, fy + r * 0.8, r * 1.2, r * 0.3, 30, '#6d7787')
  if (state.mixture === 'salt') grains(ctx, fx - r * 0.6, fy + r * 0.85, r * 1.2, r * 0.2, Math.round(40 * done()), PALE, 2)
  ctx.restore()
  ctx.strokeStyle = GLASS
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(fx, fy, r, -Math.PI / 2 + 0.3, Math.PI * 1.5 - 0.3)
  ctx.stroke()
  line(ctx, [[fx - r * 0.29, fy - r * 0.95], [fx - r * 0.29, neck[1]]])
  line(ctx, [[fx + r * 0.29, fy - r * 0.95], [fx + r * 0.29, neck[1] + 12]])
  // The condenser cools the vapour with water that flows round the inner tube.
  line(ctx, [[fx + r * 0.29, neck[1] + 6], mouth], 'rgba(76, 201, 240, 0.35)', s * 0.075)
  line(ctx, [[fx, neck[1] + 6], mouth], GLASS, 4)
  if (!dry() && done() > 0 && done() < 1) {
    ctx.fillStyle = PALE
    for (let i = 0; i < 7; i++) {
      const part = (clock * 0.22 + i / 7) % 1
      ctx.beginPath()
      ctx.arc(fx + (mouth[0] - fx) * part, neck[1] + 6 + (mouth[1] - neck[1] - 6) * part, 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const caught = state.mixture === 'alcohol' ? 'rgba(150, 170, 240, 0.6)' : CLEAR
  cup(ctx, bx - s * 0.12, by + s * 0.06, s * 0.24, s * 0.26, dry() ? 0 : 0.8 * done(), caught)
  if (!dry()) drops(ctx, bx, by - s * 0.02, by + s * 0.28, caught)
  flame(ctx, fx, fy + r + 38)
  if (!dry()) write(ctx, `${boiling()} °C`, fx, neck[1] - 10, '#f87171', { size: 15, align: 'center', weight: 700 })
}
/** What the thermometer at the top of the flask shows. */
const boiling = () => (done() <= 0 ? 25 : state.mixture === 'alcohol' && done() <= 0.5 ? 78 : 100)

function drawPaper(ctx: CanvasRenderingContext2D, cx: number, top: number, s: number): void {
  const [wide, tall] = [s * 0.42, s * 0.92]
  cup(ctx, cx - wide / 2, top, wide, tall, 0.1, dry() ? 'rgba(0, 0, 0, 0)' : CLEAR)
  const [px, pw] = [cx - wide * 0.3, wide * 0.6]
  const [foot, head] = [top + tall * 0.95, top + tall * 0.04]
  ctx.fillStyle = raw('rgba(240, 238, 228, 0.95)')
  ctx.fillRect(px, head, pw, foot - head)
  // The start line is above the water; 10 cm further up the water stops.
  const base = top + tall * 0.83
  const cm = (base - head - 10) / PAPER
  const front = base - PAPER * cm * done()
  ctx.fillStyle = raw('rgba(76, 201, 240, 0.3)')
  ctx.fillRect(px, front, pw, foot - front)
  line(ctx, [[px, base], [px + pw, base]], raw('rgba(40, 50, 70, 0.8)'), 1.2)
  line(ctx, [[px, front], [px + pw, front]], raw('rgba(20, 90, 160, 0.9)'), 1.6)
  if (state.mixture === 'ink') {
    for (const { rf, color } of DYES) {
      ctx.fillStyle = raw(color)
      ctx.beginPath()
      ctx.ellipse(cx, base - PAPER * cm * done() * rf, 9 + 5 * done(), 5 + 5 * done(), 0, 0, Math.PI * 2)
      ctx.fill()
      if (done() > 0.25) write(ctx, `${(PAPER * done() * rf).toFixed(1)} cm`, cx + wide / 2 + 10, base - PAPER * cm * done() * rf + 5, color, { size: 13 })
    }
    if (done() > 0.25) write(ctx, `${(PAPER * done()).toFixed(1)} cm`, cx - wide / 2 - 10, front + 5, '#4cc9f0', { size: 13, align: 'right' })
  } else {
    ctx.fillStyle = 'rgba(90, 100, 120, 0.35)'
    ctx.beginPath()
    ctx.arc(cx, base, 9, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawMagnet(ctx: CanvasRenderingContext2D, cx: number, top: number, s: number): void {
  const bed = top + s * 0.86
  const lift = dry() ? Math.min(1, done() * 1.25) : 0
  const my = top + s * 0.14
  if (dry()) {
    grains(ctx, cx - s * 0.3, bed, s * 0.6, s * 0.12, 150, SAND, 3)
    const count = 80
    ctx.fillStyle = '#6d7787'
    for (let i = 0; i < count; i++) {
      const [across, up] = [scatter(i, 3), scatter(i, 4)]
      const from = [cx - s * 0.27 + across * s * 0.54, bed - up * s * 0.08]
      const to = [cx + (i % 2 ? 1 : -1) * s * (0.07 + 0.045 * scatter(i, 5)), my + s * 0.24 + up * s * 0.06]
      const part = Math.max(0, Math.min(1, lift * 1.6 - across * 0.6))
      ctx.beginPath()
      ctx.arc(from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part, 2.8, 0, Math.PI * 2)
      ctx.fill()
    }
    line(ctx, [[cx - s * 0.36, bed + 5], [cx + s * 0.36, bed + 5]])
  } else {
    cup(ctx, cx - s * 0.2, top + s * 0.5, s * 0.4, s * 0.4, 0.7, liquid())
    if (state.mixture === 'sand') grains(ctx, cx - s * 0.17, top + s * 0.89, s * 0.34, s * 0.06, 60, SAND)
  }
  // Horseshoe magnet.
  ctx.lineWidth = s * 0.07
  ctx.strokeStyle = '#f87171'
  ctx.beginPath()
  ctx.arc(cx, my + s * 0.08, s * 0.1, Math.PI, 0)
  ctx.stroke()
  line(ctx, [[cx - s * 0.1, my + s * 0.08], [cx - s * 0.1, my + s * 0.17]], '#f87171', s * 0.07)
  line(ctx, [[cx + s * 0.1, my + s * 0.08], [cx + s * 0.1, my + s * 0.17]], '#f87171', s * 0.07)
  for (const side of [-1, 1]) line(ctx, [[cx + side * s * 0.1, my + s * 0.17], [cx + side * s * 0.1, my + s * 0.23]], PALE, s * 0.07)
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 60 : 30
  const s = Math.min(h - top - 78, w * 0.62)
  const args = [ctx, w / 2, top, s] as const
  if (state.method === 'filter') drawFilter(...args)
  else if (state.method === 'evaporate') drawEvaporate(...args)
  else if (state.method === 'distil') drawDistil(...args, w)
  else if (state.method === 'paper') drawPaper(...args)
  else drawMagnet(...args)

  const [works, en, hi] = result()
  const color = ['#f87171', '#f7b267', '#4ade80'][works]
  write(ctx, `${works === 2 ? '✓' : works ? '~' : '✗'} ${L(en, hi)}`, w / 2, h - 44, color, { size: narrow ? 12.5 : 17, align: 'center', weight: 700, width: w })
  // Progress, to drag.
  slider = { x: w * 0.2, y: h - 18, w: w * 0.6 }
  line(ctx, [[slider.x, slider.y], [slider.x + slider.w, slider.y]], 'rgba(160, 190, 230, 0.35)', 5)
  line(ctx, [[slider.x, slider.y], [slider.x + slider.w * done(), slider.y]], color, 5)
  handle(ctx, slider.x + slider.w * done(), slider.y, color)
  if (challenge && goal !== null) targetBadge(ctx, `${L('Get', 'पाएँ')}: ${L(...GOALS[goal].words)}`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  clock += dt
  if (playing) {
    state.progress = Math.min(100, state.progress + dt * 20)
    if (state.progress === 100) setPlaying(false)
    shell.setValue('progress', Math.round(state.progress))
    update()
  }
  shell.requestDraw()
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const list = (all: Record<string, readonly [string, string]>) => Object.entries(all).map(([value, [en, hi]]) => ({ value, label: L(en, hi) }))
const shell = new SimShell({
  title: t('title.separating-mixtures'),
  subtitle: t('sub.separating-mixtures'),
  selects: [
    { id: 'mixture', label: L('Mixture', 'मिश्रण'), options: list(MIXTURES), value: START.mixture },
    { id: 'method', label: L('Method', 'विधि'), options: list(METHODS), value: START.method },
  ],
  sliders: [{ id: 'progress', label: L('How far it has got', 'कितना हो चुका है'), min: 0, max: 100, step: 1, value: START.progress, format: (v) => `${Math.round(v)} %` }],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.separating-mixtures',
  dragHint: L('Drag the point below the picture', 'चित्र के नीचे का बिंदु खींचें'),
  onInput: (id, value) => {
    if (id === 'progress') {
      setPlaying(false)
      state.progress = Number(value)
    } else {
      Object.assign(state, { [id]: String(value) })
    }
    update()
  },
  grab: (x, y) => (near(x, y, slider.x + slider.w * done(), slider.y, 28) ? 'progress' : null),
  drag: (_, x) => shell.input('progress', ((x - slider.x) / slider.w) * 100),
  onButton: (id) => {
    if (id === 'run') {
      if (!playing && state.progress >= 100) state.progress = 0
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      setPlaying(false)
      Object.assign(state, START)
      for (const key of ['mixture', 'method', 'progress'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || goal === null)) goal = ((goal ?? Math.floor(Math.random() * 6)) + 1 + Math.floor(Math.random() * 5)) % GOALS.length
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { mixture, method, progress } = state
  const part = progress / 100
  const words = (en: string, hi: string) => `\\text{${L(en, hi)}}`
  const water = Math.round(100 * part)
  const lines = {
    filter: dry() ? [words('dry: nothing runs through', 'सूखा: कुछ नहीं निकलता')] : [`${words('through the paper', 'काग़ज़ से निकला')}: ${water}\\ \\text{mL}`],
    evaporate: dry() ? [words('nothing evaporates', 'कुछ वाष्पित नहीं होता')] : [`${words('liquid left', 'बचा द्रव')}: ${100 - water}\\ \\text{mL}`],
    distil: dry() ? [words('nothing boils', 'कुछ नहीं उबलता')] : [`${words('collected', 'इकट्ठा हुआ')}: ${Math.round(85 * part)}\\ \\text{mL}`, `T = ${boiling()}\\ ^\\circ\\text{C}`],
    paper: mixture === 'ink' ? ['R_f = \\dfrac{\\text{' + L('dye', 'रंजक') + '}}{\\text{' + L('water', 'पानी') + '}}', part > 0 ? `\\dfrac{${(PAPER * part * 0.55).toFixed(1)}}{${(PAPER * part).toFixed(1)}} = 0.55` : words('put the paper into the water', 'काग़ज़ को पानी में रखें')] : [words('no coloured spots', 'कोई रंगीन धब्बा नहीं')],
    magnet: [dry() ? `${words('iron collected', 'इकट्ठा लोहा')}: ${Math.round(100 * Math.min(1, part * 1.25))}\\%` : words('nothing is pulled', 'कुछ नहीं खिंचता')],
  }[method]
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  let points = 0
  if (goal !== null && mixture === GOALS[goal].mixture) points = method === GOALS[goal].method ? 60 + Math.round(part * 40) : 30
  // The last few percent are easy to miss with a finger.
  shell.showScore(challenge && goal !== null, points >= 98 ? 100 : Math.min(89, points), !playing)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
