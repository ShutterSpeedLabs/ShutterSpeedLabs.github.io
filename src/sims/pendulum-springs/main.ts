import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

const G = 9.8
const state = { length: 2, mass: 1, k: 20 }
// Phases, not a shared clock, so changing a slider never makes the motion jump.
let phaseP = 0
let phaseS = 0
let lastTime = 0
let challenge = false
let target: number | null = null

const omegaP = () => Math.sqrt(G / state.length)
const omegaS = () => Math.sqrt(state.k / state.mass)
const periodP = () => (2 * Math.PI) / omegaP()
const periodS = () => (2 * Math.PI) / omegaS()

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)

  const px = w * 0.28
  const py = 64
  const lpx = 70 + ((state.length - 0.5) / 2.5) * (h * 0.34)
  const theta = 0.4 * Math.cos(phaseP)
  const bx = px + Math.sin(theta) * lpx
  const by = py + Math.cos(theta) * lpx

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.3)'
  ctx.setLineDash([4, 5])
  ctx.beginPath()
  ctx.arc(px, py, lpx, Math.PI / 2 - 0.4, Math.PI / 2 + 0.4)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.fillRect(px - 30, py - 6, 60, 6)
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.7)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(px, py)
  ctx.lineTo(bx, by)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(bx, by, 14, 0, Math.PI * 2)
  ctx.fillStyle = '#4cc9f0'
  ctx.fill()
  ctx.strokeStyle = '#04121a'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`L = ${state.length.toFixed(1)} m`, px - 24, py + lpx + 30)

  const sx = w * 0.68
  const sy = 64
  const massTop = sy + 110 + 26 * Math.cos(phaseS)
  const massSize = 22 + state.mass * 5

  ctx.fillStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.fillRect(sx - 40, sy - 6, 80, 6)

  ctx.strokeStyle = 'rgba(232, 238, 247, 0.7)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  const coils = 8
  for (let i = 1; i <= coils; i++) {
    const yy = sy + ((massTop - massSize / 2 - sy) * i) / coils
    ctx.lineTo(sx + (i % 2 === 0 ? -14 : 14), yy - (massTop - massSize / 2 - sy) / coils / 2)
  }
  ctx.lineTo(sx, massTop - massSize / 2)
  ctx.stroke()

  ctx.fillStyle = '#f7b267'
  ctx.beginPath()
  ctx.roundRect(sx - massSize / 2, massTop - massSize / 2, massSize, massSize, 6)
  ctx.fill()
  ctx.fillStyle = '#04121a'
  ctx.font = '700 12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('m', sx, massTop + 4)
  ctx.textAlign = 'left'

  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`k = ${state.k} N/m`, sx - 30, h - 24)

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 210, 14, 196, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target T', 'लक्ष्य T')} = ${target.toFixed(2)} s`, w - 200, 33)
  }
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.04, (now - lastTime) / 1000)
  lastTime = now
  phaseP += omegaP() * dt
  phaseS += omegaS() * dt
  shell.requestDraw()
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.pendulum-springs'),
  subtitle: t('sub.pendulum-springs'),
  sliders: [
    { id: 'length', label: t('shm.length'), min: 0.5, max: 3, step: 0.1, value: state.length, format: (v) => `${v.toFixed(1)} m` },
    { id: 'mass', label: t('shm.mass'), min: 0.5, max: 3, step: 0.1, value: state.mass, format: (v) => `${v.toFixed(1)} kg` },
    { id: 'k', label: t('shm.k'), min: 5, max: 40, step: 1, value: state.k, format: (v) => `${Math.round(v)} N/m` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.pendulum-springs',
  onInput: (id, value) => {
    if (id === 'length') state.length = Number(value)
    else if (id === 'mass') state.mass = Number(value)
    else if (id === 'k') state.k = Number(value)
    update()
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
      challenge = false
      Object.assign(state, { length: 2, mass: 1, k: 20 })
      shell.setValue('length', 2)
      shell.setValue('mass', 1)
      shell.setValue('k', 20)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.8 + Math.random() * 2.4) * 100) / 100
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} T_{pend} = 2\\pi\\sqrt{\\dfrac{L}{g}} = ${periodP().toFixed(2)}\\ \\text{s} \\\\ T_{spring} = 2\\pi\\sqrt{\\dfrac{m}{k}} = ${periodS().toFixed(2)}\\ \\text{s} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(periodS() - target) * 30)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
