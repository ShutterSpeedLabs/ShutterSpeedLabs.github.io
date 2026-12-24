import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

type Circuit = 'inverting' | 'noninverting' | 'summing' | 'comparator'

const START = { circuit: 'inverting' as Circuit, amplitude: 1, second: 1, rin: 10, rf: 30 }
/** The output cannot go beyond the supply. */
const SUPPLY = 12
const state = { ...START }
let challenge = false
let target: number | null = null

const gain = () => (state.circuit === 'noninverting' ? 1 + state.rf / state.rin : -state.rf / state.rin)
const wave = (time: number) => state.amplitude * Math.sin(time * Math.PI * 2)
const wanted = (v: number) => {
  if (state.circuit === 'comparator') return v > state.second ? SUPPLY : -SUPPLY
  return gain() * (state.circuit === 'summing' ? v + state.second : v)
}
const output = (time: number) => Math.max(-SUPPLY, Math.min(SUPPLY, wanted(wave(time))))
const clipped = () => state.circuit !== 'comparator' && Array.from({ length: 100 }, (_, i) => wanted(wave(i / 100))).some((v) => Math.abs(v) > SUPPLY + 1e-9)

function drawCircuit(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const { circuit, rin, rf, second } = state
  const wire = (...points: [number, number][]) => {
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (const [px, py] of points) ctx.lineTo(px, py)
    ctx.stroke()
  }
  const font = Math.max(11, Math.min(14, w / 22))
  ctx.font = `600 ${font}px system-ui, sans-serif`
  const write = (words: string, px: number, py: number, color: string, align: CanvasTextAlign = 'center') => {
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(words, px, py)
    ctx.textAlign = 'left'
  }
  const resistor = (x1: number, x2: number, py: number, words: string, below = false) => {
    const middle = (x1 + x2) / 2
    wire([x1, py], [middle - 17, py])
    wire([middle + 17, py], [x2, py])
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.lineWidth = 2.5
    ctx.strokeRect(middle - 17, py - 7, 34, 14)
    write(words, middle, below ? py + 21 : py - 13, 'rgba(247, 178, 103, 0.95)')
  }
  const ground = (px: number, py: number) => {
    for (const [i, half] of [10, 6, 2].entries()) wire([px - half, py + i * 4], [px + half, py + i * 4])
  }

  const tall = Math.min(h * 0.44, 92)
  const ax = x + w * 0.52
  const ay = y + h * 0.58
  const tip = ax + tall * 0.95
  const upper = ay - tall * 0.24
  const lower = ay + tall * 0.24
  const end = x + w - 8

  // The minus input is on top, except where the signal itself goes to plus.
  if (circuit === 'inverting' || circuit === 'summing') {
    const node = ax - 22
    resistor(x + 34, node, upper, `${rin} kΩ`)
    wire([node, upper], [ax, upper])
    write(circuit === 'summing' ? 'V₁' : 'Vin', x + 14, upper + 4, '#a78bfa')
    if (circuit === 'summing') {
      resistor(x + 34, node, upper + tall * 0.62, `${rin} kΩ`, true)
      wire([node, upper + tall * 0.62], [node, upper])
      write('V₂', x + 14, upper + tall * 0.62 + 4, '#f472b6')
      write(`${second.toFixed(1)} V`, x + 18, upper + tall * 0.62 + 20, '#f472b6')
    }
    wire([node, upper], [node, y + 24], [node + 6, y + 24])
    resistor(node + 6, tip + 14, y + 24, `${rf} kΩ`)
    wire([tip + 14, y + 24], [tip + 14, ay])
    wire([ax, lower], [ax - 8, lower], [ax - 8, lower + 24])
    ground(ax - 8, lower + 24)
  } else {
    write('Vin', x + 14, (circuit === 'comparator' ? upper : lower) + 4, '#a78bfa')
    if (circuit === 'comparator') {
      wire([x + 30, upper], [ax, upper])
      wire([x + 30, lower], [ax, lower])
      write('V₂', x + 14, lower + 4, '#f472b6')
      write(`${second.toFixed(1)} V`, x + 18, lower + 20, '#f472b6')
    } else {
      const node = ax - 14
      wire([x + 30, lower], [ax, lower])
      wire([ax, upper], [node, upper], [node, y + 24])
      resistor(node, tip + 14, y + 24, `${rf} kΩ`)
      wire([tip + 14, y + 24], [tip + 14, ay])
      resistor(x + 34, node, y + 24, `${rin} kΩ`)
      wire([x + 34, y + 24], [x + 20, y + 24], [x + 20, y + 32])
      ground(x + 20, y + 32)
    }
  }

  ctx.beginPath()
  ctx.moveTo(ax, ay - tall / 2)
  ctx.lineTo(tip, ay)
  ctx.lineTo(ax, ay + tall / 2)
  ctx.closePath()
  ctx.fillStyle = 'rgba(76, 201, 240, 0.16)'
  ctx.fill()
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 2.5
  ctx.stroke()
  const plusOnTop = circuit === 'comparator'
  write(plusOnTop ? '+' : '−', ax + 12, upper + 5, 'rgba(232, 238, 247, 0.95)')
  write(plusOnTop ? '−' : '+', ax + 12, lower + 5, 'rgba(232, 238, 247, 0.95)')
  wire([tip, ay], [end, ay])
  write('Vout', end, ay - 8, '#4cc9f0', 'right')
  write('±12 V', ax + tall * 0.4, ay + tall / 2 + 14, 'rgba(160, 190, 230, 0.9)')
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 48 : 8
  if (narrow) drawCircuit(ctx, Math.max(4, w / 2 - 170), top, Math.min(w - 8, 340), h * 0.44 - 8)
  else drawCircuit(ctx, 12, h * 0.2, w * 0.45, h * 0.6)

  const x = narrow ? 32 : w * 0.45 + 56
  const y = narrow ? top + h * 0.44 + 12 : top + 32
  const limit = 14
  const chart = new Chart(ctx, { x, y, w: w - x - 14, h: h - y - 32 }, { x: [0, 2], y: [-limit, limit], yTicks: [-12, -6, 0, 6, 12], xTicks: [0, 1, 2], xLabel: L('periods of the input', 'इनपुट के आवर्त'), yLabel: 'V' })
  chart.frame()
  for (const level of [-SUPPLY, SUPPLY]) chart.plot(() => level, 'rgba(248, 113, 113, 0.7)', 1.2, [5, 5])
  if (state.circuit === 'summing' || state.circuit === 'comparator') chart.plot(() => state.second, '#f472b6', 2, [4, 4])
  chart.plot(wave, '#a78bfa', 2.2)
  // Many points, so that the steps of the comparator stay upright.
  chart.curve(Array.from({ length: 1001 }, (_, i) => [i / 500, output(i / 500)]), '#4cc9f0', 3.5)
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = '#a78bfa'
  ctx.fillText('Vin', x + 22, y - 7)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText('Vout', x + 54, y - 7)
  if (clipped()) {
    ctx.fillStyle = '#f87171'
    ctx.fillText(L('clipped at the supply', 'आपूर्ति पर कटा हुआ'), x + 94, y - 7)
  }
  if (challenge && target !== null) targetBadge(ctx, `${L('Make the gain', 'लब्धि बनाएँ')} ${target < 0 ? '−' : ''}${Math.abs(target)}`, w)
}

const shell = new SimShell({
  title: t('title.op-amp'),
  subtitle: t('sub.op-amp'),
  selects: [
    {
      id: 'circuit',
      label: L('Circuit', 'परिपथ'),
      options: [
        { value: 'inverting', label: L('Inverting amplifier', 'प्रतीपक प्रवर्धक') },
        { value: 'noninverting', label: L('Non-inverting amplifier', 'अप्रतीपक प्रवर्धक') },
        { value: 'summing', label: L('Summing amplifier', 'योग प्रवर्धक') },
        { value: 'comparator', label: L('Comparator', 'तुलनित्र') },
      ],
      value: START.circuit,
    },
  ],
  sliders: [
    { id: 'amplitude', label: L('Peak of Vin', 'Vin का शिखर'), min: 0.1, max: 5, step: 0.1, value: START.amplitude, format: (v) => `${v.toFixed(1)} V` },
    { id: 'rin', label: L('Input resistor Rin', 'इनपुट प्रतिरोधक Rin'), min: 1, max: 50, step: 1, value: START.rin, format: (v) => `${v} kΩ` },
    { id: 'rf', label: L('Feedback resistor Rf', 'फ़ीडबैक प्रतिरोधक Rf'), min: 1, max: 100, step: 1, value: START.rf, format: (v) => `${v} kΩ` },
    { id: 'second', label: L('Second voltage V₂', 'दूसरा विभवांतर V₂'), min: -5, max: 5, step: 0.5, value: START.second, format: (v) => `${v.toFixed(1)} V` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.op-amp',
  onInput: (id, value) => {
    if (id === 'circuit') state.circuit = value as Circuit
    else state[id as 'amplitude' | 'second' | 'rin' | 'rf'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['circuit', 'amplitude', 'second', 'rin', 'rf'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = (2 + Math.floor(Math.random() * 9)) * (Math.random() < 0.5 ? -1 : 1)
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { circuit, rin, rf } = state
  const value = Number(gain().toFixed(2))
  const lines = {
    inverting: [`\\text{${L('gain', 'लब्धि')}} = -\\dfrac{R_f}{R_{in}} = -\\dfrac{${rf}}{${rin}} = ${value}`],
    noninverting: [`\\text{${L('gain', 'लब्धि')}} = 1 + \\dfrac{R_f}{R_{in}} = ${value}`],
    summing: [`V_{out} = -\\dfrac{R_f}{R_{in}}(V_1 + V_2)`, `\\text{${L('gain', 'लब्धि')}} = ${value}`],
    comparator: [`V_{in} > V_2 \\Rightarrow +12\\ \\text{V}`, `V_{in} < V_2 \\Rightarrow -12\\ \\text{V}`],
  }[circuit]
  const peak = Math.max(...Array.from({ length: 101 }, (_, i) => Math.abs(output(i / 100))))
  if (circuit !== 'comparator') lines.push(`\\text{${L('peak of', 'शिखर')}}\\ V_{out} = ${peak.toFixed(1)}\\ \\text{V}`)
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  let points = 0
  if (target !== null && circuit !== 'comparator' && Math.sign(gain()) === Math.sign(target)) {
    const off = Math.abs(gain() - target) / Math.abs(target)
    points = off < 0.03 ? 100 : Math.max(10, Math.round(88 - off * 60))
  }
  shell.showScore(challenge && target !== null, points)
  shell.requestDraw()
}

update()
