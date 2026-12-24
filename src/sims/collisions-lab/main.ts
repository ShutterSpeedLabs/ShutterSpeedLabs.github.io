import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { arrow } from '../../lib/draw'
import { t, L } from '../../lib/i18n'

const CART = 1.4
const state = { m1: 2, m2: 4, v1: 4, v2: -2, e: 1 }
let x1 = -6
let x2 = 6
let u1 = state.v1
let u2 = state.v2
let collided = false
let flash = 0
let lastTime = 0
let runTime = 0
let sinceHit = 0

// Cart 1 starts on the left, so the carts only meet if it closes the gap.
const willCollide = () => state.v1 > state.v2
const finalV1 = () =>
  willCollide()
    ? ((state.m1 - state.e * state.m2) * state.v1 + (1 + state.e) * state.m2 * state.v2) /
      (state.m1 + state.m2)
    : state.v1
const finalV2 = () =>
  willCollide()
    ? ((state.m2 - state.e * state.m1) * state.v2 + (1 + state.e) * state.m1 * state.v1) /
      (state.m1 + state.m2)
    : state.v2

function resetPositions(): void {
  x1 = -6
  x2 = 6
  u1 = state.v1
  u2 = state.v2
  collided = false
  flash = 0
  runTime = 0
  sinceHit = 0
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = 40
  const right = w - 40
  const groundY = h * 0.62
  const toX = (m: number) => left + ((m + 10) / 20) * (right - left)
  const cartW = ((right - left) / 20) * CART
  const cartH = 44

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(left, groundY + 0.5)
  ctx.lineTo(right, groundY + 0.5)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.font = '11px system-ui, sans-serif'
  for (let m = -10; m <= 10; m += 2) {
    ctx.fillText(String(m), toX(m) - 5, groundY + 18)
  }

  const cart = (px: number, color: string, label: string, vel: number, mass: number) => {
    const cx = toX(px)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(cx - cartW / 2, groundY - cartH, cartW, cartH, 7)
    ctx.fill()
    ctx.fillStyle = '#04121a'
    ctx.font = '700 12px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(label, cx, groundY - cartH / 2 + 4)
    ctx.textAlign = 'left'
    ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
    ctx.font = '11px system-ui, sans-serif'
    ctx.fillText(`${mass} kg`, cx - 12, groundY + 32)
    if (Math.abs(vel) > 0.05) {
      const dir = Math.sign(vel)
      arrow(ctx, cx, groundY - cartH - 16, cx + dir * (18 + Math.abs(vel) * 8), groundY - cartH - 16, color, 2)
      ctx.fillStyle = color
      ctx.fillText(`${vel.toFixed(1)} m/s`, cx + dir * 10 - (dir < 0 ? 52 : 0), groundY - cartH - 24)
    }
  }

  cart(x1, 'rgba(76, 201, 240, 0.85)', 'm₁', u1, state.m1)
  cart(x2, 'rgba(247, 178, 103, 0.85)', 'm₂', u2, state.m2)

  if (flash > 0) {
    const fx = toX((x1 + x2) / 2)
    ctx.beginPath()
    ctx.arc(fx, groundY - cartH / 2, 14 + (1 - flash) * 40, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255, 255, 255, ${flash * 0.7})`
    ctx.lineWidth = 3
    ctx.stroke()
  }

  if (challenge && challengeTarget !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 220, 14, 206, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L("Target v₂'", "लक्ष्य v₂'")} = ${challengeTarget.toFixed(2)} m/s`, w - 210, 33)
  }
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.04, (now - lastTime) / 1000)
  lastTime = now
  x1 += u1 * dt
  x2 += u2 * dt
  if (!collided && x2 - x1 <= CART && u1 > u2) {
    u1 = finalV1()
    u2 = finalV2()
    collided = true
    flash = 1
    x2 = x1 + CART
    update()
  }
  flash = Math.max(0, flash - dt * 2)
  runTime += dt
  if (collided) sinceHit += dt
  // Replay once both carts have left the track, on either side, or nothing more will happen.
  const bothGone = Math.abs(x1) > 11 && Math.abs(x2) > 11
  if (bothGone || sinceHit > 6 || (!willCollide() && runTime > 6)) resetPositions()
  shell.requestDraw()
  requestAnimationFrame(tick)
}

let challenge = false
let challengeTarget: number | null = null

const shell = new SimShell({
  title: t('title.collisions-lab'),
  subtitle: t('sub.collisions-lab'),
  sliders: [
    { id: 'm1', label: t('coll.m1'), min: 1, max: 10, step: 1, value: state.m1, format: (v) => `${Math.round(v)} kg` },
    { id: 'm2', label: t('coll.m2'), min: 1, max: 10, step: 1, value: state.m2, format: (v) => `${Math.round(v)} kg` },
    { id: 'v1', label: t('coll.v1'), min: -5, max: 5, step: 0.5, value: state.v1, format: (v) => `${v.toFixed(1)} m/s` },
    { id: 'v2', label: t('coll.v2'), min: -5, max: 5, step: 0.5, value: state.v2, format: (v) => `${v.toFixed(1)} m/s` },
    { id: 'e', label: t('coll.e'), min: 0, max: 1, step: 0.1, value: state.e, format: (v) => v.toFixed(1) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.collisions-lab',
  onInput: (id, value) => {
    if (id === 'm1') state.m1 = Number(value)
    else if (id === 'm2') state.m2 = Number(value)
    else if (id === 'v1') state.v1 = Number(value)
    else if (id === 'v2') state.v2 = Number(value)
    else if (id === 'e') state.e = Number(value)
    resetPositions()
    update()
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && challengeTarget === null) challengeTarget = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      challengeTarget = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { m1: 2, m2: 4, v1: 4, v2: -2, e: 1 })
      shell.setValue('m1', 2)
      shell.setValue('m2', 4)
      shell.setValue('v1', 4)
      shell.setValue('v2', -2)
      shell.setValue('e', 1)
      shell.setButtonLabel('challenge', t('shell.challenge'))
      resetPositions()
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((Math.random() * 10 - 5) * 10) / 10
}

function update(): void {
  const v1f = finalV1()
  const v2f = finalV2()
  const p = state.m1 * state.v1 + state.m2 * state.v2
  const keBefore = 0.5 * state.m1 * state.v1 ** 2 + 0.5 * state.m2 * state.v2 ** 2
  const keAfter = 0.5 * state.m1 * v1f ** 2 + 0.5 * state.m2 * v2f ** 2
  shell.setEquation(
    `\\begin{gathered} p = m_1v_1 + m_2v_2 = ${p.toFixed(1)}\\ \\text{kg·m/s} \\\\ v_1' = ${v1f.toFixed(2)}\\ \\text{m/s} \\qquad v_2' = ${v2f.toFixed(2)}\\ \\text{m/s} \\\\ KE = ${keBefore.toFixed(1)}\\ \\text{J} \\to ${keAfter.toFixed(1)}\\ \\text{J}${willCollide() ? '' : ` \\\\ \\text{${L('the carts never meet', 'गाड़ियाँ कभी नहीं टकरातीं')}}`} \\end{gathered}`,
  )
  if (challenge && challengeTarget !== null)
    shell.showScore(true, willCollide() ? Math.max(0, Math.round(100 - Math.abs(v2f - challengeTarget) * 10)) : 0)
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
