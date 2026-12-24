import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

const state = { percent: 40, total: 50 }
let challenge = false
let target: number | null = null

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = 96
  const right = w - 40
  const width = right - left
  const barH = 34
  const yPct = h * 0.26
  const yAmt = h * 0.46
  const part = (state.percent / 100) * state.total

  const bar = (y: number, frac: number, color: string, caption: string) => {
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(left, y, width, barH, 8)
    ctx.clip()
    ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
    ctx.fillRect(left, y, width, barH)
    ctx.fillStyle = color
    ctx.fillRect(left, y, width * frac, barH)
    ctx.strokeStyle = 'rgba(11, 15, 20, 0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let i = 1; i < 10; i++) {
      const x = left + (i / 10) * width
      ctx.moveTo(x, y)
      ctx.lineTo(x, y + barH)
    }
    ctx.stroke()
    ctx.restore()
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(left + 0.75, y + 0.75, width - 1.5, barH - 1.5, 8)
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = '600 13px system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(caption, left - 12, y + barH / 2 + 5)
    ctx.textAlign = 'left'
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(L('PERCENT', 'प्रतिशत'), left, yPct - 10)
  ctx.fillText(`${L('AMOUNT OF', 'राशि')} ${fmt(state.total)}`, left, yAmt - 10)

  bar(yPct, state.percent / 100, '#4cc9f0', `${state.percent}%`)
  bar(yAmt, part / state.total, '#f7b267', fmt(part))

  const lineY = h * 0.74
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(left, lineY)
  ctx.lineTo(right, lineY)
  ctx.stroke()

  ctx.font = '11px system-ui, sans-serif'
  for (let i = 0; i <= 4; i++) {
    const x = left + (i / 4) * width
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
    ctx.beginPath()
    ctx.moveTo(x, lineY - 5)
    ctx.lineTo(x, lineY + 5)
    ctx.stroke()
    ctx.fillStyle = 'rgba(76, 201, 240, 0.85)'
    ctx.textAlign = 'center'
    ctx.fillText(`${i * 25}%`, x, lineY - 10)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.85)'
    ctx.fillText(fmt((state.total * i) / 4), x, lineY + 20)
    ctx.textAlign = 'left'
  }

  if (challenge && target !== null && target <= state.total) {
    const x = left + (target / state.total) * width
    ctx.save()
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.8)'
    ctx.beginPath()
    ctx.moveTo(x, yPct - 16)
    ctx.lineTo(x, lineY + 6)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.fillText(L('target', 'लक्ष्य'), x + 6, yPct - 12)
  }

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 196, 14, 182, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target', 'लक्ष्य')} = ${fmt(target)}`, w - 186, 33)
  }
}

const shell = new SimShell({
  title: t('title.ratio-percent'),
  subtitle: t('sub.ratio-percent'),
  sliders: [
    { id: 'percent', label: t('ratio.percent'), min: 0, max: 100, step: 1, value: state.percent, format: (v) => `${Math.round(v)}%` },
    { id: 'total', label: t('ratio.total'), min: 5, max: 200, step: 5, value: state.total, format: (v) => fmt(v) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.ratio-percent',
  onInput: (id, value) => {
    if (id === 'percent') state.percent = Number(value)
    else if (id === 'total') state.total = Number(value)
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
      Object.assign(state, { percent: 40, total: 50 })
      shell.setValue('percent', 40)
      shell.setValue('total', 50)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return (1 + Math.floor(Math.random() * 40)) * 5
}

function update(): void {
  const part = (state.percent / 100) * state.total
  shell.setEquation(
    `\\begin{gathered} ${state.percent}\\% \\text{ of } ${fmt(state.total)} = ${fmt(part)} \\\\ ${state.percent}\\% = \\dfrac{${state.percent}}{100} = ${(state.percent / 100).toFixed(2)} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(part - target) * 4)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
