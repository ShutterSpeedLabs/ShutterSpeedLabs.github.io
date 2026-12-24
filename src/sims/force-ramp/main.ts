import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { arrow } from '../../lib/draw'
import { t, L } from '../../lib/i18n'

const DEG = Math.PI / 180
const G = 9.8
const RAMP_LENGTH = 8

const state = { angle: 25, mass: 4, friction: 0.2, applied: 0 }
let position = 0
let velocity = 0
let challenge = false
let targetA: number | null = null
let lastTime = 0
let lastEq = 0
let restTime = 0

interface Forces {
  N: number
  maxFriction: number
  friction: number
  net: number
  acceleration: number
}

function physics(): Forces {
  const th = state.angle * DEG
  const N = state.mass * G * Math.cos(th)
  const along = state.mass * G * Math.sin(th) - state.applied
  const maxFriction = state.friction * N
  let friction: number
  if (Math.abs(velocity) > 0.02) {
    friction = -Math.sign(velocity) * maxFriction
  } else {
    friction = -Math.sign(along) * Math.min(maxFriction, Math.abs(along))
  }
  const net = along + friction
  const held = Math.abs(velocity) <= 0.02 && Math.abs(along) <= maxFriction
  return { N, maxFriction, friction, net, acceleration: held ? 0 : net / state.mass }
}

/** Put the block where it has the whole ramp ahead of it, so it can slide either way. */
function restart(): void {
  const along = state.mass * G * Math.sin(state.angle * DEG) - state.applied
  const maxFriction = state.friction * state.mass * G * Math.cos(state.angle * DEG)
  position = Math.abs(along) <= maxFriction ? RAMP_LENGTH / 2 : along > 0 ? 0 : RAMP_LENGTH
  velocity = 0
  lastTime = 0
  restTime = 0
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const th = state.angle * DEG
  const groundY = h - 54
  const x0 = 64
  const maxHoriz = w - x0 - 90
  const maxVert = groundY - 40
  const rampLen = Math.min(maxHoriz / Math.max(Math.cos(th), 0.2), maxVert / Math.max(Math.sin(th), 0.001))
  const x1 = x0 + Math.cos(th) * rampLen
  const y1 = groundY - Math.sin(th) * rampLen

  ctx.fillStyle = 'rgba(120, 160, 220, 0.08)'
  ctx.beginPath()
  ctx.moveTo(x0, groundY)
  ctx.lineTo(x1, y1)
  ctx.lineTo(x1, groundY)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x0, groundY)
  ctx.lineTo(x1, y1)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x0, groundY)
  ctx.lineTo(x1, groundY)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(76, 201, 240, 0.5)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(x0, groundY, 48, -th, 0)
  ctx.stroke()
  ctx.fillStyle = 'rgba(76, 201, 240, 0.85)'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(`${state.angle}°`, x0 + Math.cos(th / 2) * 66, groundY - Math.sin(th / 2) * 66 + 4)

  const downUnit = { x: -Math.cos(th), y: Math.sin(th) }
  const upUnit = { x: Math.cos(th), y: -Math.sin(th) }
  const normalUnit = { x: -Math.sin(th), y: -Math.cos(th) }

  const along = (position / RAMP_LENGTH) * rampLen
  const surfaceX = x1 + downUnit.x * along
  const surfaceY = y1 + downUnit.y * along
  const blockX = surfaceX + normalUnit.x * 14
  const blockY = surfaceY + normalUnit.y * 14

  ctx.save()
  ctx.translate(blockX, blockY)
  ctx.rotate(-th)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.beginPath()
  ctx.roundRect(-22, -13, 44, 26, 5)
  ctx.fill()
  ctx.restore()

  const f = physics()
  const mg = state.mass * G
  const maxForce = Math.max(mg, f.N, Math.abs(f.friction), state.applied, 1)
  const k = 78 / maxForce

  const vectors: { dx: number; dy: number; label: string; color: string }[] = [
    { dx: 0, dy: mg * k, label: 'mg', color: '#f25f5c' },
    { dx: normalUnit.x * f.N * k, dy: normalUnit.y * f.N * k, label: 'N', color: '#4cc9f0' },
    { dx: downUnit.x * f.friction * k, dy: downUnit.y * f.friction * k, label: 'f', color: '#f7b267' },
    { dx: upUnit.x * state.applied * k, dy: upUnit.y * state.applied * k, label: 'F', color: '#4ade80' },
  ]

  for (const vec of vectors) {
    if (Math.hypot(vec.dx, vec.dy) < 2) continue
    arrow(ctx, blockX, blockY, blockX + vec.dx, blockY + vec.dy, vec.color)
    ctx.fillStyle = vec.color
    ctx.font = '600 12px system-ui, sans-serif'
    const labelX = Math.min(w - 22, blockX + vec.dx + 6)
    ctx.fillText(vec.label, labelX, Math.max(14, Math.min(h - 6, blockY + vec.dy + 4)))
  }

  ctx.fillStyle = 'rgba(232, 238, 247, 0.65)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`s = ${position.toFixed(1)} m`, x0 + 8, groundY + 22)

  if (challenge && targetA !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 196, 14, 182, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target a', 'लक्ष्य a')} = ${targetA.toFixed(1)} m/s²`, w - 186, 33)
  }
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.04, (now - lastTime) / 1000)
  lastTime = now
  const { acceleration } = physics()
  velocity += acceleration * dt
  position += velocity * dt
  if (position < 0 || position > RAMP_LENGTH) {
    // Rest at the end for a moment, then run again.
    position = Math.min(RAMP_LENGTH, Math.max(0, position))
    velocity = 0
    restTime += dt
    if (restTime > 1) restart()
  }
  const moving = Math.abs(velocity) > 0.01 || Math.abs(acceleration) > 0.01
  if (moving) {
    shell.requestDraw()
    if (now - lastEq > 150) {
      update()
      lastEq = now
    }
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.force-ramp'),
  subtitle: t('sub.force-ramp'),
  sliders: [
    { id: 'angle', label: t('ramp.angle'), min: 0, max: 45, step: 1, value: state.angle, format: (v) => `${Math.round(v)}°` },
    { id: 'mass', label: t('ramp.mass'), min: 1, max: 10, step: 0.5, value: state.mass, format: (v) => v.toFixed(1) },
    { id: 'friction', label: t('ramp.friction'), min: 0, max: 0.8, step: 0.05, value: state.friction, format: (v) => v.toFixed(2) },
    { id: 'applied', label: t('ramp.applied'), min: 0, max: 60, step: 1, value: state.applied, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.force-ramp',
  onInput: (id, value) => {
    if (id === 'angle') state.angle = Number(value)
    else if (id === 'mass') state.mass = Number(value)
    else if (id === 'friction') state.friction = Number(value)
    else if (id === 'applied') state.applied = Number(value)
    restart()
    update()
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && targetA === null) targetA = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      targetA = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { angle: 25, mass: 4, friction: 0.2, applied: 0 })
      shell.setValue('angle', 25)
      shell.setValue('mass', 4)
      shell.setValue('friction', 0.2)
      shell.setValue('applied', 0)
      shell.setButtonLabel('challenge', t('shell.challenge'))
      restart()
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round(Math.random() * 60) / 10
}

function update(): void {
  const f = physics()
  shell.setEquation(
    `\\begin{gathered} a = ${f.acceleration.toFixed(2)}\\ \\text{m/s}^2 \\qquad v = ${velocity.toFixed(1)}\\ \\text{m/s} \\\\ N = ${f.N.toFixed(1)}\\ \\text{N} \\qquad f = ${Math.abs(f.friction).toFixed(1)}\\ \\text{N} \\end{gathered}`,
  )
  if (challenge && targetA !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(f.acceleration - targetA) * 15)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
