import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { mode: 'centre', a: 210, b: 330, p: 80, q: 270, far: 20, ratio: 0.6 }
const state = { ...START }
const DEG = Math.PI / 180
let challenge = false
let target: number | null = null
const view = { x: 0, y: 0, r: 1 }
/** Points of the triangle in the picture about similar triangles. */
let corners: Point[] = []

type Point = [number, number]
const PALE = 'rgba(232, 238, 247, 0.95)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'
const VIOLET = '#a78bfa'

const around = (from: number, to: number) => (((to - from) % 360) + 360) % 360
/** The arc between A and B that does not contain P, in degrees; the angle at P is half of it. */
const arc = () => (around(state.a, state.p) < around(state.a, state.b) ? 360 - around(state.a, state.b) : around(state.a, state.b))
const atEdge = () => arc() / 2
/** For four points in order round the circle: angles at A, P, B, Q. */
function four(): { order: number[]; angles: number[] } {
  const order = [state.a, state.b, state.p, state.q].sort((x, y) => x - y)
  const angles = order.map((_, i) => around(order[(i + 1) % 4], order[(i + 3) % 4]) / 2)
  return { order, angles }
}
/** The circle has a radius of 10 cm; distance of the outer point in radii. */
const radii = () => state.far / 10
const tangent = () => Math.sqrt(radii() ** 2 - 1)

function angleMark(ctx: CanvasRenderingContext2D, at: Point, from: Point, to: Point, r: number, color: string, words: string): void {
  const [a, b] = [from, to].map(([x, y]) => Math.atan2(y - at[1], x - at[0]))
  let turn = b - a
  while (turn > Math.PI) turn -= 2 * Math.PI
  while (turn < -Math.PI) turn += 2 * Math.PI
  mark(ctx, at, a, turn, r, color, words)
}
function mark(ctx: CanvasRenderingContext2D, at: Point, a: number, turn: number, r: number, color: string, words: string): void {
  ctx.fillStyle = color
  ctx.globalAlpha = 0.35
  ctx.beginPath()
  ctx.moveTo(...at)
  ctx.arc(at[0], at[1], r, a, a + turn, turn < 0)
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = color
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(at[0], at[1], r, a, a + turn, turn < 0)
  ctx.stroke()
  const middle = a + turn / 2
  write(ctx, words, at[0] + Math.cos(middle) * (r + 22), at[1] + Math.sin(middle) * (r + 22) + 5, color, { size: 16, align: 'center', weight: 700 })
}
function path(ctx: CanvasRenderingContext2D, points: Point[], color: string, width = 3): void {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineJoin = 'round'
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.stroke()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 50 : 10
  const { mode } = state
  const on = (degrees: number, far = 1): Point => [view.x + Math.cos(degrees * DEG) * view.r * far, view.y - Math.sin(degrees * DEG) * view.r * far]
  const name = (words: string, at: Point, degrees: number) => write(ctx, words, at[0] + Math.cos(degrees * DEG) * 24, at[1] - Math.sin(degrees * DEG) * 24 + 6, PALE, { size: 17, align: 'center', weight: 800, width: w })
  let note: string
  if (mode === 'similar') {
    const { ratio } = state
    const size = Math.min(w - 70, (h - top - 70) * 1.35)
    const [x, y] = [(w - size) / 2, top + 30]
    const tip: Point = [x + size * 0.36, y]
    const [left, right]: Point[] = [[x, y + size * 0.66], [x + size, y + size * 0.66]]
    const part = (p: Point): Point => [tip[0] + (p[0] - tip[0]) * ratio, tip[1] + (p[1] - tip[1]) * ratio]
    corners = [tip, left, right, part(left), part(right)]
    path(ctx, [tip, left, right, tip], BLUE, 3.5)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.3)'
    ctx.beginPath()
    for (const p of [tip, part(left), part(right)]) ctx.lineTo(...p)
    ctx.fill()
    path(ctx, [tip, part(left), part(right), tip], ORANGE, 3.5)
    // The whole triangle has sides of 10, 8 and 12.
    const show = (value: number) => String(Number(value.toFixed(1)))
    const between = (p: Point, q: Point, dx: number, dy: number, words: string, color: string) => write(ctx, words, (p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, color, { size: narrow ? 13 : 16, align: 'center', weight: 700, width: w })
    between(left, right, 0, 24, '12', BLUE)
    between(part(left), part(right), 0, -9, show(12 * ratio), ORANGE)
    between(tip, part(left), -20, 0, show(8 * ratio), ORANGE)
    between(tip, part(right), 24, -6, show(10 * ratio), ORANGE)
    between(part(left), left, -20, 4, show(8 * (1 - ratio)), BLUE)
    between(part(right), right, 24, 0, show(10 * (1 - ratio)), BLUE)
    handle(ctx, ...part(right), ORANGE)
    note = L('The lines are parallel, so all sides have the same ratio', 'रेखाएँ समांतर हैं, इसलिए सभी भुजाओं का अनुपात समान है')
  } else {
    const r = mode === 'tangent' ? Math.min((w - 60) / (1 + radii()) / 1.05, (h - top - 70) / 2) : Math.min(w / 2 - 46, (h - top - 92) / 2)
    Object.assign(view, { x: mode === 'tangent' ? (w - r * (radii() - 1)) / 2 - 6 : w / 2, y: top + r + (mode === 'tangent' ? 16 : 28), r })
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.7)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(view.x, view.y, r, 0, Math.PI * 2)
    ctx.stroke()
    const centre: Point = [view.x, view.y]
    if (mode === 'centre') {
      const [a, b, p] = [on(state.a), on(state.b), on(state.p)]
      path(ctx, [a, centre, b], ORANGE)
      path(ctx, [a, p, b], BLUE)
      angleMark(ctx, p, a, b, r * 0.24, BLUE, `${atEdge().toFixed(0)}°`)
      // The angle at the centre belongs to the same arc, so it can be larger than 180°.
      const away = around(state.a, state.p) < around(state.a, state.b)
      const [from, turn] = away ? [state.b, 360 - around(state.a, state.b)] : [state.a, around(state.a, state.b)]
      mark(ctx, centre, -from * DEG, -turn * DEG, r * 0.17, ORANGE, `${arc().toFixed(0)}°`)
      for (const [words, degrees, color] of [['A', state.a, GREEN], ['B', state.b, GREEN], ['P', state.p, BLUE]] as const) {
        handle(ctx, ...on(degrees), color)
        name(words, on(degrees), degrees)
      }
      note = Math.abs(arc() - 180) < 0.5 ? L('Half a circle: the angle at P is a right angle', 'अर्धवृत्त: P पर समकोण है') : L('The angle at the centre is twice the angle at P', 'केंद्र पर कोण, P के कोण का दोगुना है')
    } else if (mode === 'cyclic') {
      const { order, angles } = four()
      const points = order.map((degrees) => on(degrees))
      ctx.fillStyle = 'rgba(76, 201, 240, 0.12)'
      ctx.beginPath()
      for (const p of points) ctx.lineTo(...p)
      ctx.fill()
      path(ctx, [...points, points[0]], PALE)
      points.forEach((p, i) => angleMark(ctx, p, points[(i + 3) % 4], points[(i + 1) % 4], r * 0.16, i % 2 ? ORANGE : BLUE, `${angles[i].toFixed(0)}°`))
      for (const degrees of order) handle(ctx, ...on(degrees), GREEN)
      note = `${angles[0].toFixed(0)}° + ${angles[2].toFixed(0)}° = ${angles[1].toFixed(0)}° + ${angles[3].toFixed(0)}° = 180°`
    } else {
      const point: Point = [view.x + r * radii(), view.y]
      const open = Math.acos(1 / radii()) / DEG
      const [up, low] = [on(open), on(-open)]
      path(ctx, [centre, up], BLUE)
      path(ctx, [centre, low], BLUE)
      path(ctx, [centre, point], 'rgba(160, 190, 230, 0.7)', 1.8)
      path(ctx, [up, point, low], ORANGE, 4)
      angleMark(ctx, up, centre, point, r * 0.13, GREEN, '90°')
      angleMark(ctx, low, centre, point, r * 0.13, GREEN, '90°')
      angleMark(ctx, point, up, low, r * 0.3, VIOLET, `${(180 - 2 * open).toFixed(0)}°`)
      handle(ctx, ...point, ORANGE)
      note = L(`Both tangents are equally long: ${(10 * tangent()).toFixed(1)} cm`, `दोनों स्पर्श रेखाएँ बराबर हैं: ${(10 * tangent()).toFixed(1)} cm`)
    }
    ctx.fillStyle = PALE
    ctx.beginPath()
    ctx.arc(...centre, 4, 0, Math.PI * 2)
    ctx.fill()
  }
  write(ctx, note, w / 2, h - 13, GREEN, { size: narrow ? 12.5 : 17, align: 'center', weight: 700, width: w })
  if (challenge && target !== null) targetBadge(ctx, `${L('Angle at P', 'P पर कोण')}: ${target}°`, w)
}

const KEYS = ['mode', 'a', 'b', 'p', 'q', 'far', 'ratio'] as const
const shell = new SimShell({
  title: t('title.circle-theorems'),
  subtitle: t('sub.circle-theorems'),
  selects: [
    {
      id: 'mode',
      label: L('Theorem', 'प्रमेय'),
      options: [
        { value: 'centre', label: L('Angle at the centre and at the edge', 'केंद्र और परिधि पर कोण') },
        { value: 'cyclic', label: L('Four points on a circle', 'वृत्त पर चार बिंदु') },
        { value: 'tangent', label: L('Two tangents from one point', 'एक बिंदु से दो स्पर्श रेखाएँ') },
        { value: 'similar', label: L('Similar triangles', 'समरूप त्रिभुज') },
      ],
      value: START.mode,
    },
  ],
  sliders: [
    { id: 'a', label: L('Point A', 'बिंदु A'), min: 0, max: 359, step: 1, value: START.a, format: (v) => `${v}°` },
    { id: 'b', label: L('Point B', 'बिंदु B'), min: 0, max: 359, step: 1, value: START.b, format: (v) => `${v}°` },
    { id: 'p', label: L('Point P', 'बिंदु P'), min: 0, max: 359, step: 1, value: START.p, format: (v) => `${v}°` },
    { id: 'q', label: L('Fourth point', 'चौथा बिंदु'), min: 0, max: 359, step: 1, value: START.q, format: (v) => `${v}°` },
    { id: 'far', label: L('Tangents: distance from the centre', 'स्पर्श रेखाएँ: केंद्र से दूरी'), min: 11, max: 30, step: 1, value: START.far, format: (v) => `${v} cm` },
    { id: 'ratio', label: L('Similar triangles: ratio', 'समरूप त्रिभुज: अनुपात'), min: 0.2, max: 0.9, step: 0.05, value: START.ratio, format: (v) => v.toFixed(2) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.circle-theorems',
  dragHint: L('Drag the points', 'बिंदुओं को खींचें'),
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'mode' ? String(value) : Number(value) })
    if (state.mode !== 'centre') challenge = false
    update()
  },
  grab: (x, y) => {
    if (state.mode === 'similar') return corners.length && near(x, y, ...corners[4], 28) ? 'ratio' : null
    if (state.mode === 'tangent') return near(x, y, view.x + view.r * radii(), view.y, 28) ? 'far' : null
    const ids = state.mode === 'cyclic' ? (['p', 'a', 'b', 'q'] as const) : (['p', 'a', 'b'] as const)
    return ids.find((id) => near(x, y, view.x + Math.cos(state[id] * DEG) * view.r, view.y - Math.sin(state[id] * DEG) * view.r, 26)) ?? null
  },
  drag: (id, x, y) => {
    if (id === 'ratio') shell.input('ratio', (y - corners[0][1]) / (corners[2][1] - corners[0][1]))
    else if (id === 'far') shell.input('far', ((x - view.x) / view.r) * 10)
    else shell.input(id, around(0, Math.round(Math.atan2(view.y - y, x - view.x) / DEG)))
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const before = target
        do target = 20 + 5 * Math.floor(Math.random() * 24)
        while (target === before || Math.abs(target - atEdge()) < 5)
      }
      if (challenge) {
        state.mode = 'centre'
        shell.setValue('mode', 'centre')
      }
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { mode, far, ratio } = state
  const lines = {
    centre: () => [`\\text{${L('at the centre', 'केंद्र पर')}} = ${arc().toFixed(0)}^\\circ`, `\\text{${L('at P', 'P पर')}} = \\tfrac12 \\times ${arc().toFixed(0)}^\\circ = ${Number(atEdge().toFixed(1))}^\\circ`],
    cyclic: () => {
      const { angles } = four()
      return [`${Number(angles[0].toFixed(1))}^\\circ + ${Number(angles[2].toFixed(1))}^\\circ = 180^\\circ`, `${Number(angles[1].toFixed(1))}^\\circ + ${Number(angles[3].toFixed(1))}^\\circ = 180^\\circ`]
    },
    tangent: () => [`t = \\sqrt{d^2 - r^2}`, `= \\sqrt{${far}^2 - 10^2} = ${(tangent() * 10).toFixed(1)}\\ \\text{cm}`],
    similar: () => [`\\dfrac{${Number((12 * ratio).toFixed(1))}}{12} = \\dfrac{${Number((10 * ratio).toFixed(1))}}{10} = \\dfrac{${Number((8 * ratio).toFixed(1))}}{8} = ${ratio.toFixed(2)}`, `\\text{${L('areas', 'क्षेत्रफल')}}: ${ratio.toFixed(2)}^2 = ${(ratio * ratio).toFixed(2)}`],
  }[mode]!()
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const off = target === null ? 0 : Math.abs(atEdge() - target)
  shell.showScore(challenge && target !== null, off <= 0.5 ? 100 : Math.max(0, Math.round(88 - off * 1.2)))
  shell.requestDraw()
}

update()
