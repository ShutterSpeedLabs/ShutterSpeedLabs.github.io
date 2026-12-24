import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { near } from '../../lib/draw'
import { count, run, type Bit, type Circuit, type Pulse } from '../../lib/flipflop'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { circuit: 'counter' as Circuit, bits: 3, first: 1 as Bit, second: 0 as Bit, pulses: 0 }
const LONGEST = 64
const state = { ...START }
let history: Pulse[] = []
let states = solve()
let challenge = false
let target: Bit[] | null = null
/** Where the switches are drawn, so that they can be tapped. */
let switches: { id: 'first' | 'second'; x: number; y: number }[] = []

function solve(): Bit[][] {
  return run(state.circuit, state.bits, history)
}
const COLORS = ['#4ade80', '#f7b267', '#a78bfa', '#f472b6']

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 48 : 14
  const q = states[states.length - 1]
  const names = { d: ['D'], jk: ['J', 'K'], counter: [L('count', 'गिनें')], shift: [L('data', 'डेटा')] }[state.circuit]

  // The flip-flops in a row, with the switches on the left and a lamp on every output.
  const left = narrow ? 58 : 92
  const each = Math.min(narrow ? 100 : 210, (w - left - 16) / q.length)
  const wide = Math.min(each * 0.66, narrow ? 58 : 104)
  const tall = narrow ? 58 : 84
  const y = top + (narrow ? 38 : 46)
  const text = (words: string, x: number, py: number, color: string, size = narrow ? 12 : 14, align: CanvasTextAlign = 'center') => {
    ctx.font = `700 ${size}px system-ui, sans-serif`
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(words, x, py)
    ctx.textAlign = 'left'
  }
  const line = (...points: [number, number][]) => {
    ctx.beginPath()
    for (const [px, py] of points) ctx.lineTo(px, py)
    ctx.stroke()
  }
  switches = names.map((_, i) => ({ id: i ? 'second' : 'first', x: (narrow ? 26 : 40) + (names.length - 1) * 8, y: y + tall * (names.length === 1 ? 0.3 : i ? 0.78 : 0.24) }))
  switches.forEach((at, i) => {
    const on = state[at.id] === 1
    ctx.strokeStyle = on ? '#4cc9f0' : 'rgba(160, 190, 230, 0.6)'
    ctx.lineWidth = on ? 3 : 2
    line([at.x + 17, at.y], [left, at.y])
    ctx.fillStyle = on ? '#4cc9f0' : 'rgba(160, 190, 230, 0.2)'
    ctx.beginPath()
    ctx.roundRect(at.x - 17, at.y - 14, 34, 28, 8)
    ctx.fill()
    ctx.stroke()
    text(on ? '1' : '0', at.x, at.y + 5, on ? '#07111f' : 'rgba(232, 238, 247, 0.95)', 15)
    if (names.length === 1) text(names[i], at.x, at.y - 20, 'rgba(232, 238, 247, 0.95)', 12)
    else text(names[i], at.x - 26, at.y + 5, 'rgba(232, 238, 247, 0.95)', 13)
  })
  // One clock wire goes to all of them at once.
  const rail = y + tall + 14
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.6)'
  ctx.lineWidth = 2
  line([left - 14, rail], [left + (q.length - 1) * each + wide / 2, rail])
  text('CLK', left - 18, rail + 4, 'rgba(232, 238, 247, 0.9)', 12, 'right')
  q.forEach((bit, i) => {
    const x = left + i * each
    ctx.strokeStyle = 'rgba(232, 238, 247, 0.6)'
    ctx.lineWidth = 2
    line([x + wide / 2, rail], [x + wide / 2, y + tall])
    ctx.fillStyle = 'rgba(160, 190, 230, 0.14)'
    ctx.strokeStyle = COLORS[i]
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.rect(x, y, wide, tall)
    ctx.fill()
    ctx.stroke()
    line([x + wide / 2 - 8, y + tall], [x + wide / 2, y + tall - 11], [x + wide / 2 + 8, y + tall])
    text(state.circuit === 'jk' ? 'JK' : state.circuit === 'counter' ? 'T' : 'D', x + wide / 2, y + tall * 0.5 + 4, 'rgba(232, 238, 247, 0.95)', narrow ? 15 : 20)
    ctx.strokeStyle = bit ? COLORS[i] : 'rgba(160, 190, 230, 0.6)'
    ctx.lineWidth = bit ? 3 : 2
    const exit = y + tall * 0.3
    if (i < q.length - 1) line([x + wide, exit], [x + each, exit])
    else line([x + wide, exit], [x + wide + 14, exit])
    ctx.fillStyle = bit ? COLORS[i] : 'rgba(160, 190, 230, 0.2)'
    ctx.beginPath()
    ctx.arc(x + wide / 2, y - 17, 10, 0, Math.PI * 2)
    ctx.fill()
    text(String(bit), x + wide / 2, y - 12, bit ? '#07111f' : 'rgba(232, 238, 247, 0.95)', 13)
    text(`Q${'₀₁₂₃'[i]}`, x + wide / 2 + 14, y - 12, COLORS[i], 13, 'left')
  })

  // Timing diagram of the latest pulses. The inputs change between two edges, the outputs at the edge.
  const rows = [
    { name: 'CLK', color: 'rgba(232, 238, 247, 0.9)', at: (_: number, half: number) => half },
    ...names.map((label, i) => ({ name: label, color: '#4cc9f0', at: (n: number, half: number) => (history[half ? n - 1 : n] ?? [state.first, state.second])[i] })),
    ...q.map((_, i) => ({ name: `Q${'₀₁₂₃'[i]}`, color: COLORS[i], at: (n: number) => states[Math.min(n, states.length - 1)][i] })),
  ]
  const shown = Math.max(8, Math.min(narrow ? 8 : 14, history.length + 1))
  const from = Math.max(0, history.length - shown)
  const gx = narrow ? 44 : 66
  const gw = w - gx - 10
  const gy = rail + (narrow ? 22 : 28)
  const step = Math.min(44, (h - gy - 22) / rows.length)
  const X = (n: number) => gx + ((n - from) / (shown + 0.5)) * gw
  for (let n = Math.max(1, from); n <= Math.min(history.length, from + shown); n++) {
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.25)'
    ctx.lineWidth = 1
    line([X(n), gy], [X(n), gy + rows.length * step])
    text(String(n), X(n), gy + rows.length * step + 13, 'rgba(160, 190, 230, 0.9)', 11)
  }
  rows.forEach(({ name, color, at }, r) => {
    const low = gy + (r + 0.86) * step
    const high = gy + (r + 0.24) * step
    text(name, gx - 8, low - 2, color, 12, 'right')
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    ctx.beginPath()
    // Every pulse has two halves: clock high from n to n + ½, clock low from n + ½ to the next edge.
    for (let n = from; n <= history.length; n++) {
      for (const half of n === 0 ? [0] : [1, 0]) {
        const level = at(n, half) ? high : low
        ctx.lineTo(X(half ? n : n + (n === 0 ? 0 : 0.5)), level)
        ctx.lineTo(X(half || n === 0 ? n + 0.5 : n + 1), level)
        if (n === 0) ctx.lineTo(X(1), level)
        if (n === history.length && half) break
      }
    }
    ctx.stroke()
  })
  if (challenge && target) targetBadge(ctx, `${L('Load', 'भरें')} Q₀Q₁Q₂Q₃ = ${target.join('')}`, w)
}

/** New pulses take the inputs as they are now; older ones keep what they had. */
function pulseTo(pulses: number): void {
  while (history.length < pulses) history.push([state.first, state.second])
  history.length = pulses
}

const shell = new SimShell({
  title: t('title.flip-flops'),
  subtitle: t('sub.flip-flops'),
  selects: [
    {
      id: 'circuit',
      label: L('Circuit', 'परिपथ'),
      options: [
        { value: 'd', label: L('D flip-flop: one bit of memory', 'D फ़्लिप-फ़्लॉप: एक बिट की स्मृति') },
        { value: 'jk', label: L('JK flip-flop', 'JK फ़्लिप-फ़्लॉप') },
        { value: 'counter', label: L('Binary counter', 'बाइनरी गणक') },
        { value: 'shift', label: L('Shift register', 'शिफ़्ट रजिस्टर') },
      ],
      value: START.circuit,
    },
  ],
  sliders: [
    { id: 'bits', label: L('Flip-flops in a row (counter, register)', 'एक पंक्ति में फ़्लिप-फ़्लॉप (गणक, रजिस्टर)'), min: 2, max: 4, step: 1, value: START.bits },
    { id: 'first', label: L('First input: D, J, count or data', 'पहला इनपुट: D, J, गिनें या डेटा'), min: 0, max: 1, step: 1, value: START.first },
    { id: 'second', label: L('Second input: K', 'दूसरा इनपुट: K'), min: 0, max: 1, step: 1, value: START.second },
    { id: 'pulses', label: L('Clock pulses so far', 'अब तक घड़ी के स्पंद'), min: 0, max: LONGEST, step: 1, value: START.pulses },
  ],
  buttons: [
    { id: 'pulse', label: L('Clock pulse', 'घड़ी का स्पंद'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.flip-flops',
  dragHint: L('Tap a switch in the picture to change it', 'बदलने के लिए चित्र में स्विच को छुएँ'),
  onInput: (id, value) => {
    if (id === 'circuit') {
      // Another circuit starts again from zero.
      state.circuit = value as Circuit
      pulseTo(0)
      shell.setValue('pulses', 0)
    }
    else if (id === 'bits') state.bits = Number(value)
    else if (id === 'pulses') pulseTo(Number(value))
    else state[id as 'first' | 'second'] = Number(value) as Bit
    update()
  },
  grab: (x, y) => switches.find((at) => near(x, y, at.x, at.y, 24))?.id ?? null,
  drag: (id, _x, _y, start) => {
    if (start) shell.input(id, 1 - state[id as 'first' | 'second'])
  },
  onButton: (id) => {
    if (id === 'pulse') {
      // After the longest record a new one begins.
      shell.input('pulses', history.length >= LONGEST ? 0 : history.length + 1)
      return
    }
    if (id === 'reset') {
      challenge = false
      set(START)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const before = target?.join('')
        // Patterns with at least two changes: the others need no thought.
        const good = Array.from({ length: 16 }, (_, n) => n.toString(2).padStart(4, '0')).filter((p) => [1, 2, 3].filter((i) => p[i] !== p[i - 1]).length >= 2 && p !== before)
        target = [...good[Math.floor(Math.random() * good.length)]].map(Number) as Bit[]
      }
      if (challenge) set({ circuit: 'shift', bits: 4, first: 0, second: 0, pulses: 0 })
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function set(values: typeof START): void {
  Object.assign(state, values)
  history = []
  pulseTo(values.pulses)
  for (const key of ['circuit', 'bits', 'first', 'second', 'pulses'] as const) shell.setValue(key, values[key])
}

function update(): void {
  states = solve()
  const q = states[states.length - 1]
  const { circuit, first, second } = state
  const lines = {
    d: [`Q = ${q[0]}`, `\\text{${L('next edge', 'अगला किनारा')}}: Q \\to D = ${first}`],
    jk: [`Q = ${q[0]}`, `J = ${first},\\ K = ${second}: \\text{${[[L('hold', 'वही रहे'), L('reset to 0', '0 करें')], [L('set to 1', '1 करें'), L('toggle', 'पलटें')]][first][second]}}`],
    counter: [`${q.map((_, i) => `Q_${q.length - 1 - i}`).join('')} = ${[...q].reverse().join('')}_2 = ${count(q)}`, `\\text{${L('counts from 0 to', '0 से गिनती, अंत')}}\\ 2^{${q.length}} - 1 = ${2 ** q.length - 1}`],
    shift: [`${q.map((_, i) => `Q_${i}`).join('')} = ${q.join('')}`, `\\text{${L('next edge: all move one place', 'अगला किनारा: सब एक स्थान आगे')}}`],
  }[circuit]
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const right = target && circuit === 'shift' && q.length === 4 ? q.filter((bit, i) => bit === target![i]).length : 0
  shell.showScore(challenge && target !== null, history.length ? (right === 4 ? 100 : right * 20) : 0)
  shell.requestDraw()
}

update()
