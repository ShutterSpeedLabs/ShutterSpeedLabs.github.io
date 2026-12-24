import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

const N0 = 120
const state = { halfLife: 4, time: 8 }
let challenge = false
let target: number | null = null
const view = { gx0: 0, gx1: 1, gy0: 0, gy1: 0 }

const remaining = () => N0 * Math.pow(0.5, state.time / state.halfLife)
const percent = () => 100 * Math.pow(0.5, state.time / state.halfLife)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = 56
  const top = 70
  const cols = 12
  const rows = 10
  const spacing = Math.min((w * 0.4) / cols, (h * 0.5) / rows)
  const intact = Math.round(remaining())

  for (let i = 0; i < N0; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const px = left + col * spacing
    const py = top + row * spacing
    ctx.beginPath()
    ctx.arc(px, py, Math.max(2.5, spacing * 0.26), 0, Math.PI * 2)
    ctx.fillStyle = i < intact ? 'rgba(76, 201, 240, 0.9)' : 'rgba(147, 164, 188, 0.18)'
    ctx.fill()
  }

  const gx0 = w * 0.55
  const gx1 = w - 40
  const gy0 = h * 0.18
  const gy1 = h * 0.68
  Object.assign(view, { gx0, gx1, gy0, gy1 })
  const toX = (tt: number) => gx0 + (tt / 40) * (gx1 - gx0)
  const toY = (nn: number) => gy1 - (nn / N0) * (gy1 - gy0)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(gx0, gy1 + 0.5)
  ctx.lineTo(gx1, gy1 + 0.5)
  ctx.moveTo(gx0 + 0.5, gy0)
  ctx.lineTo(gx0 + 0.5, gy1)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.font = '11px system-ui, sans-serif'
  for (let tt = 0; tt <= 40; tt += 10) ctx.fillText(String(tt), toX(tt) - 4, gy1 + 16)
  ctx.fillText(t('half.timeAxis'), gx1 - 44, gy1 + 32)
  ctx.fillText(String(N0), gx0 - 26, gy0 + 4)

  ctx.beginPath()
  for (let tt = 0; tt <= 40; tt += 0.25) {
    const px = toX(tt)
    const py = toY(N0 * Math.pow(0.5, tt / state.halfLife))
    if (tt === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.9)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  const px = toX(state.time)
  const py = toY(remaining())
  handle(ctx, px, py, '#f7b267')
  ctx.beginPath()
  ctx.arc(px, py, 6, 0, Math.PI * 2)
  ctx.fillStyle = '#f7b267'
  ctx.fill()

  for (let k = 1; k <= 4; k++) {
    const tt = k * state.halfLife
    if (tt > 40) break
    ctx.save()
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.35)'
    ctx.beginPath()
    ctx.moveTo(toX(tt), gy1)
    ctx.lineTo(toX(tt), toY(N0 * Math.pow(0.5, k)))
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.7)'
    ctx.font = '10px system-ui, sans-serif'
    ctx.fillText(`${(100 * Math.pow(0.5, k)).toFixed(1)}%`, toX(tt) + 4, toY(N0 * Math.pow(0.5, k)) - 6)
  }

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
    ctx.fillText(`${t('half.target')} ${target}%`, w - 220, 33)
  }
}

const shell = new SimShell({
  title: t('title.half-life'),
  subtitle: t('sub.half-life'),
  sliders: [
    { id: 'halfLife', label: t('half.halfLife'), min: 1, max: 10, step: 0.5, value: state.halfLife, format: (v) => v.toFixed(1) },
    { id: 'time', label: t('half.time'), min: 0, max: 40, step: 0.5, value: state.time, format: (v) => v.toFixed(1) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.half-life',
  onInput: (id, value) => {
    if (id === 'halfLife') state.halfLife = Number(value)
    else if (id === 'time') state.time = Number(value)
    update()
  },
  dragHint: L('Drag along the curve to move time', 'समय बदलने के लिए वक्र पर खींचें'),
  grab: (x, y) => (x > view.gx0 - 12 && x < view.gx1 + 12 && y > view.gy0 && y < view.gy1 + 24 ? 'time' : null),
  drag: (id, x) => shell.input(id, ((x - view.gx0) / (view.gx1 - view.gx0)) * 40),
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
      Object.assign(state, { halfLife: 4, time: 8 })
      shell.setValue('halfLife', 4)
      shell.setValue('time', 8)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  const options = [12.5, 25, 37.5, 50, 62.5, 75]
  return options[Math.floor(Math.random() * options.length)]
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} N = N_0\\left(\\tfrac12\\right)^{t/T} \\\\ N = ${remaining().toFixed(1)} \\quad \\dfrac{t}{T} = ${(state.time / state.halfLife).toFixed(2)} \\quad ${percent().toFixed(1)}\\% \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(percent() - target) * 2)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
