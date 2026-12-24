import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { sx: 60, sy: -20, txy: 30, angle: 0 }
const state = { ...START }
let challenge = false
let time = 0
let lastTime = 0
const view = { ox: 0, oy: 0, scale: 1, ex: 0, ey: 0, size: 1 }

const center = () => (state.sx + state.sy) / 2
const radius = () => Math.hypot((state.sx - state.sy) / 2, state.txy)
/** Pull and shear on the side whose outward direction has turned by an angle (anticlockwise, in radians). */
function stress(angle: number): { normal: number; shear: number } {
  const half = (state.sx - state.sy) / 2
  return {
    normal: center() + half * Math.cos(2 * angle) + state.txy * Math.sin(2 * angle),
    shear: -half * Math.sin(2 * angle) + state.txy * Math.cos(2 * angle),
  }
}
const rad = () => (state.angle * Math.PI) / 180
const show = (value: number) => String(Math.round(value) || 0).replace('-', '−')

const PULL = '#4cc9f0'
const PUSH = '#f87171'
const SHEAR = '#f7b267'

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const { angle } = state
  const [a, b] = [stress(rad()), stress(rad() + Math.PI / 2)]

  // The little square of material, turned by the angle.
  const size = narrow ? Math.min(w * 0.17, h * 0.17) : Math.min(w * 0.13, h * 0.24)
  const ex = narrow ? w * 0.25 : w * 0.23
  const ey = narrow ? h * 0.27 : h * 0.47
  Object.assign(view, { ex, ey, size })
  const biggest = Math.max(20, Math.abs(center()) + radius())
  ctx.save()
  ctx.translate(ex, ey)
  ctx.rotate(-rad())
  ctx.fillStyle = 'rgba(160, 190, 230, 0.18)'
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.lineWidth = 2.5
  ctx.fillRect(-size / 2, -size / 2, size, size)
  ctx.strokeRect(-size / 2, -size / 2, size, size)
  const long = (value: number) => (Math.abs(value) / biggest) * size * 0.62
  for (const [turn, side] of [[0, a], [-Math.PI / 2, b], [Math.PI, a], [Math.PI / 2, b]] as const) {
    ctx.save()
    ctx.rotate(turn)
    const edge = size / 2 + 4
    const reach = long(side.normal)
    if (reach > 4) {
      if (side.normal > 0) arrow(ctx, edge, 0, edge + reach + 6, 0, PULL, 3.5)
      else arrow(ctx, edge + reach + 6, 0, edge, 0, PUSH, 3.5)
    }
    // Shear on neighbouring sides is equal and turns the other way, so the square does not spin.
    const slide = Math.min(size * 0.42, long(side.shear)) * Math.sign(side.shear)
    if (Math.abs(slide) > 3) arrow(ctx, edge + 2, slide, edge + 2, -slide, SHEAR, 2.5)
    ctx.restore()
  }
  ctx.restore()
  const grip = { x: ex + Math.cos(rad()) * size * 0.5, y: ey - Math.sin(rad()) * size * 0.5 }
  handle(ctx, grip.x, grip.y, '#4ade80')
  ctx.font = `600 ${narrow ? 12 : 15}px system-ui, sans-serif`
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.textAlign = 'center'
  ctx.fillText(`θ = ${angle}°`, ex, narrow ? h * 0.52 : h - 22)

  // Mohr's circle: normal stress to the right, shear stress downwards for the side that faces us.
  const [bw, bh] = narrow ? [w - 24, h * 0.44] : [w * 0.5, h - (challenge ? 86 : 50)]
  const bx = narrow ? 12 : w * 0.48
  const by = narrow ? h * 0.55 : challenge ? 56 : 22
  const reach = Math.max(radius(), 12)
  const low = Math.min(0, center() - reach)
  const high = Math.max(0, center() + reach)
  const scale = Math.min((bw - (narrow ? 130 : 150)) / (high - low), (bh - 28) / (2 * reach))
  const oy = by + bh / 2
  const ox = bx + bw / 2 - ((low + high) / 2) * scale
  Object.assign(view, { ox, oy, scale })
  const X = (value: number) => ox + value * scale
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.55)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(bx, oy)
  ctx.lineTo(bx + bw, oy)
  ctx.moveTo(ox, by)
  ctx.lineTo(ox, by + bh)
  ctx.stroke()
  ctx.strokeStyle = '#a78bfa'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(X(center()), oy, radius() * scale, 0, Math.PI * 2)
  ctx.stroke()
  const point = { x: X(a.normal), y: oy + a.shear * scale }
  const other = { x: X(b.normal), y: oy + b.shear * scale }
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.8)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(point.x, point.y)
  ctx.lineTo(other.x, other.y)
  ctx.stroke()
  for (const [at, color] of [[point, '#4ade80'], [other, 'rgba(232, 238, 247, 0.9)']] as const) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(at.x, at.y, 6, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#a78bfa'
  ctx.font = `700 ${narrow ? 12 : 14}px system-ui, sans-serif`
  for (const [value, name, dir] of [[center() + radius(), 'σ₁', 1], [center() - radius(), 'σ₂', -1]] as const) {
    ctx.beginPath()
    ctx.arc(X(value), oy, 4.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.textAlign = dir > 0 ? 'left' : 'right'
    ctx.fillText(`${name} = ${show(value)}`, Math.max(bx + (dir < 0 ? 62 : 0), Math.min(bx + bw - (dir > 0 ? 62 : 0), X(value) + dir * 7)), oy - 9)
  }
  ctx.fillStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('σ (MPa) →', bx + bw, oy + 15)
  ctx.textAlign = 'left'
  ctx.fillText('τ ↓', Math.min(ox + 5, bx + bw - 26), by + bh - 3)
  if (challenge) targetBadge(ctx, L('Turn until the shear is zero', 'अपरूपण शून्य होने तक घुमाएँ'), w)
}

const shell = new SimShell({
  title: t('title.mohrs-circle'),
  subtitle: t('sub.mohrs-circle'),
  sliders: [
    { id: 'angle', label: L('Turn the square θ', 'वर्ग को घुमाएँ θ'), min: 0, max: 180, step: 1, value: START.angle, format: (v) => `${v}°` },
    { id: 'sx', label: L('Stress σx', 'प्रतिबल σx'), min: -100, max: 100, step: 5, value: START.sx, format: (v) => `${v} MPa` },
    { id: 'sy', label: L('Stress σy', 'प्रतिबल σy'), min: -100, max: 100, step: 5, value: START.sy, format: (v) => `${v} MPa` },
    { id: 'txy', label: L('Shear stress τxy', 'अपरूपण प्रतिबल τxy'), min: -60, max: 60, step: 5, value: START.txy, format: (v) => `${v} MPa` },
  ],
  buttons: [
    { id: 'spin', label: L('Turn slowly', 'धीरे घुमाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.mohrs-circle',
  dragHint: L('Drag the side of the square', 'वर्ग की भुजा को खींचें'),
  onInput: (id, value) => {
    spinning = false
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (x, y) => (near(x, y, view.ex + Math.cos(rad()) * view.size * 0.5, view.ey - Math.sin(rad()) * view.size * 0.5, 28) ? 'side' : null),
  drag: (_, x, y) => {
    const turned = (Math.atan2(view.ey - y, x - view.ex) * 180) / Math.PI
    // Opposite sides carry the same stress, so half a turn covers everything.
    shell.input('angle', turned < 0 ? turned + 180 : turned)
  },
  onButton: (id) => {
    if (id === 'spin') spinning = !spinning
    else {
      spinning = false
      if (id === 'reset') {
        challenge = false
        apply(START)
      } else {
        const start = id === 'new' || !challenge
        challenge = start
        // New stresses, with the zero-shear angle somewhere else than here.
        if (start) {
          const pick = (limit: number) => 5 * Math.round((Math.random() * 2 - 1) * (limit / 5))
          do apply({ sx: pick(100), sy: pick(100), txy: pick(60), angle: 0 })
          while (radius() < 25 || Math.abs(state.txy) < 15)
        }
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})
let spinning = false

function apply(values: typeof START): void {
  Object.assign(state, values)
  for (const key of ['angle', 'sx', 'sy', 'txy'] as const) shell.setValue(key, values[key])
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (spinning) {
    time += dt * 24
    if (time >= 1) {
      state.angle = (state.angle + Math.floor(time)) % 180
      time %= 1
      shell.setValue('angle', state.angle)
      update()
    }
  }
  requestAnimationFrame(tick)
}

function update(): void {
  const { normal, shear } = stress(rad())
  shell.setEquation(
    `\\begin{gathered} \\sigma_\\theta = ${show(normal)} \\qquad \\tau_\\theta = ${show(shear)}\\ \\text{MPa} \\\\ \\sigma_1 = ${show(center() + radius())} \\qquad \\sigma_2 = ${show(center() - radius())} \\\\ \\tau_{max} = ${show(radius())}\\ \\text{MPa} \\end{gathered}`,
  )
  const part = radius() ? Math.abs(shear) / radius() : 0
  shell.showScore(challenge, part < 0.03 ? 100 : Math.max(0, Math.round(88 - part * 88)), !spinning)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
