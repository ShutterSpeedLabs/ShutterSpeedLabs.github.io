import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t } from '../../lib/i18n'

const state = { torque: 10, mass: 2, radius: 1 }
let omega = 0
let angle = 0
let playing = true
let lastTime = 0
let lastEq = 0
let challenge = false
let target: number | null = null

const inertia = () => 0.5 * state.mass * state.radius * state.radius
const alpha = () => state.torque / inertia()
const ke = () => 0.5 * inertia() * omega * omega

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.34
  const cy = h * 0.48
  const R = 56 + ((state.radius - 0.3) / 1.7) * 96

  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  const shade = Math.min(0.85, 0.3 + state.mass / 12)
  ctx.fillStyle = `rgba(76, 201, 240, ${shade * 0.35})`
  ctx.fill()
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.85)'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.16, 0, Math.PI * 2)
  ctx.fillStyle = '#4cc9f0'
  ctx.fill()

  const mx = cx + Math.cos(angle) * (R - 8)
  const my = cy - Math.sin(angle) * (R - 8)
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(mx, my)
  ctx.strokeStyle = '#e8eef7'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(mx, my, 7, 0, Math.PI * 2)
  ctx.fillStyle = '#f7b267'
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx, cy, R + 26, -0.4, 0.4)
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.lineWidth = 3
  ctx.stroke()
  const ax = cx + Math.cos(0.4) * (R + 26)
  const ay = cy - Math.sin(0.4) * (R + 26)
  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.lineTo(ax - 12, ay + 2)
  ctx.lineTo(ax - 4, ay + 13)
  ctx.closePath()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.fill()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText('τ', cx + R + 18, cy - 6)

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`r = ${state.radius.toFixed(1)} m`, cx - 20, cy + R + 28)

  const bx = w * 0.68
  const rows: [string, string][] = [
    ['I = ½mr²', `${inertia().toFixed(2)} kg·m²`],
    ['α = τ/I', `${alpha().toFixed(2)} rad/s²`],
    ['ω', `${omega.toFixed(2)} rad/s`],
    ['KE = ½Iω²', `${ke().toFixed(1)} J`],
  ]
  rows.forEach(([label, value], i) => {
    const y = h * 0.28 + i * 40
    ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(label, bx, y)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
    ctx.font = '700 16px system-ui, sans-serif'
    ctx.fillText(value, bx + 110, y)
  })

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 220, 14, 206, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`Target α = ${target.toFixed(1)} rad/s²`, w - 210, 33)
  }
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.04, (now - lastTime) / 1000)
  lastTime = now
  if (playing) {
    omega += alpha() * dt
    angle += omega * dt
  }
  shell.requestDraw()
  if (now - lastEq > 150) {
    update()
    lastEq = now
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.rotational-motion'),
  subtitle: t('sub.rotational-motion'),
  sliders: [
    { id: 'torque', label: t('rot.torque'), min: 0, max: 20, step: 1, value: state.torque, format: (v) => `${Math.round(v)}` },
    { id: 'mass', label: t('rot.mass'), min: 0.5, max: 5, step: 0.5, value: state.mass, format: (v) => v.toFixed(1) },
    { id: 'radius', label: t('rot.radius'), min: 0.3, max: 2, step: 0.1, value: state.radius, format: (v) => v.toFixed(1) },
  ],
  buttons: [
    { id: 'play', label: t('fourier.pause'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.rotational-motion',
  onInput: (id, value) => {
    if (id === 'torque') state.torque = Number(value)
    else if (id === 'mass') state.mass = Number(value)
    else if (id === 'radius') state.radius = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'play') {
      playing = !playing
      shell.setButtonLabel('play', playing ? t('fourier.pause') : t('fourier.play'))
    }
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
      challenge = false
      target = null
      Object.assign(state, { torque: 10, mass: 2, radius: 1 })
      omega = 0
      angle = 0
      shell.setValue('torque', 10)
      shell.setValue('mass', 2)
      shell.setValue('radius', 1)
      shell.setButtonLabel('challenge', t('shell.challenge'))
      playing = true
      shell.setButtonLabel('play', t('fourier.pause'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((1 + Math.random() * 14) * 10) / 10
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} I = \\tfrac12 mr^2 = ${inertia().toFixed(2)}\\ \\text{kg·m}^2 \\\\ \\alpha = \\dfrac{\\tau}{I} = ${alpha().toFixed(2)}\\ \\text{rad/s}^2 \\\\ \\omega = ${omega.toFixed(2)}\\ \\text{rad/s} \\qquad KE = ${ke().toFixed(1)}\\ \\text{J} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(alpha() - target) * 8)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
