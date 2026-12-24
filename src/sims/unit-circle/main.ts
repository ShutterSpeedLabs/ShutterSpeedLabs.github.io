import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle } from '../../lib/draw'
import { L as say, t } from '../../lib/i18n'

const DEG = Math.PI / 180
const SIN_COLOR = '#4cc9f0'
const COS_COLOR = '#f7b267'
const TARGET_COLOR = 'rgba(242, 95, 92, 0.75)'

const state = { angle: 30 }
let challenge = false
let target: number | null = null

interface Layout {
  cx: number
  cy: number
  R: number
  waveLeft: number
  waveRight: number
  stacked: boolean
  waveX: (deg: number) => number
  waveY: (value: number) => number
}

let view: Layout | null = null

function layout(w: number, h: number): Layout {
  const pad = 20
  if (w < 720) {
    const R = Math.max(46, Math.min(h * 0.2 - 8, w / 2 - 40))
    const cx = w / 2
    const cy = h * 0.22
    const amp = Math.min(h * 0.2, 64)
    const waveCy = h * 0.72
    const waveLeft = pad + 18
    const waveRight = w - pad
    return {
      cx,
      cy,
      R,
      waveLeft,
      waveRight,
      stacked: true,
      waveX: (deg) => waveLeft + (deg / 360) * (waveRight - waveLeft),
      waveY: (value) => waveCy - value * amp,
    }
  }
  const side = Math.min(h - pad * 2, w * 0.42)
  const R = Math.max(70, side / 2 - 12)
  const cx = pad + side / 2
  const cy = h / 2
  const waveLeft = pad + side + 44
  const waveRight = w - pad
  return {
    cx,
    cy,
    R,
    waveLeft,
    waveRight,
    stacked: false,
    waveX: (deg) => waveLeft + (deg / 360) * (waveRight - waveLeft),
    waveY: (value) => cy - value * R,
  }
}

const show = (value: number): string => (Math.abs(value) < 0.005 ? '0.00' : value.toFixed(2))

function radiansLatex(deg: number): string {
  const d = Math.round(deg)
  if (d === 0) return '0'
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
  const g = gcd(d, 180)
  const num = d / g
  const den = 180 / g
  const top = num === 1 ? '\\pi' : `${num}\\pi`
  return den === 1 ? top : `\\dfrac{${top}}{${den}}`
}

function angleDistance(a: number, b: number): number {
  const d = Math.abs(((a - b) % 360 + 360) % 360)
  return Math.min(d, 360 - d)
}

function score(targetY: number, angleDeg: number): number {
  const theta = ((angleDeg % 360) + 360) % 360
  const first = ((Math.asin(targetY) / DEG) + 360) % 360
  const second = (180 - first + 360) % 360
  const err = Math.min(angleDistance(theta, first), angleDistance(theta, second))
  return Math.max(0, Math.round(100 - err))
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  rad: number,
  s: number,
  c: number,
): void {
  const { cx, cy, R } = L
  const px = cx + c * R
  const py = cy - s * R

  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(120, 160, 220, 0.22)'
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.beginPath()
  ctx.moveTo(cx - R, cy)
  ctx.lineTo(cx + R, cy)
  ctx.moveTo(cx, cy - R)
  ctx.lineTo(cx, cy + R)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText('1', cx + R + 5, cy + 14)
  ctx.fillText('−1', cx - R - 18, cy + 14)
  ctx.fillText('1', cx + 5, cy - R - 5)
  ctx.fillText('−1', cx + 5, cy + R + 14)

  ctx.fillStyle = 'rgba(76, 201, 240, 0.12)'
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.arc(cx, cy, R * 0.34, 0, -rad, true)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.55)'
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.34, 0, -rad, true)
  ctx.stroke()

  ctx.lineCap = 'round'

  ctx.strokeStyle = COS_COLOR
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(px, cy)
  ctx.stroke()

  ctx.strokeStyle = SIN_COLOR
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx, py)
  ctx.stroke()

  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
  ctx.beginPath()
  ctx.moveTo(px, py)
  ctx.lineTo(px, cy)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.6)'
  ctx.beginPath()
  ctx.moveTo(px, py)
  ctx.lineTo(cx, py)
  ctx.stroke()
  ctx.setLineDash([])

  handle(ctx, px, py, SIN_COLOR)
  ctx.beginPath()
  ctx.arc(px, py, 6, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = SIN_COLOR
  ctx.stroke()

  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = SIN_COLOR
  ctx.fillText('sin θ', cx + 8, (cy + py) / 2 - 6)
  ctx.fillStyle = COS_COLOR
  ctx.fillText('cos θ', (cx + px) / 2 - 12, cy + 18)
}

function drawWave(ctx: CanvasRenderingContext2D, L: Layout, s: number): void {
  ctx.lineWidth = 1
  for (const value of [-1, 0, 1]) {
    ctx.strokeStyle = value === 0 ? 'rgba(160, 190, 230, 0.4)' : 'rgba(120, 160, 220, 0.15)'
    ctx.beginPath()
    ctx.moveTo(L.waveLeft, L.waveY(value))
    ctx.lineTo(L.waveRight, L.waveY(value))
    ctx.stroke()
  }

  for (let deg = 0; deg <= 360; deg += 90) {
    const x = L.waveX(deg)
    ctx.strokeStyle = 'rgba(120, 160, 220, 0.12)'
    ctx.beginPath()
    ctx.moveTo(x, L.waveY(1))
    ctx.lineTo(x, L.waveY(-1))
    ctx.stroke()
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '12px system-ui, sans-serif'
  const ticks: [number, string][] = [
    [90, 'π/2'],
    [180, 'π'],
    [270, '3π/2'],
    [360, '2π'],
  ]
  for (const [deg, label] of ticks) {
    ctx.fillText(label, L.waveX(deg) - 10, L.waveY(-1) + 18)
  }
  ctx.fillText('1', L.waveLeft - 16, L.waveY(1) + 4)
  ctx.fillText('−1', L.waveLeft - 22, L.waveY(-1) + 4)

  ctx.font = '600 11px system-ui, sans-serif'
  ctx.fillStyle = SIN_COLOR
  ctx.fillText('sin θ', L.waveLeft + 6, L.waveY(1) - 8)
  ctx.fillStyle = 'rgba(247, 178, 103, 0.8)'
  ctx.fillText('cos θ', L.waveLeft + 46, L.waveY(1) - 8)

  ctx.save()
  ctx.setLineDash([4, 4])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.5)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (let deg = 0; deg <= 360; deg += 2) {
    const x = L.waveX(deg)
    const y = L.waveY(Math.cos(deg * DEG))
    if (deg === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.restore()

  ctx.save()
  ctx.shadowColor = 'rgba(76, 201, 240, 0.5)'
  ctx.shadowBlur = 12
  ctx.strokeStyle = SIN_COLOR
  ctx.lineWidth = 2.5
  ctx.beginPath()
  for (let deg = 0; deg <= 360; deg += 2) {
    const x = L.waveX(deg)
    const y = L.waveY(Math.sin(deg * DEG))
    if (deg === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.restore()

  const x = L.waveX(state.angle)
  const y = L.waveY(s)
  ctx.beginPath()
  ctx.arc(x, y, 5, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.strokeStyle = SIN_COLOR
  ctx.lineWidth = 2
  ctx.stroke()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const L = layout(w, h)
  view = L
  const rad = state.angle * DEG
  const s = Math.sin(rad)
  const c = Math.cos(rad)

  drawCircle(ctx, L, rad, s, c)
  drawWave(ctx, L, s)

  if (challenge && target !== null) {
    ctx.save()
    ctx.setLineDash([7, 6])
    ctx.strokeStyle = TARGET_COLOR
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(L.stacked ? L.waveLeft : L.cx - L.R, L.waveY(target))
    ctx.lineTo(L.waveRight, L.waveY(target))
    ctx.stroke()
    ctx.restore()
  }

  if (!L.stacked) {
    const px = L.cx + c * L.R
    const py = L.cy - s * L.R
    ctx.save()
    ctx.setLineDash([3, 5])
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.35)'
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(L.waveX(state.angle), py)
    ctx.stroke()
    ctx.restore()
  }
}

const shell = new SimShell({
  title: t('title.unit-circle'),
  subtitle: t('sub.unit-circle'),
  sliders: [
    { id: 'angle', label: t('trig.angle'), min: 0, max: 360, step: 1, value: state.angle, format: (v) => `${Math.round(v)}°` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.unit-circle',
  onInput: (id, value) => {
    if (id === 'angle') state.angle = Number(value)
    update()
  },
  dragHint: say('Drag the point around the circle', 'बिंदु को वृत्त पर घुमाएँ'),
  grab: (x, y) => (view && Math.abs(Math.hypot(x - view.cx, y - view.cy) - view.R) < 26 ? 'angle' : null),
  drag: (id, x, y) => {
    if (view) shell.input(id, (Math.atan2(view.cy - y, x - view.cx) / DEG + 360) % 360)
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && target === null) target = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      target = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      state.angle = 0
      shell.setValue('angle', 0)
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((Math.random() * 1.8 - 0.9) * 100) / 100
}

function update(): void {
  const rad = state.angle * DEG
  const s = Math.sin(rad)
  const c = Math.cos(rad)
  const deg = Math.round(state.angle)
  shell.setEquation(
    `\\begin{gathered} \\theta = ${deg}^\\circ = ${radiansLatex(deg)} \\\\ \\sin\\theta = ${show(s)} \\qquad \\cos\\theta = ${show(c)} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, score(target, state.angle))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
