import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { arrow, handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

const GRAVITIES = { earth: 9.8, moon: 1.6 } as const
type GravityKey = keyof typeof GRAVITIES

const state = { speed: 18, angle: 45, height: 0, gravity: 'earth' as GravityKey }
let challenge = false
let targetX: number | null = null
let playing = false
let elapsed = 0
let lastTime = 0
let lastEq = 0
/** Pixels of arrow for each metre per second. */
const ARROW = 2.4
// Hold the scale still while the launch arrow is being dragged.
const view = { x: 0, y: 0, scale: 1, held: false }

const rad = () => (state.angle * Math.PI) / 180
const g = () => GRAVITIES[state.gravity]
const vy0 = () => state.speed * Math.sin(rad())
const vx0 = () => state.speed * Math.cos(rad())
const flightTime = () => (vy0() + Math.sqrt(vy0() * vy0() + 2 * g() * state.height)) / g()
const range = () => vx0() * flightTime()
const apex = () => state.height + (vy0() * vy0()) / (2 * g())

const posAt = (time: number) => ({
  x: vx0() * time,
  y: state.height + vy0() * time - 0.5 * g() * time * time,
})

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const groundY = h - 44
  const left = 56
  const right = w - 24
  const tMax = flightTime()
  const yMax = Math.max(apex() * 1.2, 5)
  const xMax = Math.max(range() * 1.12, challenge && targetX !== null ? targetX * 1.1 : 0, 10)
  // One scale for both axes, so 45° looks like 45° and the velocity arrow follows the path.
  const scale = view.held ? view.scale : Math.min((right - left) / xMax, (groundY - 30) / yMax)
  const toX = (x: number) => left + x * scale
  const toY = (y: number) => groundY - y * scale

  const step = [1, 2, 5, 10, 20, 50, 100, 200].find((s) => s * scale >= 40) ?? 500
  const xView = (right - left) / scale
  const yView = (groundY - 24) / scale
  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(120, 160, 220, 0.12)'
  ctx.beginPath()
  for (let x = step; x <= xView; x += step) {
    const px = Math.round(toX(x)) + 0.5
    ctx.moveTo(px, 24)
    ctx.lineTo(px, groundY)
  }
  for (let y = step; y <= yView; y += step) {
    const py = Math.round(toY(y)) + 0.5
    ctx.moveTo(left, py)
    ctx.lineTo(right, py)
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.beginPath()
  ctx.moveTo(left - 10, Math.round(groundY) + 0.5)
  ctx.lineTo(right + 10, Math.round(groundY) + 0.5)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  for (let x = step; x <= xView; x += step) ctx.fillText(String(x), toX(x), groundY + 18)
  ctx.textAlign = 'right'
  for (let y = step; y <= yView; y += step) ctx.fillText(String(y), left - 14, toY(y) + 4)
  ctx.textAlign = 'left'

  const baseX = toX(0)
  if (state.height > 0) {
    ctx.fillStyle = 'rgba(160, 190, 230, 0.35)'
    ctx.fillRect(baseX - 3, toY(state.height), 6, groundY - toY(state.height))
  }
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.beginPath()
  ctx.arc(baseX, toY(state.height), 6, 0, Math.PI * 2)
  ctx.fill()

  if (challenge && targetX !== null) {
    const tx = toX(targetX)
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.8)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(tx, groundY)
    ctx.lineTo(tx, groundY - 44)
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
    ctx.beginPath()
    ctx.moveTo(tx, groundY - 44)
    ctx.lineTo(tx + 22, groundY - 37)
    ctx.lineTo(tx, groundY - 30)
    ctx.closePath()
    ctx.fill()
    ctx.font = '600 12px system-ui, sans-serif'
    const roomOnRight = tx < w - 64
    ctx.textAlign = roomOnRight ? 'left' : 'right'
    ctx.fillText(`${targetX.toFixed(0)} m`, roomOnRight ? tx + 26 : tx - 6, groundY - 34)
    ctx.textAlign = 'left'
  }

  ctx.save()
  ctx.setLineDash([5, 5])
  ctx.strokeStyle = 'rgba(147, 164, 188, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (let i = 0; i <= 140; i++) {
    const p = posAt((tMax * i) / 140)
    if (i === 0) ctx.moveTo(toX(p.x), toY(p.y))
    else ctx.lineTo(toX(p.x), toY(p.y))
  }
  ctx.stroke()
  ctx.restore()

  if (elapsed > 0.001) {
    ctx.save()
    ctx.shadowColor = 'rgba(76, 201, 240, 0.5)'
    ctx.shadowBlur = 10
    ctx.strokeStyle = '#4cc9f0'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    const steps = Math.max(2, Math.floor((elapsed / tMax) * 140))
    for (let i = 0; i <= steps; i++) {
      const p = posAt((elapsed * i) / steps)
      if (i === 0) ctx.moveTo(toX(p.x), toY(p.y))
      else ctx.lineTo(toX(p.x), toY(p.y))
    }
    ctx.stroke()
    ctx.restore()
  }

  const p = posAt(elapsed)
  const px = toX(p.x)
  const py = toY(p.y)
  ctx.beginPath()
  ctx.arc(px, py, 6, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#4cc9f0'
  ctx.stroke()

  const vx = vx0()
  const vy = vy0() - g() * elapsed
  if (elapsed === 0) {
    Object.assign(view, { x: px, y: py, scale })
    handle(ctx, px + vx * ARROW, py - vy * ARROW, '#f7b267')
  }
  arrow(ctx, px, py, px + vx * ARROW, py - vy * ARROW, 'rgba(247, 178, 103, 0.9)')
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  if (playing) {
    elapsed = Math.min(flightTime(), elapsed + dt)
    const landed = elapsed >= flightTime()
    if (landed) {
      playing = false
      shell.setButtonLabel('launch', t('proj.launch'))
    }
    if (landed || now - lastEq > 120) {
      update()
      lastEq = now
    } else {
      shell.requestDraw()
    }
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.projectile-motion'),
  subtitle: t('sub.projectile-motion'),
  sliders: [
    { id: 'speed', label: t('proj.speed'), min: 5, max: 30, step: 1, value: state.speed, format: (v) => String(Math.round(v)) },
    { id: 'angle', label: t('proj.angle'), min: 5, max: 85, step: 1, value: state.angle, format: (v) => `${Math.round(v)}°` },
    { id: 'height', label: t('proj.height'), min: 0, max: 20, step: 1, value: state.height, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'gravity',
      label: t('proj.gravity'),
      options: [
        { value: 'earth', label: t('proj.earth') },
        { value: 'moon', label: t('proj.moon') },
      ],
      value: state.gravity,
    },
  ],
  buttons: [
    { id: 'launch', label: t('proj.launch'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.projectile-motion',
  onInput: (id, value) => {
    if (id === 'speed') state.speed = Number(value)
    else if (id === 'angle') state.angle = Number(value)
    else if (id === 'height') state.height = Number(value)
    else if (id === 'gravity') state.gravity = value as GravityKey
    playing = false
    elapsed = 0
    lastTime = 0
    shell.setButtonLabel('launch', t('proj.launch'))
    update()
  },
  dragHint: L('Drag the arrow to aim', 'निशाना लगाने के लिए तीर खींचें'),
  grab: (x, y) =>
    elapsed === 0 && near(x, y, view.x + vx0() * ARROW, view.y - vy0() * ARROW) ? 'aim' : null,
  drag: (_handle, x, y) => {
    view.held = true
    const [dx, dy] = [(x - view.x) / ARROW, (view.y - y) / ARROW]
    shell.input('speed', Math.hypot(dx, dy))
    shell.input('angle', (Math.atan2(dy, dx) * 180) / Math.PI)
  },
  drop: () => {
    view.held = false
  },
  onButton: (id) => {
    if (id === 'launch') {
      if (playing) {
        playing = false
        shell.setButtonLabel('launch', L('Resume', 'जारी रखें'))
      } else {
        if (elapsed >= flightTime()) elapsed = 0
        lastTime = 0
        lastEq = 0
        playing = true
        shell.setButtonLabel('launch', t('proj.pause'))
      }
    }
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && targetX === null) targetX = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      targetX = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      playing = false
      elapsed = 0
      lastTime = 0
      Object.assign(state, { speed: 18, angle: 45, height: 0, gravity: 'earth' })
      shell.setValue('speed', 18)
      shell.setValue('angle', 45)
      shell.setValue('height', 0)
      shell.setValue('gravity', 'earth')
      shell.setButtonLabel('launch', t('proj.launch'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round(10 + Math.random() * 35)
}

function update(): void {
  const p = posAt(elapsed)
  shell.setEquation(
    `\\begin{gathered} x = ${p.x.toFixed(1)}\\ \\text{m},\\quad y = ${Math.max(0, p.y).toFixed(1)}\\ \\text{m},\\quad t = ${elapsed.toFixed(1)}\\ \\text{s} \\\\ \\text{${L('range', 'परास')}} = ${range().toFixed(1)}\\ \\text{m} \\qquad h_{max} = ${apex().toFixed(1)}\\ \\text{m} \\end{gathered}`,
  )
  if (challenge && targetX !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(range() - targetX) * 3)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
