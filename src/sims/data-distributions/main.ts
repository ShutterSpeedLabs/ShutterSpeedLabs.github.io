import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle, near } from '../../lib/draw'
import { t, L } from '../../lib/i18n'

const state = { v: [3, 7, 7, 12, 18] }
let challenge = false
let target: number | null = null
const view = { left: 0, right: 1 }
let dots: { id: string; x: number; y: number }[] = []

function stats() {
  const v = state.v
  const mean = v.reduce((a, b) => a + b, 0) / v.length
  const sorted = [...v].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]
  const freq = new Map<number, number>()
  for (const x of sorted) freq.set(x, (freq.get(x) ?? 0) + 1)
  const modeCount = Math.max(...freq.values())
  const modes = [...freq].filter(([, count]) => count === modeCount).map(([x]) => x)
  const range = sorted[sorted.length - 1] - sorted[0]
  const sd = Math.sqrt(v.reduce((a, x) => a + (x - mean) ** 2, 0) / v.length)
  return { mean, median, mode: modeCount > 1 ? modes.join(',\\ ') : `\\text{${L('none', 'नहीं')}}`, range, sd }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = 50
  const right = w - 40
  const lineY = h * 0.62
  const max = 20
  const toX = (x: number) => left + (x / max) * (right - left)
  Object.assign(view, { left, right })
  dots = []

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(left, lineY)
  ctx.lineTo(right, lineY)
  ctx.stroke()

  ctx.font = '11px system-ui, sans-serif'
  ctx.textAlign = 'center'
  for (let x = 0; x <= max; x += 2) {
    const px = toX(x)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.3)'
    ctx.beginPath()
    ctx.moveTo(px, lineY - 4)
    ctx.lineTo(px, lineY + 4)
    ctx.stroke()
    ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
    ctx.fillText(String(x), px, lineY + 18)
  }
  ctx.textAlign = 'left'

  const seen = new Map<number, number>()
  state.v.forEach((value, i) => {
    const row = seen.get(value) ?? 0
    seen.set(value, row + 1)
    const dot = { id: `v${i + 1}`, x: toX(value), y: lineY - 18 - row * 24 }
    dots.push(dot)
    handle(ctx, dot.x, dot.y, '#4cc9f0', 12)
    ctx.beginPath()
    ctx.arc(dot.x, dot.y, 8, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(76, 201, 240, 0.85)'
    ctx.fill()
  })

  const s = stats()
  const marker = (value: number, color: string, label: string, dy: number) => {
    const x = toX(value)
    ctx.save()
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, h * 0.16)
    ctx.lineTo(x, lineY)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = color
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(label, x + 5, h * 0.16 + dy)
  }

  if (challenge && target !== null) {
    ctx.save()
    ctx.setLineDash([3, 5])
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.7)'
    ctx.beginPath()
    ctx.moveTo(toX(target), h * 0.1)
    ctx.lineTo(toX(target), lineY)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.fillText(L('target', 'लक्ष्य'), toX(target) + 5, h * 0.1 + 10)
  }

  marker(s.mean, '#4cc9f0', `${L('mean', 'माध्य')} ${s.mean.toFixed(1)}`, 12)
  marker(s.median, '#f7b267', `${L('median', 'माध्यिका')} ${s.median}`, 30)
}

const shell = new SimShell({
  title: t('title.data-distributions'),
  subtitle: t('sub.data-distributions'),
  sliders: state.v.map((value, i) => ({
    id: `v${i + 1}`,
    label: t(`data.v${i + 1}`),
    min: 0,
    max: 20,
    step: 1,
    value,
    format: (v: number) => String(Math.round(v)),
  })),
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.data-distributions',
  onInput: (id, value) => {
    const i = Number(id.slice(1)) - 1
    if (i >= 0 && i < state.v.length) state.v[i] = Number(value)
    update()
  },
  dragHint: L('Drag the dots along the line', 'बिंदुओं को रेखा पर खींचें'),
  grab: (x, y) => dots.find((dot) => near(x, y, dot.x, dot.y, 14))?.id ?? null,
  drag: (id, x) => shell.input(id, ((x - view.left) / (view.right - view.left)) * 20),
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
      state.v = [3, 7, 7, 12, 18]
      state.v.forEach((v, i) => shell.setValue(`v${i + 1}`, v))
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return 2 + Math.floor(Math.random() * 17)
}

function update(): void {
  const s = stats()
  shell.setEquation(
    `\\begin{gathered} ${state.v.join(',\\ ')} \\\\ \\bar{x} = ${s.mean.toFixed(1)} \\qquad \\tilde{x} = ${s.median} \\qquad \\text{${L('mode', 'बहुलक')}} = ${s.mode} \\\\ \\text{${L('range', 'परिसर')}} = ${s.range} \\qquad \\sigma = ${s.sd.toFixed(1)} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(s.mean - target) * 10)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
