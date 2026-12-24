import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { createPlot, drawAxes, handle, near, plotCurve, plotDot, type Plot } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

const state = { a: 1, b: 0, c: -4 }
let challenge = false
let target: { a: number; b: number; c: number } | null = null
let view: Plot | null = null

const f = (p: { a: number; b: number; c: number }, x: number) => p.a * x * x + p.b * x + p.c

function aTerm(a: number): string {
  if (a === 1) return 'x^2'
  if (a === -1) return '-x^2'
  return `${a}x^2`
}

function bTerm(b: number): string {
  if (b === 0) return ''
  if (b === 1) return ' + x'
  if (b === -1) return ' - x'
  return b > 0 ? ` + ${b}x` : ` - ${-b}x`
}

function cTerm(c: number): string {
  if (c === 0) return ''
  return c > 0 ? ` + ${c}` : ` - ${-c}`
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const plot = createPlot(w, h, -10, 10, -10, 10, 26)
  view = plot
  drawAxes(ctx, plot)

  if (challenge && target) {
    plotCurve(ctx, plot, (x) => f(target!, x), 'rgba(247, 178, 103, 0.55)', 2, [6, 6])
  }
  plotCurve(ctx, plot, (x) => f(state, x), '#4cc9f0', 2.5)

  if (state.a !== 0) {
    const vx = -state.b / (2 * state.a)
    const vy = f(state, vx)
    ctx.save()
    ctx.setLineDash([4, 6])
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.45)'
    ctx.beginPath()
    ctx.moveTo(plot.toX(vx), plot.toY(plot.yMin))
    ctx.lineTo(plot.toX(vx), plot.toY(plot.yMax))
    ctx.stroke()
    ctx.restore()
    handle(ctx, plot.toX(vx), plot.toY(vy), '#f7b267')
    plotDot(ctx, plot, vx, vy, '#f7b267', `(${vx.toFixed(1)}, ${vy.toFixed(1)})`)
  }

  const disc = state.b * state.b - 4 * state.a * state.c
  if (disc >= 0 && state.a !== 0) {
    const r1 = (-state.b + Math.sqrt(disc)) / (2 * state.a)
    const r2 = (-state.b - Math.sqrt(disc)) / (2 * state.a)
    plotDot(ctx, plot, r1, 0, '#4ade80')
    plotDot(ctx, plot, r2, 0, '#4ade80')
  }
}

const shell = new SimShell({
  title: t('title.quadratic-explorer'),
  subtitle: t('sub.quadratic-explorer'),
  sliders: [
    { id: 'a', label: t('quad.a'), min: -2, max: 2, step: 0.25, value: state.a, format: (v) => v.toFixed(2) },
    { id: 'b', label: t('quad.b'), min: -6, max: 6, step: 0.5, value: state.b, format: (v) => v.toFixed(1) },
    { id: 'c', label: t('quad.c'), min: -8, max: 8, step: 0.5, value: state.c, format: (v) => v.toFixed(1) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.quadratic-explorer',
  onInput: (id, value) => {
    if (id === 'a') state.a = Number(value)
    else if (id === 'b') state.b = Number(value)
    else if (id === 'c') state.c = Number(value)
    update()
  },
  dragHint: L('Drag the vertex', 'शीर्ष को खींचें'),
  grab: (x, y) => {
    if (!view || state.a === 0) return null
    const vx = -state.b / (2 * state.a)
    return near(x, y, view.toX(vx), view.toY(f(state, vx))) ? 'vertex' : null
  },
  drag: (_handle, x, y) => {
    if (!view) return
    // Keep a fixed and solve y = a(x − vx)² + vy for b and c.
    shell.input('b', -2 * state.a * view.fromX(x))
    shell.input('c', view.fromY(y) + (state.b * state.b) / (4 * state.a))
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
      Object.assign(state, { a: 1, b: 0, c: -4 })
      shell.setValue('a', 1)
      shell.setValue('b', 0)
      shell.setValue('c', -4)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): { a: number; b: number; c: number } {
  const aOptions = [-1.5, -1, -0.5, 0.5, 1, 1.5]
  return {
    a: aOptions[Math.floor(Math.random() * aOptions.length)],
    b: Math.round((Math.random() * 8 - 4) * 2) / 2,
    c: Math.round((Math.random() * 12 - 6) * 2) / 2,
  }
}

function matchScore(): number {
  if (!target) return 0
  let sum = 0
  let n = 0
  for (let x = -6; x <= 6; x += 0.25) {
    sum += Math.min(40, Math.abs(f(target, x) - f(state, x)))
    n++
  }
  return Math.max(0, Math.round(100 - (sum / n) * 6))
}

function update(): void {
  const disc = state.b * state.b - 4 * state.a * state.c
  const vx = state.a === 0 ? 0 : -state.b / (2 * state.a)
  const vy = f(state, vx)
  const roots =
    state.a === 0
      ? state.b === 0
        ? `\\text{${L('no real roots', 'कोई वास्तविक मूल नहीं')}}`
        : `x = ${(-state.c / state.b).toFixed(2)}`
      : disc < 0
        ? `\\text{${L('no real roots', 'कोई वास्तविक मूल नहीं')}}`
        : `x = ${((-state.b + Math.sqrt(disc)) / (2 * state.a)).toFixed(2)},\\ ${((-state.b - Math.sqrt(disc)) / (2 * state.a)).toFixed(2)}`
  const vertexText =
    state.a === 0 ? `\\text{${L('linear', 'रैखिक')}}` : `\\text{${L('vertex', 'शीर्ष')} } (${vx.toFixed(1)},\\ ${vy.toFixed(1)})`
  shell.setEquation(
    `\\begin{gathered} y = ${aTerm(state.a)}${bTerm(state.b)}${cTerm(state.c)} \\\\ D = ${disc.toFixed(2)} \\qquad ${vertexText} \\\\ ${roots} \\end{gathered}`,
  )
  if (challenge) shell.showScore(true, matchScore())
  else shell.showScore(false)
  shell.requestDraw()
}

update()
