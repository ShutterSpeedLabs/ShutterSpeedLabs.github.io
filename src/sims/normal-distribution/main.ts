import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

const state = { mean: 0, sd: 1, x: 2 }
let challenge = false
let target: number | null = null
const view = { x0: 0, x1: 1, topY: 0, baseY: 0 }

function erf(x: number): number {
  const sign = x < 0 ? -1 : 1
  const ax = Math.abs(x)
  const p = 0.3275911
  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const tt = 1 / (1 + p * ax)
  const y = 1 - ((((a5 * tt + a4) * tt + a3) * tt + a2) * tt + a1) * tt * Math.exp(-ax * ax)
  return sign * y
}

const phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2))
const zScore = () => (state.x - state.mean) / state.sd
const pOne = () => 1 - phi(zScore())
const pTwo = () => 2 * Math.min(phi(zScore()), 1 - phi(zScore()))

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const x0 = 46
  const x1 = w - 30
  const baseY = h * 0.68
  const topY = h * 0.16
  const lo = state.mean - 4 * state.sd
  const hi = state.mean + 4 * state.sd
  Object.assign(view, { x0, x1, topY, baseY })
  const toX = (x: number) => x0 + ((x - lo) / (hi - lo)) * (x1 - x0)
  const pdf = (x: number) => Math.exp(-((x - state.mean) ** 2) / (2 * state.sd * state.sd)) / (state.sd * Math.sqrt(2 * Math.PI))
  const peak = pdf(state.mean)
  const toY = (y: number) => baseY - (y / peak) * (baseY - topY)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x0, baseY + 0.5)
  ctx.lineTo(x1, baseY + 0.5)
  ctx.stroke()

  const shade = (from: number, to: number, color: string) => {
    for (let px = toX(from); px < toX(to); px += 1) {
      const x = lo + ((px - x0) / (x1 - x0)) * (hi - lo)
      const y = toY(pdf(x))
      ctx.fillStyle = color
      ctx.fillRect(px, y, 1, baseY - y)
    }
  }
  // The two-tailed p-value: everything at least as far from the mean as x, on both sides.
  const distance = Math.abs(state.x - state.mean)
  shade(state.mean + distance, hi, 'rgba(242, 95, 92, 0.35)')
  shade(lo, state.mean - distance, 'rgba(242, 95, 92, 0.35)')

  ctx.beginPath()
  for (let px = x0; px <= x1; px += 1) {
    const x = lo + ((px - x0) / (x1 - x0)) * (hi - lo)
    const y = toY(pdf(x))
    if (px === x0) ctx.moveTo(px, y)
    else ctx.lineTo(px, y)
  }
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 2.5
  ctx.stroke()

  const vline = (value: number, color: string, dash: number[] = []) => {
    if (value < lo || value > hi) return
    ctx.save()
    ctx.setLineDash(dash)
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(toX(value), topY - 10)
    ctx.lineTo(toX(value), baseY)
    ctx.stroke()
    ctx.restore()
  }
  vline(state.mean, 'rgba(76, 201, 240, 0.7)')
  vline(state.mean - 1.96 * state.sd, 'rgba(242, 95, 92, 0.5)', [4, 4])
  vline(state.mean + 1.96 * state.sd, 'rgba(242, 95, 92, 0.5)', [4, 4])
  vline(state.x, '#f7b267')
  handle(ctx, toX(state.x), (topY + baseY) / 2, '#f7b267')

  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`x = ${state.x.toFixed(1)}`, Math.min(toX(state.x) + 6, x1 - 50), topY - 4)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.9)'
  ctx.fillText(`μ = ${state.mean.toFixed(1)}`, Math.min(toX(state.mean) + 6, x1 - 50), baseY + 16)

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText('±1.96σ (α = 0.05)', x0, baseY + 34)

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
    ctx.fillText(`${t('norm.target')} p = ${target}`, w - 220, 33)
  }
}

const shell = new SimShell({
  title: t('title.normal-distribution'),
  subtitle: t('sub.normal-distribution'),
  sliders: [
    { id: 'mean', label: t('norm.mean'), min: -3, max: 3, step: 0.5, value: state.mean, format: (v) => v.toFixed(1) },
    { id: 'sd', label: t('norm.sd'), min: 0.5, max: 2.5, step: 0.5, value: state.sd, format: (v) => v.toFixed(1) },
    { id: 'x', label: t('norm.x'), min: -4, max: 4, step: 0.1, value: state.x, format: (v) => v.toFixed(1) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.normal-distribution',
  onInput: (id, value) => {
    if (id === 'mean') state.mean = Number(value)
    else if (id === 'sd') state.sd = Number(value)
    else if (id === 'x') state.x = Number(value)
    update()
  },
  dragHint: L('Drag the orange line', 'नारंगी रेखा को खींचें'),
  grab: (px, py) => {
    const line = view.x0 + ((zScore() + 4) / 8) * (view.x1 - view.x0)
    return Math.abs(px - line) < 18 && py > view.topY - 20 && py < view.baseY + 10 ? 'x' : null
  },
  drag: (id, px) => {
    const z = ((px - view.x0) / (view.x1 - view.x0)) * 8 - 4
    shell.input(id, state.mean + z * state.sd)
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
      Object.assign(state, { mean: 0, sd: 1, x: 2 })
      shell.setValue('mean', 0)
      shell.setValue('sd', 1)
      shell.setValue('x', 2)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  const options = [0.01, 0.05, 0.1, 0.2, 0.5]
  return options[Math.floor(Math.random() * options.length)]
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} z = \\dfrac{x - \\mu}{\\sigma} = ${zScore().toFixed(2)} \\\\ p_{two} = ${pTwo().toFixed(3)} \\qquad P(X \\ge x) = ${pOne().toFixed(3)} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - (Math.abs(pTwo() - target) / target) * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
