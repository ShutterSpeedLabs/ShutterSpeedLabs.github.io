import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { scatter, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

type Kind = 'mitosis' | 'meiosis'
const START = { kind: 'mitosis' as Kind, crossing: 'yes', pairs: 2, stage: 2 }
const state = { ...START }
let challenge = false
let goal: number | null = null
/** The picture moves smoothly from stage to stage. */
let shown = START.stage
let lastTime = 0

const STAGES: Record<Kind, [string, string][]> = {
  mitosis: [
    ['Interphase: the DNA is copied', 'अंतरावस्था: DNA की प्रतिलिपि बनती है'],
    ['Prophase: chromosomes become visible', 'पूर्वावस्था: गुणसूत्र दिखने लगते हैं'],
    ['Metaphase: they line up in the middle', 'मध्यावस्था: वे बीच में पंक्ति बनाते हैं'],
    ['Anaphase: the copies are pulled apart', 'पश्चावस्था: प्रतियाँ अलग खिंचती हैं'],
    ['Telophase: two new nuclei form', 'अंत्यावस्था: दो नए केंद्रक बनते हैं'],
    ['Two equal cells', 'दो समान कोशिकाएँ'],
  ],
  meiosis: [
    ['Interphase: the DNA is copied', 'अंतरावस्था: DNA की प्रतिलिपि बनती है'],
    ['Prophase I: partners pair up', 'पूर्वावस्था I: साथी जोड़ी बनाते हैं'],
    ['Metaphase I: the pairs line up', 'मध्यावस्था I: जोड़ियाँ पंक्ति बनाती हैं'],
    ['Anaphase I: partners are pulled apart', 'पश्चावस्था I: साथी अलग खिंचते हैं'],
    ['Two cells with half the chromosomes', 'आधे गुणसूत्रों वाली दो कोशिकाएँ'],
    ['Metaphase II: they line up again', 'मध्यावस्था II: वे फिर पंक्ति बनाते हैं'],
    ['Anaphase II: the copies are pulled apart', 'पश्चावस्था II: प्रतियाँ अलग खिंचती हैं'],
    ['Four different cells', 'चार अलग-अलग कोशिकाएँ'],
  ],
}
const GOALS: { kind: Kind; stage: number; words: [string, string] }[] = [
  { kind: 'mitosis', stage: 2, words: ['single chromosomes in one line', 'एक पंक्ति में अकेले गुणसूत्र'] },
  { kind: 'mitosis', stage: 3, words: ['copies pulled apart in one cell', 'एक कोशिका में प्रतियाँ अलग खिंचती हुईं'] },
  { kind: 'mitosis', stage: 5, words: ['two equal cells', 'दो समान कोशिकाएँ'] },
  { kind: 'meiosis', stage: 1, words: ['partners swap pieces', 'साथी टुकड़े बदलते हैं'] },
  { kind: 'meiosis', stage: 2, words: ['pairs side by side in the middle', 'बीच में साथ-साथ जोड़ियाँ'] },
  { kind: 'meiosis', stage: 3, words: ['partners pulled apart', 'साथी अलग खिंचते हुए'] },
  { kind: 'meiosis', stage: 7, words: ['four cells with half the chromosomes', 'आधे गुणसूत्रों वाली चार कोशिकाएँ'] },
]
const last = () => STAGES[state.kind].length - 1
const MOTHER = '#4cc9f0'
const FATHER = '#f7b267'

/** How many cells there are, and how many chromosomes one of them has. */
function counts(): { cells: number; each: number } {
  const n = state.pairs
  if (state.kind === 'mitosis') return [{ cells: 1, each: 2 * n }, { cells: 1, each: 2 * n }, { cells: 1, each: 2 * n }, { cells: 1, each: 4 * n }, { cells: 1, each: 4 * n }, { cells: 2, each: 2 * n }][state.stage]
  return [{ cells: 1, each: 2 * n }, { cells: 1, each: 2 * n }, { cells: 1, each: 2 * n }, { cells: 1, each: 2 * n }, { cells: 2, each: n }, { cells: 2, each: n }, { cells: 2, each: 2 * n }, { cells: 4, each: n }][state.stage]
}

interface Place {
  x: number
  y: number
  /** How far the arms bend to one side, and how far the whole chromosome is turned. */
  bend: number
  turn: number
}
const LONG = [0.34, 0.26, 0.2, 0.16]
/** With more pairs everything is drawn smaller, so that they all fit in one line. */
const SMALLER = [1, 0.92, 0.62, 0.47]

/** Where one copy of one chromosome is at a stage. The cell is about 2 wide and 1.6 high. */
function place(kind: Kind, stage: number, pair: number, parent: 0 | 1, copy: 0 | 1): Place {
  const n = state.pairs
  const index = pair * 2 + parent
  const own = copy ? 0.34 : -0.34
  const loose = { x: Math.cos(index * 2.4 + 0.5) * 0.36, y: Math.sin(index * 2.4 + 0.5) * 0.34, bend: own, turn: scatter(index) * 2 - 1 }
  const row = (i: number, of: number, high: number) => ((i + 0.5) / of - 0.5) * high
  const side = copy ? 1 : -1
  if (kind === 'mitosis') {
    const y = row(index, 2 * n, 1.42)
    if (stage <= 1) return loose
    if (stage === 2) return { x: 0, y, bend: own, turn: 0 }
    if (stage === 3) return { x: side * 0.48, y: y * 0.8, bend: -side * 0.8, turn: 0 }
    if (stage === 4) return { x: side * 0.6, y: y * 0.55, bend: -side * 0.7, turn: 0 }
    return { x: side * 0.66 + Math.cos(index * 2.4) * 0.2, y: Math.sin(index * 2.4) * 0.24, bend: 0.2, turn: scatter(index) * 2 - 1 }
  }
  // Which way round a pair lies is chance; here every second one is turned.
  const way = (parent === 0) === (pair % 2 === 0) ? -1 : 1
  const y = row(pair, n, 1.15)
  if (stage === 0) return loose
  if (stage === 1) return { x: Math.cos(pair * 2.4 + 0.6) * 0.36 + (parent ? 0.07 : -0.07), y: Math.sin(pair * 2.4 + 0.6) * 0.34, bend: own * 0.6, turn: 0 }
  if (stage === 2) return { x: way * 0.13, y, bend: own * 0.7, turn: 0 }
  if (stage === 3) return { x: way * 0.55, y: y * 0.8, bend: own * 0.7 - way * 0.3, turn: 0 }
  const across = row(pair, n, 0.72)
  if (stage === 4) return { x: way * 0.66 + Math.cos(pair * 2.6) * 0.18, y: Math.sin(pair * 2.6) * 0.2, bend: own, turn: 0.5 }
  if (stage === 5) return { x: way * 0.66 + across, y: 0, bend: own, turn: Math.PI / 2 }
  if (stage === 6) return { x: way * 0.66 + across * 0.85, y: side * 0.36, bend: -side * 0.8, turn: Math.PI / 2 }
  return { x: way * 0.66 + across * 0.62, y: side * 0.5, bend: 0.25, turn: 0.2 }
}

/** Centres and half sizes of the cells. Those that have not split yet lie on top of each other. */
function cells(kind: Kind, stage: number): { x: number; y: number; rx: number; ry: number }[] {
  if (kind === 'mitosis') {
    const [x, rx, ry] = [[0, 1, 0.8], [0, 1, 0.8], [0, 1, 0.8], [0.12, 0.98, 0.78], [0.44, 0.68, 0.66], [0.66, 0.58, 0.6]][stage]
    return [-1, 1].map((s) => ({ x: s * x, y: 0, rx, ry }))
  }
  const [x, y, rx, ry] = [[0, 0, 1, 0.8], [0, 0, 1, 0.8], [0, 0, 1, 0.8], [0.12, 0, 0.98, 0.78], [0.66, 0, 0.58, 0.6], [0.66, 0, 0.58, 0.62], [0.66, 0.1, 0.56, 0.6], [0.66, 0.48, 0.46, 0.4]][stage]
  return [-1, 1].flatMap((a) => [-1, 1].map((b) => ({ x: a * x, y: b * y, rx, ry })))
}

const mixed = <T extends object>(a: T, b: T, part: number): T =>
  Object.fromEntries(Object.entries(a).map(([key, value]) => [key, value + ((b as Record<string, number>)[key] - value) * part])) as T

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 52 : 14
  const unit = Math.min((w - 24) / 2.56, (h - top - 74) / 1.84)
  const [cx, cy] = [w / 2, top + (h - top - 66) / 2]
  const from = Math.min(last(), Math.floor(shown))
  const to = Math.min(last(), from + 1)
  const part = shown - from
  const { kind, pairs: n } = state

  // Cells: all outlines first, then all insides, so that cells which are still one look like one.
  const bodies = cells(kind, from).map((cell, i) => mixed(cell, cells(kind, to)[i], part))
  for (const pass of ['line', 'fill']) {
    for (const { x, y, rx, ry } of bodies) {
      ctx.beginPath()
      ctx.ellipse(cx + x * unit, cy + y * unit, rx * unit, ry * unit, 0, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)'
      ctx.lineWidth = 7
      if (pass === 'line') ctx.stroke()
      ctx.fillStyle = '#10233c'
      if (pass === 'fill') ctx.fill()
    }
  }

  const packed = Math.min(1, shown)
  const nucleus = Math.max(0, 1 - shown * 0.75)
  if (nucleus > 0) {
    ctx.strokeStyle = `rgba(167, 139, 250, ${nucleus})`
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(cx, cy, unit * 0.62, 0, Math.PI * 2)
    ctx.stroke()
  }
  const closing = Math.max(0, Math.min(1, shown - last() + 1))
  if (closing > 0) {
    ctx.strokeStyle = `rgba(167, 139, 250, ${closing * 0.9})`
    ctx.lineWidth = 2
    for (const { x, y, rx, ry } of bodies) {
      ctx.beginPath()
      ctx.arc(cx + x * unit, cy + y * unit, Math.min(rx, ry) * 0.76 * unit, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  const all: (Place & { pair: number; parent: 0 | 1; copy: 0 | 1 })[] = []
  for (let pair = 0; pair < state.pairs; pair++) {
    for (const parent of [0, 1] as const) {
      for (const copy of [0, 1] as const) all.push({ ...mixed(place(kind, from, pair, parent, copy), place(kind, to, pair, parent, copy), part), pair, parent, copy })
    }
  }

  // Threads that pull: from the two ends of each dividing cell.
  const pulling = (middle: number) => Math.max(0, 1 - Math.abs(shown - middle) / 1.3)
  const first = pulling(2.5)
  const second = kind === 'meiosis' ? pulling(5.6) : 0
  ctx.lineWidth = 1.2
  for (const one of all) {
    if (first > 0) {
      ctx.strokeStyle = `rgba(160, 190, 230, ${first * 0.55})`
      const ends = kind === 'mitosis' ? [one.copy ? 1 : -1] : [Math.sign(place(kind, 3, one.pair, one.parent, one.copy).x)]
      for (const end of ends) {
        ctx.beginPath()
        ctx.moveTo(cx + end * unit * 0.95, cy)
        ctx.lineTo(cx + one.x * unit, cy + one.y * unit)
        ctx.stroke()
      }
    }
    if (second > 0) {
      ctx.strokeStyle = `rgba(160, 190, 230, ${second * 0.55})`
      ctx.beginPath()
      ctx.moveTo(cx + Math.sign(one.x) * unit * 0.66, cy + (one.copy ? 1 : -1) * unit * 0.6)
      ctx.lineTo(cx + one.x * unit, cy + one.y * unit)
      ctx.stroke()
    }
  }

  if (packed < 1) {
    // Before the division the DNA is a loose tangle.
    ctx.lineWidth = 2
    for (let i = 0; i < state.pairs * 2; i++) {
      ctx.strokeStyle = i % 2 ? `rgba(247, 178, 103, ${1 - packed})` : `rgba(76, 201, 240, ${1 - packed})`
      ctx.beginPath()
      for (let j = 0; j <= 60; j++) {
        const a = j * 0.33 + i * 1.7
        const r = 0.5 * unit * (0.35 + 0.6 * Math.abs(Math.sin(j * 0.21 + i)))
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a * 1.3 + i) * r)
      }
      ctx.stroke()
    }
  }

  const swap = kind === 'meiosis' && state.crossing === 'yes' && shown >= 0.9
  ctx.lineCap = 'round'
  for (const { x, y, bend, turn, pair, parent, copy } of all) {
    const long = LONG[pair] * SMALLER[state.pairs - 1] * unit
    const [own, partner] = parent ? [FATHER, MOTHER] : [MOTHER, FATHER]
    ctx.save()
    ctx.globalAlpha = packed
    ctx.translate(cx + x * unit, cy + y * unit)
    ctx.rotate(turn)
    ctx.lineWidth = Math.max(3.5, unit * (n > 2 ? 0.042 : 0.055))
    for (const arm of [-1, 1]) {
      const length = long * (arm < 0 ? 0.62 : 0.5)
      const tip = [bend * length * 1.1, arm * length] as const
      ctx.strokeStyle = own
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(tip[0] * 0.35, tip[1] * 0.6, ...tip)
      ctx.stroke()
      // The two inner copies of a pair have swapped the ends of their long arms.
      if (swap && arm < 0 && copy !== parent) {
        ctx.strokeStyle = partner
        ctx.beginPath()
        ctx.moveTo(tip[0] * 0.62, tip[1] * 0.72)
        ctx.lineTo(...tip)
        ctx.stroke()
      }
    }
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.beginPath()
    ctx.arc(0, 0, Math.max(2.5, unit * 0.022), 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.lineCap = 'butt'

  const name = L(...STAGES[kind][state.stage])
  write(ctx, name, w / 2, h - 34, 'rgba(232, 238, 247, 0.95)', { size: narrow ? 14 : 18, align: 'center', weight: 700, width: w })
  const each = (w * 0.5) / last()
  for (let i = 0; i <= last(); i++) {
    ctx.fillStyle = i === state.stage ? '#4ade80' : i < state.stage ? 'rgba(74, 222, 128, 0.45)' : 'rgba(160, 190, 230, 0.35)'
    ctx.beginPath()
    ctx.arc(w * 0.25 + i * each, h - 14, i === state.stage ? 7 : 5, 0, Math.PI * 2)
    ctx.fill()
  }
  if (challenge && goal !== null) targetBadge(ctx, `${L('Show', 'दिखाएँ')}: ${L(...GOALS[goal].words)}`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (shown !== state.stage) {
    const step = dt * Math.max(0.9, Math.abs(state.stage - shown) * 1.2)
    shown = Math.abs(state.stage - shown) <= step ? state.stage : shown + Math.sign(state.stage - shown) * step
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.cell-division'),
  subtitle: t('sub.cell-division'),
  selects: [
    {
      id: 'kind',
      label: L('Division', 'विभाजन'),
      options: [
        { value: 'mitosis', label: L('Mitosis: for growth and repair', 'समसूत्री विभाजन: वृद्धि और मरम्मत') },
        { value: 'meiosis', label: L('Meiosis: for egg and sperm cells', 'अर्धसूत्री विभाजन: अंड और शुक्राणु') },
      ],
      value: START.kind,
    },
    { id: 'crossing', label: L('Partners swap pieces (meiosis)', 'साथी टुकड़े बदलते हैं (अर्धसूत्री)'), options: [{ value: 'yes', label: L('Yes', 'हाँ') }, { value: 'no', label: L('No', 'नहीं') }], value: START.crossing },
  ],
  sliders: [
    { id: 'stage', label: L('Stage', 'अवस्था'), min: 1, max: 8, step: 1, value: START.stage + 1 },
    { id: 'pairs', label: L('Pairs of chromosomes', 'गुणसूत्रों की जोड़ियाँ'), min: 1, max: 4, step: 1, value: START.pairs },
  ],
  buttons: [
    { id: 'next', label: L('Next stage', 'अगली अवस्था'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.cell-division',
  onInput: (id, value) => {
    if (id === 'kind') {
      state.kind = value as Kind
      limitStage()
      shown = state.stage
    } else if (id === 'crossing') state.crossing = String(value)
    else if (id === 'stage') state.stage = Number(value) - 1
    else state.pairs = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'next') {
      if (state.stage === last()) shown = 0
      shell.input('stage', state.stage === last() ? 1 : state.stage + 2)
      return
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      limitStage()
      state.stage = shown = START.stage
      for (const key of ['kind', 'crossing', 'pairs'] as const) shell.setValue(key, START[key])
      shell.setValue('stage', START.stage + 1)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || goal === null)) {
        const open = GOALS.map((_, i) => i).filter((i) => i !== goal && !(GOALS[i].kind === state.kind && GOALS[i].stage === state.stage))
        goal = open[Math.floor(Math.random() * open.length)]
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

/** Meiosis has two more stages than mitosis. On the slider they are counted from 1. */
function limitStage(): void {
  shell.setSliderBounds('stage', 1, last() + 1)
  state.stage = Number(shell.values.stage) - 1
}

function update(): void {
  const { cells: many, each } = counts()
  const n = state.pairs
  const word = (en: string, hi: string) => `\\text{${L(en, hi)}}`
  shell.setEquation(
    `\\begin{gathered} 2n = ${2 * n} \\qquad n = ${n} \\\\ ${many}\\ ${word(many === 1 ? 'cell' : 'cells', many === 1 ? 'कोशिका' : 'कोशिकाएँ')} \\times ${each}\\ ${word(each === 1 ? 'chromosome' : 'chromosomes', 'गुणसूत्र')} \\end{gathered}`,
  )
  let points = 0
  if (goal !== null) {
    const { kind, stage } = GOALS[goal]
    if (kind === state.kind) points = stage === state.stage ? 100 : Math.max(20, 80 - 15 * Math.abs(stage - state.stage))
  }
  shell.showScore(challenge && goal !== null, points)
  shell.requestDraw()
}

limitStage()
update()
requestAnimationFrame(tick)
