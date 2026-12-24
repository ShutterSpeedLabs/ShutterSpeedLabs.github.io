import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { createPlot, drawAxes, type Plot } from '../../lib/draw'
import { t, L } from '../../lib/i18n'

type Reflect = 'none' | 'x' | 'y' | 'diag'

interface Params {
  dx: number
  dy: number
  angle: number
  scale: number
  reflect: Reflect
}

const SHAPE: [number, number][] = [
  [-3, -1],
  [-1, 2],
  [1, -1],
]

const state: Params = { dx: 0, dy: 0, angle: 0, scale: 1, reflect: 'none' }
let challenge = false
let target: [number, number][] | null = null
let view: Plot | null = null
let start: { x: number; y: number; dx: number; dy: number } | null = null

function applyTo(point: [number, number], p: Params): [number, number] {
  let [x, y] = point
  x *= p.scale
  y *= p.scale
  if (p.angle !== 0) {
    const th = (p.angle * Math.PI) / 180
    const nx = x * Math.cos(th) - y * Math.sin(th)
    const ny = x * Math.sin(th) + y * Math.cos(th)
    x = nx
    y = ny
  }
  if (p.reflect === 'x') y = -y
  else if (p.reflect === 'y') x = -x
  else if (p.reflect === 'diag') {
    const tmp = x
    x = y
    y = tmp
  }
  return [x + p.dx, y + p.dy]
}

const image = () => SHAPE.map((pt) => applyTo(pt, state))

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const plot = createPlot(w, h, -8, 8, -8, 8, 28)
  view = plot
  drawAxes(ctx, plot, 1)

  const poly = (pts: [number, number][], stroke: string, fill: string | null, dash: number[] = []) => {
    ctx.save()
    ctx.setLineDash(dash)
    ctx.beginPath()
    pts.forEach(([x, y], i) => {
      const px = plot.toX(x)
      const py = plot.toY(y)
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.closePath()
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.strokeStyle = stroke
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
  }

  poly(SHAPE, 'rgba(147, 164, 188, 0.6)', 'rgba(147, 164, 188, 0.08)', [5, 5])
  if (challenge && target) poly(target, 'rgba(247, 178, 103, 0.7)', 'rgba(247, 178, 103, 0.08)', [7, 5])

  const img = image()
  poly(img, '#4cc9f0', 'rgba(76, 201, 240, 0.14)')
  ctx.fillStyle = '#4cc9f0'
  ctx.font = '600 12px system-ui, sans-serif'
  img.forEach(([x, y], i) => {
    ctx.fillText(`${String.fromCharCode(65 + i)}'`, plot.toX(x) + 7, plot.toY(y) - 7)
  })

  if (challenge && target) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 196, 14, 182, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(L('Match the dashed shape', 'बिंदीदार आकृति से मिलान करें'), w - 186, 33)
  }
}

const shell = new SimShell({
  title: t('title.geometry-transformations'),
  subtitle: t('sub.geometry-transformations'),
  sliders: [
    { id: 'dx', label: t('geo.dx'), min: -5, max: 5, step: 1, value: state.dx, format: (v) => String(Math.round(v)) },
    { id: 'dy', label: t('geo.dy'), min: -5, max: 5, step: 1, value: state.dy, format: (v) => String(Math.round(v)) },
    { id: 'angle', label: t('geo.angle'), min: 0, max: 360, step: 15, value: state.angle, format: (v) => `${Math.round(v)}°` },
    { id: 'scale', label: t('geo.scale'), min: 0.5, max: 2, step: 0.25, value: state.scale, format: (v) => v.toFixed(2) },
  ],
  selects: [
    {
      id: 'reflect',
      label: t('geo.reflect'),
      options: [
        { value: 'none', label: t('geo.none') },
        { value: 'x', label: t('geo.xaxis') },
        { value: 'y', label: t('geo.yaxis') },
        { value: 'diag', label: t('geo.diag') },
      ],
      value: state.reflect,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.geometry-transformations',
  onInput: (id, value) => {
    if (id === 'dx') state.dx = Number(value)
    else if (id === 'dy') state.dy = Number(value)
    else if (id === 'angle') state.angle = Number(value)
    else if (id === 'scale') state.scale = Number(value)
    else if (id === 'reflect') state.reflect = value as Reflect
    update()
  },
  dragHint: L('Drag the blue shape', 'नीली आकृति को खींचें'),
  grab: (px, py) => {
    if (!view) return null
    const [x, y] = [view.fromX(px), view.fromY(py)]
    // Inside the triangle, the point is on the same side of all three edges.
    const sides = image().map(([ax, ay], i, pts) => {
      const [bx, by] = pts[(i + 1) % 3]
      return Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax))
    })
    return Math.abs(sides[0] + sides[1] + sides[2]) === 3 ? 'shape' : null
  },
  drag: (_handle, px, py) => {
    if (!view) return
    const [x, y] = [view.fromX(px), view.fromY(py)]
    start ??= { x, y, dx: state.dx, dy: state.dy }
    shell.input('dx', start.dx + x - start.x)
    shell.input('dy', start.dy + y - start.y)
  },
  drop: () => {
    start = null
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge) startChallenge()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
      startChallenge()
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { dx: 0, dy: 0, angle: 0, scale: 1, reflect: 'none' })
      shell.setValue('dx', 0)
      shell.setValue('dy', 0)
      shell.setValue('angle', 0)
      shell.setValue('scale', 1)
      shell.setValue('reflect', 'none')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function startChallenge(): void {
  Object.assign(state, { dx: 0, dy: 0, angle: 0, scale: 1, reflect: 'none' })
  shell.setValue('dx', 0)
  shell.setValue('dy', 0)
  shell.setValue('angle', 0)
  shell.setValue('scale', 1)
  shell.setValue('reflect', 'none')

  const p: Params = { dx: 0, dy: 0, angle: 0, scale: 1, reflect: 'none' }
  const mode = Math.floor(Math.random() * 4)
  if (mode === 0) {
    p.dx = Math.floor(Math.random() * 9) - 4
    p.dy = Math.floor(Math.random() * 9) - 4
  } else if (mode === 1) {
    p.angle = (1 + Math.floor(Math.random() * 11)) * 30
  } else if (mode === 2) {
    const options: Reflect[] = ['x', 'y', 'diag']
    p.reflect = options[Math.floor(Math.random() * options.length)]
  } else {
    const options = [0.5, 0.75, 1.5, 2]
    p.scale = options[Math.floor(Math.random() * options.length)]
  }
  target = SHAPE.map((pt) => applyTo(pt, p))
}

function matchScore(): number {
  if (!target) return 0
  const img = image()
  const avg = target.reduce((sum, tp, i) => sum + Math.hypot(tp[0] - img[i][0], tp[1] - img[i][1]), 0) / target.length
  return Math.max(0, Math.round(100 - avg * 10))
}

function fmtPoint(pt: [number, number]): string {
  const f = (v: number) => {
    const r = Math.round(v * 10) / 10
    return (Object.is(r, -0) ? 0 : r).toString()
  }
  return `(${f(pt[0])},\\ ${f(pt[1])})`
}

function update(): void {
  const first = applyTo(SHAPE[0], state)
  const ops: string[] = []
  if (state.scale !== 1) ops.push(`\\text{${L('scale', 'मापक')} } ${state.scale}`)
  if (state.angle !== 0) ops.push(`\\text{${L('rotate', 'घूर्णन')} } ${state.angle}^\\circ`)
  if (state.reflect !== 'none') {
    ops.push(`\\text{${L('reflect', 'प्रतिबिंब')} } ${state.reflect === 'x' ? `x\\text{${L('-axis', '-अक्ष')}}` : state.reflect === 'y' ? `y\\text{${L('-axis', '-अक्ष')}}` : 'y=x'}`)
  }
  if (state.dx !== 0 || state.dy !== 0) ops.push(`\\text{${L('translate', 'स्थानांतरण')} } (${state.dx},\\ ${state.dy})`)
  // Two steps to a line, so all four fit the panel.
  const opLines = [ops.slice(0, 2), ops.slice(2)].filter((line) => line.length).map((line) => line.join(' \\to '))
  const opText = ops.length ? opLines.join(' \\to \\\\ ') : `\\text{${L('identity', 'कोई बदलाव नहीं')}}`
  shell.setEquation(
    `\\begin{gathered} A${fmtPoint(SHAPE[0])} \\to A'${fmtPoint(first)} \\\\ ${opText} \\end{gathered}`,
  )
  if (challenge) shell.showScore(true, matchScore())
  else shell.showScore(false)
  shell.requestDraw()
}

update()
