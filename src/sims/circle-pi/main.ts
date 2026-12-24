import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

const state = { r: 4, n: 6 }
let challenge = false
let target: number | null = null

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.3
  const cy = h * 0.46
  const R = Math.min(w * 0.2, h * 0.3)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.stroke()

  ctx.beginPath()
  for (let i = 0; i < state.n; i++) {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / state.n
    const px = cx + R * Math.cos(ang)
    const py = cy + R * Math.sin(ang)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fillStyle = 'rgba(76, 201, 240, 0.18)'
  ctx.fill()
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.strokeStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx + R, cy)
  ctx.stroke()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`r = ${state.r}`, cx + R / 2 - 12, cy - 8)

  const polyP = 2 * state.n * state.r * Math.sin(Math.PI / state.n)
  const polyA = 0.5 * state.n * state.r * state.r * Math.sin((2 * Math.PI) / state.n)
  const circC = 2 * Math.PI * state.r
  const circA = Math.PI * state.r * state.r

  const bx = w * 0.58
  const bw = w * 0.34
  const row = (y: number, label: string, ratio: number, detail: string, color: string) => {
    ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(label, bx, y - 8)
    ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
    ctx.fillRect(bx, y, bw, 12)
    ctx.fillStyle = color
    ctx.fillRect(bx, y, bw * Math.min(1, ratio), 12)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
    ctx.lineWidth = 1
    ctx.strokeRect(bx + 0.5, y + 0.5, bw - 1, 11)
    ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
    ctx.font = '11px system-ui, sans-serif'
    ctx.fillText(detail, bx, y + 26)
  }

  const share = (part: number, whole: string) => {
    const percent = `${(part * 100).toFixed(1)}%`
    return L(`${percent} of ${whole}`, `${whole} का ${percent}`)
  }
  row(h * 0.26, L('Perimeter', 'परिमाप'), polyP / circC, share(polyP / circC, '2πr'), '#4cc9f0')
  row(h * 0.46, L('Area', 'क्षेत्रफल'), polyA / circA, share(polyA / circA, 'πr²'), '#f7b267')

  ctx.fillStyle = '#4cc9f0'
  ctx.font = '600 16px system-ui, sans-serif'
  ctx.fillText(`π ≈ ${(polyP / (2 * state.r)).toFixed(3)}`, bx, h * 0.68)
  ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(L('from perimeter ÷ diameter', 'परिमाप ÷ व्यास से'), bx, h * 0.68 + 16)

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
    ctx.fillText(`${L('Target π', 'लक्ष्य π')} ≈ ${target.toFixed(3)}`, w - 200, 33)
  }
}

const shell = new SimShell({
  title: t('title.circle-pi'),
  subtitle: t('sub.circle-pi'),
  sliders: [
    { id: 'r', label: t('circle.r'), min: 1, max: 6, step: 0.5, value: state.r, format: (v) => v.toFixed(1) },
    { id: 'n', label: t('circle.n'), min: 3, max: 48, step: 1, value: state.n, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.circle-pi',
  onInput: (id, value) => {
    if (id === 'r') state.r = Number(value)
    else if (id === 'n') state.n = Number(value)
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
      Object.assign(state, { r: 4, n: 6 })
      shell.setValue('r', 4)
      shell.setValue('n', 6)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((2.9 + Math.random() * 0.22) * 1000) / 1000
}

function update(): void {
  const polyP = 2 * state.n * state.r * Math.sin(Math.PI / state.n)
  const polyA = 0.5 * state.n * state.r * state.r * Math.sin((2 * Math.PI) / state.n)
  const estimate = polyP / (2 * state.r)
  shell.setEquation(
    `\\begin{gathered} C = 2\\pi r = ${(2 * Math.PI * state.r).toFixed(2)} \\qquad p = ${polyP.toFixed(2)} \\\\ A = \\pi r^2 = ${(Math.PI * state.r * state.r).toFixed(2)} \\qquad a = ${polyA.toFixed(2)} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(estimate - target) * 200)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
