import '../../styles/global.css'
import { arrow } from '../../lib/draw'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'
import { L, t } from '../../lib/i18n'

const state = { speed: 2, turns: 20, strength: 1 }
const AREA = 0.02
let x = -3
let dir = 1
let lastTime = 0
let lastEq = 0
const history: number[] = []
let challenge = false
let target: number | null = null

const flux = (px: number) => state.strength * AREA * Math.exp(-(px * px) / 0.5)
const dFlux = (px: number) => flux(px) * (-2 * px / 0.5)
const emf = () => -state.turns * dFlux(x) * dir * state.speed
const peakEmf = () => state.turns * 0.02426 * state.strength * state.speed

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cy = h * 0.4
  const cx = w * 0.4
  const scale = Math.min(w * 0.18, 130)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.25)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(30, cy + 0.5)
  ctx.lineTo(w - 30, cy + 0.5)
  ctx.stroke()

  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.ellipse(cx + i * 7 - 17, cy, 16, 62, 0, 0, Math.PI * 2)
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(247, 178, 103, 0.85)' : 'rgba(247, 178, 103, 0.55)'
    ctx.lineWidth = 3
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`N = ${state.turns}`, cx - 28, cy + 84)

  const mx = cx + x * (scale / 3)
  const half = 38
  ctx.beginPath()
  ctx.roundRect(mx - half, cy - 13, half, 26, 6)
  ctx.fillStyle = '#e05252'
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(mx, cy - 13, half, 26, 6)
  ctx.fillStyle = '#4c6fd6'
  ctx.fill()
  ctx.fillStyle = raw('#fff')
  ctx.font = '700 12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('N', mx - half / 2, cy + 4)
  ctx.fillText('S', mx + half / 2, cy + 4)
  ctx.textAlign = 'left'

  const e = emf()
  const gx = w * 0.8
  const gy = h * 0.34
  ctx.beginPath()
  ctx.arc(gx, gy, 46, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.stroke()
  const needle = Math.max(-1, Math.min(1, e / 2)) * (Math.PI / 2.4)
  ctx.beginPath()
  ctx.moveTo(gx, gy + 22)
  ctx.lineTo(gx + Math.sin(needle) * 34, gy + 22 - Math.cos(needle) * 34)
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(gx, gy + 22, 5, 0, Math.PI * 2)
  ctx.fillStyle = '#e8eef7'
  ctx.fill()
  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(L('galvanometer', 'गैल्वेनोमीटर'), gx, gy + 92)
  ctx.textAlign = 'left'

  const sign = Math.sign(e)
  if (Math.abs(e) > 0.01) {
    arrow(ctx, cx, cy - 78, cx + sign * 36, cy - 78, '#4cc9f0', 2.5)
  }

  const chartY = h * 0.78
  const chartH = h * 0.16
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.25)'
  ctx.beginPath()
  ctx.moveTo(40, chartY + 0.5)
  ctx.lineTo(w - 40, chartY + 0.5)
  ctx.stroke()
  if (history.length > 1) {
    const max = Math.max(0.5, ...history.map(Math.abs))
    ctx.beginPath()
    history.forEach((value, i) => {
      const px = 40 + (i / 160) * (w - 80)
      const py = chartY - (value / max) * chartH
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.85)'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(L('induced EMF', 'प्रेरित विद्युत वाहक बल'), 40, chartY - chartH - 8)

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 230, 14, 216, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('emi.target')} ${target.toFixed(2)} V`, w - 220, 33)
  }
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  x += dir * state.speed * dt
  if (x > 3) { x = 3; dir = -1 }
  if (x < -3) { x = -3; dir = 1 }
  history.push(emf())
  if (history.length > 160) history.shift()
  shell.requestDraw()
  if (now - lastEq > 150) {
    update()
    lastEq = now
  }
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.electromagnetic-induction'),
  subtitle: t('sub.electromagnetic-induction'),
  sliders: [
    { id: 'speed', label: t('emi.speed'), min: 0.5, max: 5, step: 0.1, value: state.speed, format: (v) => v.toFixed(1) },
    { id: 'turns', label: t('emi.turns'), min: 5, max: 50, step: 1, value: state.turns, format: (v) => String(Math.round(v)) },
    { id: 'strength', label: t('emi.strength'), min: 0.5, max: 2, step: 0.1, value: state.strength, format: (v) => v.toFixed(1) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.emi',
  onInput: (id, value) => {
    if (id === 'speed') state.speed = Number(value)
    else if (id === 'turns') state.turns = Number(value)
    else if (id === 'strength') state.strength = Number(value)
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
      target = null
      Object.assign(state, { speed: 2, turns: 20, strength: 1 })
      shell.setValue('speed', 2)
      shell.setValue('turns', 20)
      shell.setValue('strength', 1)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.5 + Math.random() * 3) * 100) / 100
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} \\varepsilon = -N\\dfrac{d\\Phi}{dt} = ${emf().toFixed(2)}\\ \\text{V} \\\\ \\Phi = ${(flux(x) * 1000).toFixed(1)}\\ \\text{mWb} \\qquad N = ${state.turns} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - (Math.abs(peakEmf() - target) / target) * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
