import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

type Gate = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR'

const GATES: Gate[] = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR']
const state = { gate: 'AND' as Gate, a: 1, b: 0 }
let challenge = false
let targetGate: Gate | null = null
let switches: { id: 'a' | 'b'; x: number; y: number }[] = []

function evaluate(gate: Gate, a: number, b: number): number {
  const A = a === 1
  const B = b === 1
  switch (gate) {
    case 'AND': return A && B ? 1 : 0
    case 'OR': return A || B ? 1 : 0
    case 'NOT': return A ? 0 : 1
    case 'NAND': return A && B ? 0 : 1
    case 'NOR': return A || B ? 0 : 1
    case 'XOR': return A !== B ? 1 : 0
    case 'XNOR': return A === B ? 1 : 0
  }
}

/** The outline each gate shares with its non-inverted partner. */
const BODY: Record<Gate, 'AND' | 'OR' | 'XOR' | 'NOT'> = {
  AND: 'AND',
  NAND: 'AND',
  OR: 'OR',
  NOR: 'OR',
  XOR: 'XOR',
  XNOR: 'XOR',
  NOT: 'NOT',
}

function gateBody(ctx: CanvasRenderingContext2D, x: number, y: number, gate: Gate): number {
  const base = BODY[gate]
  const height = 80
  ctx.beginPath()
  if (base === 'AND') {
    ctx.moveTo(x, y - height / 2)
    ctx.lineTo(x + 34, y - height / 2)
    ctx.arc(x + 34, y, height / 2, -Math.PI / 2, Math.PI / 2)
    ctx.lineTo(x, y + height / 2)
    ctx.closePath()
  } else if (base === 'OR' || base === 'XOR') {
    ctx.moveTo(x, y - height / 2)
    ctx.quadraticCurveTo(x + 50, y - height / 2, x + 86, y)
    ctx.quadraticCurveTo(x + 50, y + height / 2, x, y + height / 2)
    ctx.quadraticCurveTo(x + 26, y, x, y - height / 2)
  } else {
    ctx.moveTo(x, y - height / 2)
    ctx.lineTo(x + 72, y)
    ctx.lineTo(x, y + height / 2)
    ctx.closePath()
  }
  ctx.fillStyle = 'rgba(76, 201, 240, 0.12)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.9)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  if (base === 'XOR') {
    ctx.beginPath()
    ctx.moveTo(x - 10, y - height / 2)
    ctx.quadraticCurveTo(x + 16, y, x - 10, y + height / 2)
    ctx.stroke()
  }

  const negated = gate === 'NOT' || gate === 'NAND' || gate === 'NOR' || gate === 'XNOR'
  const tipX = base === 'NOT' ? x + 72 : base === 'AND' ? x + 74 : x + 86
  if (negated) {
    ctx.beginPath()
    ctx.arc(tipX + 7, y, 7, 0, Math.PI * 2)
    ctx.fillStyle = '#0a1220'
    ctx.fill()
    ctx.stroke()
    return tipX + 14
  }
  return tipX
}

function drawTable(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  gate: Gate,
  highlight: number,
  color: string,
  rowH: number,
): void {
  const rows = gate === 'NOT' ? 2 : 4
  const widths = [36, 36, 52]
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = color
  ctx.fillText(gate, x, y - 8)
  const headers = gate === 'NOT' ? ['A', 'Y'] : ['A', 'B', 'Y']
  headers.forEach((header, i) => {
    const cx = x + widths.slice(0, i).reduce((s, v) => s + v, 0) + widths[i] / 2
    ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
    ctx.fillText(header, cx - 4, y + 14)
  })
  for (let row = 0; row < rows; row++) {
    const a = gate === 'NOT' ? row : Math.floor(row / 2)
    const b = gate === 'NOT' ? 0 : row % 2
    const out = evaluate(gate, a, b)
    const ry = y + 24 + row * rowH
    if (row === highlight) {
      ctx.fillStyle = 'rgba(76, 201, 240, 0.16)'
      ctx.fillRect(x - 4, ry - 2, 124, rowH - 4)
    }
    ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
    ctx.fillText(String(a), x + 12, ry + 14)
    if (gate !== 'NOT') ctx.fillText(String(b), x + 48, ry + 14)
    ctx.fillText(String(out), x + (gate === 'NOT' ? 48 : 84), ry + 14)
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  // On phones the truth table goes below the gate instead of beside it.
  const narrow = w < 560
  const x = Math.max(134, w * 0.18)
  const y = h * (narrow ? 0.24 : 0.4)
  const out = evaluate(state.gate, state.a, state.b)
  const hasB = state.gate !== 'NOT'
  const inputA = hasB ? y - 20 : y

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 70, inputA)
  ctx.lineTo(x, inputA)
  if (hasB) {
    ctx.moveTo(x - 70, y + 20)
    ctx.lineTo(x, y + 20)
  }
  ctx.stroke()

  switches = []
  const inputDot = (px: number, py: number, value: number, label: string) => {
    switches.push({ id: label === 'A' ? 'a' : 'b', x: px, y: py })
    handle(ctx, px, py, '#4ade80', 15)
    ctx.beginPath()
    ctx.arc(px, py, 9, 0, Math.PI * 2)
    ctx.fillStyle = value ? 'rgba(74, 222, 128, 0.9)' : 'rgba(147, 164, 188, 0.5)'
    ctx.fill()
    ctx.fillStyle = '#04121a'
    ctx.font = '700 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(value), px, py + 0.5)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
    ctx.fillText(label, px - 46, py + 4)
  }
  inputDot(x - 84, inputA, state.a, 'A')
  if (hasB) inputDot(x - 84, y + 20, state.b, 'B')

  const tip = gateBody(ctx, x, y, state.gate)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(tip, y)
  ctx.lineTo(tip + 70, y)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(tip + 86, y, 14, 0, Math.PI * 2)
  ctx.fillStyle = out ? 'rgba(74, 222, 128, 0.9)' : 'rgba(20, 30, 45, 0.9)'
  ctx.fill()
  ctx.strokeStyle = out ? 'rgba(74, 222, 128, 0.9)' : 'rgba(160, 190, 230, 0.5)'
  ctx.stroke()
  if (out) {
    ctx.shadowColor = 'rgba(74, 222, 128, 0.8)'
    ctx.shadowBlur = 18
    ctx.fill()
    ctx.shadowBlur = 0
  }
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`Y = ${out}`, tip + 74, y + 30)

  const row = state.gate === 'NOT' ? state.a : state.a * 2 + state.b
  const rowH = narrow ? 21 : 26
  const tableX = narrow ? 34 : w * 0.54
  const tableY = h * (narrow ? 0.53 : 0.22)
  drawTable(ctx, tableX, tableY, state.gate, row, 'rgba(76, 201, 240, 0.95)', rowH)

  const bits = state.gate === 'NOT' ? String(state.a) : `${state.a}${state.b}`
  const decimal = state.gate === 'NOT' ? state.a : state.a * 2 + state.b
  ctx.fillStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.font = '600 13px system-ui, sans-serif'
  if (!narrow) ctx.fillText(`${bits}₂ = ${decimal}₁₀`, tableX, tableY + 146)
  else if (!challenge) ctx.fillText(`${bits}₂ = ${decimal}₁₀`, w * 0.6, h * 0.75)

  if (challenge && targetGate) {
    const goalX = narrow ? w * 0.56 : w * 0.76
    drawTable(ctx, goalX, tableY, targetGate, -1, 'rgba(247, 178, 103, 0.95)', rowH)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(t('logic.target'), goalX, tableY - 24)
  }
}

const shell = new SimShell({
  title: t('title.logic-gates'),
  subtitle: t('sub.logic-gates'),
  sliders: [
    { id: 'a', label: t('logic.a'), min: 0, max: 1, step: 1, value: state.a, format: (v) => String(Math.round(v)) },
    { id: 'b', label: t('logic.b'), min: 0, max: 1, step: 1, value: state.b, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'gate',
      label: t('logic.gate'),
      options: GATES.map((g) => ({ value: g, label: g })),
      value: state.gate,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.logic-gates',
  onInput: (id, value) => {
    if (id === 'gate') state.gate = value as Gate
    else if (id === 'a') state.a = Number(value)
    else if (id === 'b') state.b = Number(value)
    update()
  },
  dragHint: L('Tap A or B to switch it', 'A या B बदलने के लिए उस पर टैप करें'),
  grab: (x, y) => switches.find((s) => near(x, y, s.x, s.y, 18))?.id ?? null,
  drag: (id, _x, _y, start) => {
    if (start) shell.input(id, 1 - state[id as 'a' | 'b'])
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && targetGate === null) targetGate = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      targetGate = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      targetGate = null
      Object.assign(state, { gate: 'AND', a: 1, b: 0 })
      shell.setValue('gate', 'AND')
      shell.setValue('a', 1)
      shell.setValue('b', 0)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): Gate {
  return GATES[Math.floor(Math.random() * GATES.length)]
}

function update(): void {
  const out = evaluate(state.gate, state.a, state.b)
  const unary = state.gate === 'NOT'
  const expression = unary ? 'Y = \\overline{A}' : `Y = A\\ \\text{${state.gate}}\\ B`
  const inputs = unary ? `A = ${state.a}` : `A = ${state.a},\\ B = ${state.b}`
  shell.setEquation(`\\begin{gathered} ${expression} \\\\ ${inputs},\\ Y = ${out} \\end{gathered}`)
  if (challenge && targetGate) {
    shell.showScore(true, state.gate === targetGate ? 100 : 0)
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
