import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

const MASS = 50
const G = 9.8
const CURVE = 0.25

const state = { startHeight: 5, friction: 0 }
let x = -2 * Math.sqrt(state.startHeight)
let v = 0
let thermal = 0
let e0 = MASS * G * CURVE * x * x
let running = true
let lastTime = 0
let challenge = false
let targetV: number | null = null
let lastEq = 0
let maxSeen = 0

const potential = (px: number) => MASS * G * CURVE * px * px
const kinetic = () => 0.5 * MASS * v * v

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = 56
  const right = w - 40
  const groundY = h - 46
  const topY = 40
  const yMax = CURVE * 25
  const toX = (wx: number) => left + ((wx + 5) / 10) * (right - left)
  const toY = (wy: number) => groundY - (wy / yMax) * (groundY - topY)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(left, groundY + 0.5)
  ctx.lineTo(right, groundY + 0.5)
  ctx.stroke()

  ctx.save()
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.75)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  for (let px = -5; px <= 5; px += 0.05) {
    const X = toX(px)
    const Y = toY(CURVE * px * px)
    if (px === -5) ctx.moveTo(X, Y)
    else ctx.lineTo(X, Y)
  }
  ctx.stroke()
  ctx.restore()

  const sx = toX(x)
  const sy = toY(CURVE * x * x) - 12
  ctx.beginPath()
  ctx.arc(sx, sy, 11, 0, Math.PI * 2)
  ctx.fillStyle = '#4cc9f0'
  ctx.fill()
  ctx.strokeStyle = '#04121a'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.fillStyle = 'rgba(232, 238, 247, 0.8)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(L('skater', 'स्केटर'), sx - 16, sy + 28)

  const ke = kinetic()
  const pe = potential(x)
  const total = Math.max(e0, ke + pe + thermal, 1)
  const bars: [string, number, string][] = [
    ['KE', ke, '#4cc9f0'],
    ['PE', pe, '#f7b267'],
    [L('heat', 'ऊष्मा'), thermal, '#f25f5c'],
  ]
  const bx = 20
  const bw = 150
  bars.forEach(([label, value, color], i) => {
    const by = 22 + i * 26
    ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
    ctx.font = '11px system-ui, sans-serif'
    ctx.fillText(label, bx, by + 9)
    ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
    ctx.fillRect(bx + 40, by, bw, 12)
    ctx.fillStyle = color
    ctx.fillRect(bx + 40, by, bw * Math.max(0, Math.min(1, value / total)), 12)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.3)'
    ctx.lineWidth = 1
    ctx.strokeRect(bx + 40.5, by + 0.5, bw - 1, 11)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.7)'
    ctx.fillText(`${Math.round(value)} J`, bx + 198, by + 10)
  })

  if (challenge && targetV !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 200, 14, 186, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target v', 'लक्ष्य v')} = ${targetV.toFixed(1)} m/s`, w - 190, 33)
  }
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.04, (now - lastTime) / 1000)
  lastTime = now
  if (running) {
    const a0 = -G * 2 * CURVE * x
    x += v * dt + 0.5 * a0 * dt * dt
    const a1 = -G * 2 * CURVE * x
    v += 0.5 * (a0 + a1) * dt
    v *= Math.exp(-state.friction * 8 * dt)
    if (x < -5) x = -5
    if (x > 5) x = 5
    thermal = Math.max(0, e0 - (kinetic() + potential(x)))
    maxSeen = Math.max(maxSeen, Math.abs(v))
    if (now - lastEq > 150) {
      update()
      lastEq = now
    }
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.energy-skate-park'),
  subtitle: t('sub.energy-skate-park'),
  sliders: [
    { id: 'startHeight', label: t('energy.height'), min: 1, max: 6, step: 0.5, value: state.startHeight, format: (v) => `${v.toFixed(1)} m` },
    { id: 'friction', label: t('energy.friction'), min: 0, max: 0.2, step: 0.01, value: state.friction, format: (v) => v.toFixed(2) },
  ],
  buttons: [
    { id: 'run', label: t('energy.pause'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.energy-skate-park',
  onInput: (id, value) => {
    if (id === 'startHeight') {
      state.startHeight = Number(value)
      x = -2 * Math.sqrt(state.startHeight)
      v = 0
      thermal = 0
      maxSeen = 0
      e0 = potential(x)
    } else if (id === 'friction') {
      state.friction = Number(value)
    }
    update()
  },
  onButton: (id) => {
    if (id === 'run') {
      running = !running
      shell.setButtonLabel('run', running ? t('energy.pause') : t('energy.play'))
    }
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && targetV === null) targetV = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      targetV = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { startHeight: 5, friction: 0 })
      shell.setValue('startHeight', 5)
      shell.setValue('friction', 0)
      shell.setButtonLabel('challenge', t('shell.challenge'))
      x = -2 * Math.sqrt(5)
      v = 0
      thermal = 0
      maxSeen = 0
      e0 = potential(x)
      running = true
      shell.setButtonLabel('run', t('energy.pause'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  maxSeen = 0
  // Release heights of 1–6 m give top speeds of 4.4–10.8 m/s.
  return Math.round((4.5 + Math.random() * 6.3) * 10) / 10
}

function update(): void {
  const ke = kinetic()
  const pe = potential(x)
  shell.setEquation(
    `\\begin{gathered} h = ${(CURVE * x * x).toFixed(1)}\\ \\text{m} \\qquad v = ${Math.abs(v).toFixed(1)}\\ \\text{m/s} \\\\ KE = ${ke.toFixed(0)}\\ \\text{J} \\qquad PE = ${pe.toFixed(0)}\\ \\text{J} \\end{gathered}`,
  )
  // The top speed is known once the skater has passed the bottom and slows down again.
  const passedBottom = Math.abs(v) < maxSeen - 0.2
  if (challenge && targetV !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(maxSeen - targetV) * 10)), passedBottom)
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
