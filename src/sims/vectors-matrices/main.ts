import '../../styles/global.css'
import { arrow, handle, near } from '../../lib/draw'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const state = { a: 1, b: 0, c: 0, d: 1 }
let challenge = false
let target: { a: number; b: number; c: number; d: number } | null = null
const view = { cx: 0, cy: 0, scale: 1 }

const det = () => state.a * state.d - state.b * state.c
const apply = (m: { a: number; b: number; c: number; d: number }, x: number, y: number): [number, number] => [
  m.a * x + m.b * y,
  m.c * x + m.d * y,
]

const SQUARE: [number, number][] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w / 2
  const cy = h / 2
  const scale = Math.min(w, h) / 8
  Object.assign(view, { cx, cy, scale })
  const toX = (x: number) => cx + x * scale
  const toY = (y: number) => cy - y * scale

  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(120, 160, 220, 0.12)'
  ctx.beginPath()
  for (let i = -4; i <= 4; i++) {
    ctx.moveTo(toX(i), toY(-4))
    ctx.lineTo(toX(i), toY(4))
    ctx.moveTo(toX(-4), toY(i))
    ctx.lineTo(toX(4), toY(i))
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.beginPath()
  ctx.moveTo(toX(-4), toY(0) + 0.5)
  ctx.lineTo(toX(4), toY(0) + 0.5)
  ctx.moveTo(toX(0) + 0.5, toY(-4))
  ctx.lineTo(toX(0) + 0.5, toY(4))
  ctx.stroke()

  const poly = (pts: [number, number][], stroke: string, fill: string | null, dash: number[] = []) => {
    ctx.save()
    ctx.setLineDash(dash)
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(toX(x), toY(y)) : ctx.lineTo(toX(x), toY(y))))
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

  if (challenge && target) {
    poly(SQUARE.map(([x, y]) => apply(target!, x, y)), 'rgba(247, 178, 103, 0.7)', 'rgba(247, 178, 103, 0.08)', [6, 5])
  }
  poly(SQUARE.map(([x, y]) => apply(state, x, y)), '#4cc9f0', 'rgba(76, 201, 240, 0.15)')

  const [e1x, e1y] = apply(state, 1, 0)
  const [e2x, e2y] = apply(state, 0, 1)
  handle(ctx, toX(e1x), toY(e1y), '#f7b267')
  handle(ctx, toX(e2x), toY(e2y), '#a78bfa')
  arrow(ctx, toX(0), toY(0), toX(e1x), toY(e1y), '#f7b267', 2.5)
  arrow(ctx, toX(0), toY(0), toX(e2x), toY(e2y), '#a78bfa', 2.5)

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText('e₁ → M·e₁', toX(e1x) + 8, toY(e1y))
  ctx.fillText('e₂ → M·e₂', toX(e2x) + 8, toY(e2y))

  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '600 14px system-ui, sans-serif'
  ctx.fillText(`det M = ${det().toFixed(2)}`, 24, 30)

  if (challenge && target) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 230, 14, 216, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(t('vec.target'), w - 220, 33)
  }
}

const shell = new SimShell({
  title: t('title.vectors-matrices'),
  subtitle: t('sub.vectors-matrices'),
  sliders: (['a', 'b', 'c', 'd'] as const).map((key) => ({
    id: key,
    label: t(`vec.${key}`),
    min: -2,
    max: 2,
    step: 0.25,
    value: state[key],
    format: (v: number) => v.toFixed(2),
  })),
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.vectors-matrices',
  onInput: (id, value) => {
    if (id === 'a' || id === 'b' || id === 'c' || id === 'd') state[id] = Number(value)
    update()
  },
  dragHint: L('Drag the tip of either arrow', 'किसी भी तीर की नोक खींचें'),
  grab: (x, y) => {
    const { cx, cy, scale } = view
    if (near(x, y, cx + state.a * scale, cy - state.c * scale)) return 'ac'
    return near(x, y, cx + state.b * scale, cy - state.d * scale) ? 'bd' : null
  },
  drag: (column, x, y) => {
    shell.input(column[0], (x - view.cx) / view.scale)
    shell.input(column[1], (view.cy - y) / view.scale)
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
      Object.assign(state, { a: 1, b: 0, c: 0, d: 1 })
      for (const key of ['a', 'b', 'c', 'd'] as const) shell.setValue(key, state[key])
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): { a: number; b: number; c: number; d: number } {
  const r = () => Math.round((Math.random() * 4 - 2) * 4) / 4
  return { a: r(), b: r(), c: r(), d: r() }
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} M = \\begin{pmatrix} ${state.a.toFixed(2)} & ${state.b.toFixed(2)} \\\\ ${state.c.toFixed(2)} & ${state.d.toFixed(2)} \\end{pmatrix} \\\\ \\det M = ${det().toFixed(2)} \\end{gathered}`,
  )
  if (challenge && target) {
    const img = SQUARE.map(([x, y]) => apply(state, x, y))
    const tgt = SQUARE.map(([x, y]) => apply(target!, x, y))
    const avg = img.reduce((sum, [x, y], i) => sum + Math.hypot(x - tgt[i][0], y - tgt[i][1]), 0) / 4
    shell.showScore(true, Math.max(0, Math.round(100 - avg * 25)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
