import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { createPlot, drawAxes, handle, near, plotCurve, plotDot, type Plot } from '../../lib/draw'
import { t, L } from '../../lib/i18n'

type FnKey = 'square' | 'sin' | 'cube'

const functions: Record<FnKey, { label: string; latex: string; fn: (x: number) => number; d: (x: number) => number }> = {
  square: { label: 'x²', latex: 'x^2', fn: (x) => x * x, d: (x) => 2 * x },
  sin: { label: 'sin x', latex: '\\sin x', fn: Math.sin, d: Math.cos },
  cube: { label: 'x³', latex: 'x^3', fn: (x) => x * x * x, d: (x) => 3 * x * x },
}

const state = { fn: 'square' as FnKey, a: 1, h: 1 }
let challenge = false
let target: number | null = null
let view: Plot | null = null

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const plot = createPlot(w, h, -5, 5, -5, 5, 26)
  view = plot
  drawAxes(ctx, plot)
  const f = functions[state.fn]

  plotCurve(ctx, plot, f.fn, '#4cc9f0', 2.5)

  const tangent = (x: number) => f.fn(state.a) + f.d(state.a) * (x - state.a)
  plotCurve(ctx, plot, tangent, 'rgba(76, 201, 240, 0.5)', 1.5, [5, 5])

  const x2 = state.a + state.h
  const secant = (x: number) => f.fn(state.a) + ((f.fn(x2) - f.fn(state.a)) / state.h) * (x - state.a)
  plotCurve(ctx, plot, secant, 'rgba(247, 178, 103, 0.9)', 2)

  ctx.save()
  ctx.setLineDash([4, 4])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(plot.toX(state.a), plot.toY(f.fn(state.a)))
  ctx.lineTo(plot.toX(x2), plot.toY(f.fn(state.a)))
  ctx.lineTo(plot.toX(x2), plot.toY(f.fn(x2)))
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(`h = ${state.h.toFixed(1)}`, (plot.toX(state.a) + plot.toX(x2)) / 2 - 18, Math.max(14, Math.min(h - 6, plot.toY(f.fn(state.a)) + 16)))

  handle(ctx, plot.toX(state.a), plot.toY(f.fn(state.a)), '#f7b267')
  handle(ctx, plot.toX(x2), plot.toY(f.fn(x2)), '#f7b267')
  plotDot(ctx, plot, state.a, f.fn(state.a), '#f7b267', `(${state.a.toFixed(2)}, ${f.fn(state.a).toFixed(2)})`)
  plotDot(ctx, plot, x2, f.fn(x2), '#f7b267')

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
    ctx.fillText(`${L("Target f'(a)", "लक्ष्य f'(a)")} = ${target.toFixed(2)}`, w - 186, 33)
  }
}

const shell = new SimShell({
  title: t('title.derivative-visualizer'),
  subtitle: t('sub.derivative-visualizer'),
  sliders: [
    { id: 'a', label: t('deriv.a'), min: -4, max: 4, step: 0.25, value: state.a, format: (v) => v.toFixed(2) },
    { id: 'h', label: t('deriv.h'), min: 0.1, max: 3, step: 0.1, value: state.h, format: (v) => v.toFixed(1) },
  ],
  selects: [
    {
      id: 'fn',
      label: t('deriv.fn'),
      options: (Object.keys(functions) as FnKey[]).map((key) => ({ value: key, label: functions[key].label })),
      value: state.fn,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.derivative-visualizer',
  onInput: (id, value) => {
    if (id === 'a') state.a = Number(value)
    else if (id === 'h') state.h = Number(value)
    else if (id === 'fn') state.fn = value as FnKey
    update()
  },
  dragHint: L('Drag either point along the curve', 'किसी भी बिंदु को वक्र पर खींचें'),
  grab: (x, y) => {
    if (!view) return null
    const { fn } = functions[state.fn]
    const second = state.a + state.h
    if (near(x, y, view.toX(second), view.toY(fn(second)))) return 'h'
    return near(x, y, view.toX(state.a), view.toY(fn(state.a))) ? 'a' : null
  },
  drag: (id, x) => {
    if (view) shell.input(id, id === 'a' ? view.fromX(x) : view.fromX(x) - state.a)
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
      Object.assign(state, { fn: 'square', a: 1, h: 1 })
      shell.setValue('fn', 'square')
      shell.setValue('a', 1)
      shell.setValue('h', 1)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((Math.random() * 8 - 4) * 2) / 2
}

function update(): void {
  const f = functions[state.fn]
  const secant = (f.fn(state.a + state.h) - f.fn(state.a)) / state.h
  shell.setEquation(
    `\\begin{gathered} f(x) = ${f.latex} \\qquad a = ${state.a.toFixed(2)} \\\\ f'(a) = ${f.d(state.a).toFixed(2)} \\qquad h = ${state.h.toFixed(1)} \\\\ \\text{${L('secant', 'छेदक')}} = ${secant.toFixed(2)} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(f.d(state.a) - target) * 12)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
