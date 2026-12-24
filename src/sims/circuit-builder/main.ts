import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

type Mode = 'series' | 'parallel'

const state = { voltage: 6, r1: 10, r2: 10, mode: 'series' as Mode }
let challenge = false
let targetI: number | null = null
let phase = 0

interface CircuitValues {
  req: number
  i: number
  i1: number
  i2: number
  v1: number
  v2: number
}

function values(): CircuitValues {
  const { voltage: V, r1, r2 } = state
  if (state.mode === 'series') {
    const req = r1 + r2
    const i = V / req
    return { req, i, i1: i, i2: i, v1: i * r1, v2: i * r2 }
  }
  const req = (r1 * r2) / (r1 + r2)
  const i = V / req
  return { req, i, i1: V / r1, i2: V / r2, v1: V, v2: V }
}

function drawBattery(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save()
  ctx.fillStyle = '#0a1220'
  ctx.fillRect(x - 16, y - 18, 32, 36)
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(x - 12, y - 9)
  ctx.lineTo(x + 12, y - 9)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x - 7, y + 7)
  ctx.lineTo(x + 7, y + 7)
  ctx.stroke()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.75)'
  ctx.font = '600 11px system-ui, sans-serif'
  ctx.fillText('+', x + 17, y - 6)
  ctx.fillText('−', x + 17, y + 13)
  ctx.textAlign = 'right'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(`${state.voltage} V`, x - 20, y + 5)
  ctx.textAlign = 'left'
  ctx.restore()
}

function resistorH(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  label: string,
  labelDy: number,
): void {
  const mx = (x1 + x2) / 2
  const half = 32
  ctx.fillStyle = '#0a1220'
  ctx.fillRect(mx - half - 2, y - 11, half * 2 + 4, 22)
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(mx - half, y)
  for (let i = 1; i <= 8; i++) {
    const px = mx - half + (i / 8) * half * 2
    const py = i === 8 ? y : y + (i % 2 === 0 ? -9 : 9)
    ctx.lineTo(px, py)
  }
  ctx.stroke()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(label, mx, y + labelDy)
  ctx.textAlign = 'left'
}

function resistorV(
  ctx: CanvasRenderingContext2D,
  x: number,
  y1: number,
  y2: number,
  label: string,
  current: string,
): void {
  const my = (y1 + y2) / 2
  const half = Math.min(32, (y2 - y1) * 0.32)
  ctx.fillStyle = '#0a1220'
  ctx.fillRect(x - 11, my - half - 2, 22, half * 2 + 4)
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, my - half)
  for (let i = 1; i <= 8; i++) {
    ctx.lineTo(i === 8 ? x : x + (i % 2 === 0 ? -9 : 9), my - half + (i / 8) * half * 2)
  }
  ctx.stroke()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(label, x + 14, my - 4)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.95)'
  ctx.fillText(current, x + 14, my + 14)
}

function flowLine(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  color: string,
): void {
  ctx.save()
  ctx.setLineDash([4, 10])
  ctx.lineDashOffset = -phase
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.stroke()
  ctx.restore()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = w * 0.2
  const right = w * (state.mode === 'series' ? 0.8 : 0.76)
  const branch = w * 0.48
  const top = h * 0.3
  const bottom = h * 0.7

  ctx.strokeStyle = 'rgba(232, 238, 247, 0.65)'
  ctx.lineWidth = 2

  if (state.mode === 'series') {
    ctx.beginPath()
    ctx.moveTo(left, top)
    ctx.lineTo(right, top)
    ctx.lineTo(right, bottom)
    ctx.lineTo(left, bottom)
    ctx.lineTo(left, top)
    ctx.stroke()
    flowLine(ctx, [[left, top], [right, top], [right, bottom], [left, bottom], [left, top]], 'rgba(76, 201, 240, 0.8)')
  } else {
    ctx.beginPath()
    // R₁ and R₂ sit on separate branches between the same two rails.
    ctx.rect(left, top, right - left, bottom - top)
    ctx.moveTo(branch, top)
    ctx.lineTo(branch, bottom)
    ctx.stroke()
    flowLine(ctx, [[left, bottom], [left, top], [right, top], [right, bottom], [left, bottom]], 'rgba(76, 201, 240, 0.8)')
    flowLine(ctx, [[branch, top], [branch, bottom]], 'rgba(76, 201, 240, 0.8)')
  }

  drawBattery(ctx, left, (top + bottom) / 2)
  const v = values()
  if (state.mode === 'series') {
    resistorH(ctx, left, right, top, `R₁ = ${state.r1} Ω`, -18)
    resistorH(ctx, left, right, bottom, `R₂ = ${state.r2} Ω`, 24)
  } else {
    resistorV(ctx, branch, top, bottom, `R₁ = ${state.r1} Ω`, `I₁ = ${v.i1.toFixed(2)} A`)
    resistorV(ctx, right, top, bottom, `R₂ = ${state.r2} Ω`, `I₂ = ${v.i2.toFixed(2)} A`)
  }

  ctx.fillStyle = 'rgba(232, 238, 247, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`I = ${v.i.toFixed(2)} A`, left + 26, (top + bottom) / 2 + 34)

  if (challenge && targetI !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 196, 14, 182, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target I', 'लक्ष्य I')} = ${targetI.toFixed(2)} A`, w - 186, 33)
  }
}

function loop(): void {
  phase = (phase + 1.3) % 16
  shell.requestDraw()
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.circuit-builder'),
  subtitle: t('sub.circuit-builder'),
  sliders: [
    { id: 'voltage', label: t('circuit.voltage'), min: 1, max: 12, step: 0.5, value: state.voltage, format: (v) => v.toFixed(1) },
    { id: 'r1', label: t('circuit.r1'), min: 1, max: 20, step: 1, value: state.r1, format: (v) => String(Math.round(v)) },
    { id: 'r2', label: t('circuit.r2'), min: 1, max: 20, step: 1, value: state.r2, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'mode',
      label: t('circuit.mode'),
      options: [
        { value: 'series', label: t('circuit.series') },
        { value: 'parallel', label: t('circuit.parallel') },
      ],
      value: state.mode,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.circuit-builder',
  onInput: (id, value) => {
    if (id === 'voltage') state.voltage = Number(value)
    else if (id === 'r1') state.r1 = Number(value)
    else if (id === 'r2') state.r2 = Number(value)
    else if (id === 'mode') state.mode = value as Mode
    update()
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && targetI === null) targetI = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      targetI = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { voltage: 6, r1: 10, r2: 10, mode: 'series' })
      shell.setValue('voltage', 6)
      shell.setValue('r1', 10)
      shell.setValue('r2', 10)
      shell.setValue('mode', 'series')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.15 + Math.random() * 2) * 100) / 100
}

function update(): void {
  const v = values()
  const detail =
    state.mode === 'series'
      ? `V_1 = ${v.v1.toFixed(1)}\\ \\text{V} \\qquad V_2 = ${v.v2.toFixed(1)}\\ \\text{V}`
      : `I_1 = ${v.i1.toFixed(2)}\\ \\text{A} \\qquad I_2 = ${v.i2.toFixed(2)}\\ \\text{A}`
  shell.setEquation(
    `\\begin{gathered} R_{eq} = ${v.req.toFixed(1)}\\ \\Omega \\qquad I = ${v.i.toFixed(2)}\\ \\text{A} \\\\ ${detail} \\end{gathered}`,
  )
  if (challenge && targetI !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(v.i - targetI) * 80)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
