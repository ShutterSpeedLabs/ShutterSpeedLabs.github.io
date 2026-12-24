import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { createPlot, drawAxes, handle, near, plotCurve, plotDot, type Plot } from '../../lib/draw'
import { t, L } from '../../lib/i18n'

const state = { m: 1, b: 2, px: 4 }
let challenge = false
let target: { m: number; b: number } | null = null
let view: Plot | null = null

function fractionLatex(v: number): string {
  for (let den = 1; den <= 8; den++) {
    const num = Math.round(v * den)
    if (Math.abs(num / den - v) < 0.001) {
      if (den === 1) return String(num)
      return num < 0 ? `-\\dfrac{${-num}}{${den}}` : `\\dfrac{${num}}{${den}}`
    }
  }
  return v.toFixed(2)
}

function lineLatex(m: number, b: number): string {
  const slope = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '-x' : `${fractionLatex(m)}x`
  if (m === 0) return `y = ${b}`
  return `y = ${slope}${b === 0 ? '' : b > 0 ? ` + ${fractionLatex(b)}` : ` - ${fractionLatex(-b)}`}`
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const plot = createPlot(w, h, -10, 10, -10, 10, 26)
  view = plot
  drawAxes(ctx, plot)

  if (challenge && target) {
    plotCurve(ctx, plot, (x) => target!.m * x + target!.b, 'rgba(247, 178, 103, 0.6)', 2, [6, 6])
  }
  plotCurve(ctx, plot, (x) => state.m * x + state.b, '#4cc9f0', 2.5)

  const x0 = 0
  const y0 = state.b
  const x1 = state.px
  const y1 = state.m * x1 + state.b

  ctx.save()
  ctx.setLineDash([4, 4])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.7)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(plot.toX(x0), plot.toY(y0))
  ctx.lineTo(plot.toX(x1), plot.toY(y0))
  ctx.lineTo(plot.toX(x1), plot.toY(y1))
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`${L('run', 'क्षैतिज')} = ${x1}`, (plot.toX(x0) + plot.toX(x1)) / 2 - 20, plot.toY(y0) + 16)
  ctx.fillText(`${L('rise', 'ऊर्ध्वाधर')} = ${(y1 - y0).toFixed(1)}`, plot.toX(x1) + 6, (plot.toY(y0) + plot.toY(y1)) / 2)

  handle(ctx, plot.toX(x0), plot.toY(y0), '#f7b267')
  handle(ctx, plot.toX(x1), plot.toY(y1), '#4cc9f0')
  plotDot(ctx, plot, x0, y0, '#f7b267', `(0, ${y0})`)
  plotDot(ctx, plot, x1, y1, '#4cc9f0', `(${x1}, ${y1.toFixed(1)})`)
}

const shell = new SimShell({
  title: t('title.coordinate-plane'),
  subtitle: t('sub.coordinate-plane'),
  sliders: [
    { id: 'm', label: t('coord.m'), min: -3, max: 3, step: 0.25, value: state.m, format: (v) => v.toFixed(2) },
    { id: 'b', label: t('coord.b'), min: -5, max: 5, step: 0.5, value: state.b, format: (v) => v.toFixed(1) },
    { id: 'px', label: t('coord.px'), min: 1, max: 8, step: 1, value: state.px, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.coordinate-plane',
  onInput: (id, value) => {
    if (id === 'm') state.m = Number(value)
    else if (id === 'b') state.b = Number(value)
    else if (id === 'px') state.px = Number(value)
    update()
  },
  dragHint: L('Drag the two dots on the line', 'रेखा के दोनों बिंदु खींचें'),
  grab: (x, y) => {
    if (!view) return null
    if (near(x, y, view.toX(state.px), view.toY(state.m * state.px + state.b))) return 'm'
    return near(x, y, view.toX(0), view.toY(state.b)) ? 'b' : null
  },
  drag: (id, _x, y) => {
    if (!view) return
    shell.input(id, id === 'b' ? view.fromY(y) : (view.fromY(y) - state.b) / state.px)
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
      Object.assign(state, { m: 1, b: 2, px: 4 })
      shell.setValue('m', 1)
      shell.setValue('b', 2)
      shell.setValue('px', 4)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): { m: number; b: number } {
  return {
    m: Math.round((Math.random() * 4 - 2) * 4) / 4,
    b: Math.round((Math.random() * 8 - 4) * 2) / 2,
  }
}

function update(): void {
  const y = state.m * state.px + state.b
  shell.setEquation(
    `\\begin{gathered} ${lineLatex(state.m, state.b)} \\\\ (${state.px},\\ ${y.toFixed(1)}) \\qquad m = ${fractionLatex(state.m)} \\qquad b = ${fractionLatex(state.b)} \\end{gathered}`,
  )
  if (challenge && target) {
    const score = 100 - (Math.abs(state.m - target.m) * 12 + Math.abs(state.b - target.b) * 5)
    shell.showScore(true, Math.max(0, Math.round(score)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
