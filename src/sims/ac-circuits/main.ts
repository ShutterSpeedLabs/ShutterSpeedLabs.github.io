import '../../styles/global.css'
import { arrow } from '../../lib/draw'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const state = { f: 50, R: 20, L: 0.2, C: 10 }
const V = 10
let challenge = false
let target: number | null = null

const omega = () => 2 * Math.PI * state.f
const XL = () => omega() * state.L
const XC = () => 1 / (omega() * state.C * 1e-6)
const Z = () => Math.hypot(state.R, XL() - XC())
const phi = () => Math.atan2(XL() - XC(), state.R)
const current = () => V / Z()
const f0 = () => 1 / (2 * Math.PI * Math.sqrt(state.L * state.C * 1e-6))

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const px = w * 0.27
  const py = h * 0.48
  const scale = Math.min(h * 0.24, w * 0.12) / Math.max(state.R, XL(), XC(), Z(), 1)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.3)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(px - 120, py + 0.5)
  ctx.lineTo(px + 120, py + 0.5)
  ctx.moveTo(px + 0.5, py - 120)
  ctx.lineTo(px + 0.5, py + 120)
  ctx.stroke()

  const vx = state.R * scale
  const vy = XL() * scale
  const vc = XC() * scale

  arrow(ctx, px, py, px + vx, py, '#4cc9f0', 2.5)
  arrow(ctx, px + vx, py, px + vx, py - vy, '#f7b267', 2.5)
  arrow(ctx, px + vx, py - vy, px + vx, py - vy + vc, '#a78bfa', 2.5)
  arrow(ctx, px, py, px + vx, py - vy + vc, '#e8eef7', 3)

  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText('V_R', px + vx / 2 - 8, py + 18)
  ctx.fillStyle = '#f7b267'
  ctx.fillText('V_L', px + vx + 8, py - vy / 2)
  ctx.fillStyle = '#a78bfa'
  ctx.fillText('V_C', px + vx + 8, py - vy + vc / 2)
  ctx.fillStyle = '#e8eef7'
  ctx.fillText('V', px + vx / 2 - 26, py - vy / 2 + vc / 2)

  const gx0 = w * 0.56
  const gx1 = w - 40
  const gy = h * 0.48
  const amp = Math.min(h * 0.22, 90)
  const toX = (ph: number) => gx0 + (ph / (2 * Math.PI)) * (gx1 - gx0)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.beginPath()
  ctx.moveTo(gx0, gy + 0.5)
  ctx.lineTo(gx1, gy + 0.5)
  ctx.stroke()

  const wave = (fn: (ph: number) => number, color: string, width: number, dash: number[] = []) => {
    ctx.save()
    ctx.setLineDash(dash)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    for (let i = 0; i <= 200; i++) {
      const ph = (i / 200) * 2 * Math.PI
      const x = toX(ph)
      const y = gy - fn(ph) * amp
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.restore()
  }
  const ph = phi()
  wave((p) => Math.sin(p), '#e8eef7', 2)
  wave((p) => Math.sin(p - ph), '#4cc9f0', 2)

  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.fillText('V(t)', gx0, gy - amp - 8)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText('I(t)', gx0 + 46, gy - amp - 8)

  const degrees = (ph * 180) / Math.PI
  ctx.fillStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillText(`${L('phase', 'कला')} φ = ${degrees.toFixed(1)}°`, gx0, gy + 34)
  if (Math.abs(state.f - f0()) < 2) {
    ctx.fillStyle = '#4ade80'
    ctx.font = '700 15px system-ui, sans-serif'
    ctx.fillText(t('ac.resonance'), gx0, gy + 60)
  }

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
    ctx.fillText(`${t('ac.target')} I = ${target.toFixed(3)} A`, w - 210, 33)
  }
}

const shell = new SimShell({
  title: t('title.ac-circuits'),
  subtitle: t('sub.ac-circuits'),
  sliders: [
    { id: 'f', label: t('ac.f'), min: 10, max: 200, step: 1, value: state.f, format: (v) => `${Math.round(v)} Hz` },
    { id: 'R', label: t('ac.r'), min: 5, max: 50, step: 1, value: state.R, format: (v) => `${Math.round(v)} Ω` },
    { id: 'L', label: t('ac.l'), min: 0.05, max: 0.5, step: 0.01, value: state.L, format: (v) => `${v.toFixed(2)} H` },
    { id: 'C', label: t('ac.c'), min: 2, max: 50, step: 1, value: state.C, format: (v) => `${Math.round(v)} µF` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.ac-circuits',
  onInput: (id, value) => {
    if (id === 'f') state.f = Number(value)
    else if (id === 'R') state.R = Number(value)
    else if (id === 'L') state.L = Number(value)
    else if (id === 'C') state.C = Number(value)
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
      Object.assign(state, { f: 50, R: 20, L: 0.2, C: 10 })
      shell.setValue('f', 50)
      shell.setValue('R', 20)
      shell.setValue('L', 0.2)
      shell.setValue('C', 10)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.05 + Math.random() * 0.35) * 1000) / 1000
}

function update(): void {
  const degrees = (phi() * 180) / Math.PI
  shell.setEquation(
    `\\begin{gathered} X_L = ${XL().toFixed(1)}\\ \\Omega \\quad X_C = ${XC().toFixed(1)}\\ \\Omega \\\\ Z = ${Z().toFixed(1)}\\ \\Omega \\quad \\varphi = ${degrees.toFixed(1)}^\\circ \\\\ I = ${current().toFixed(3)}\\ \\text{A} \\quad f_0 = ${f0().toFixed(1)}\\ \\text{Hz} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    const score = 100 - (Math.abs(current() - target) / target) * 100
    shell.showScore(true, Math.max(0, Math.round(score)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
