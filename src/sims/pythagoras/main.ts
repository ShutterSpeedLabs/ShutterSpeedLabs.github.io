import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { mode: 'squares', a: 4, b: 3, far: 40, angle: 35 }
/** Eyes of the person who measures the tower, in metres above the ground. */
const EYES = 1.5
const state = { ...START }
let challenge = false
let target: number | null = null
const view = { ox: 0, oy: 0, scale: 1 }

const DEG = Math.PI / 180
const c = () => Math.hypot(state.a, state.b)
const theta = () => Math.atan2(state.b, state.a) / DEG
const tower = () => state.far * Math.tan(state.angle * DEG) + EYES
const tidy = (value: number, digits = 2) => String(Number(value.toFixed(digits)))
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'
const PALE = 'rgba(232, 238, 247, 0.95)'
type Point = [number, number]

function shape(ctx: CanvasRenderingContext2D, points: Point[], fill: string, edge: string, width = 2.5): void {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = edge
  ctx.lineWidth = width
  ctx.stroke()
}

/** The small sign for a right angle at the corner. */
function rightAngle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  ctx.strokeStyle = PALE
  ctx.lineWidth = 1.6
  ctx.strokeRect(x, y - size, size, size)
}

function drawSquares(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const { a, b } = state
  const scale = Math.min((w - 24) / (a + 2 * b), (h - top - 20) / (2 * a + b), 46)
  const ox = w / 2 - ((a + b - b) / 2) * scale
  const oy = top + (h - top - 8) / 2 + ((a + b - a) / 2) * scale
  Object.assign(view, { ox, oy, scale })
  const P = (x: number, y: number): Point => [ox + x * scale, oy - y * scale]
  const grid = (corner: Point, u: Point, v: Point, side: number, color: string) => {
    // One small square is one unit of area, as far as whole ones fit.
    ctx.strokeStyle = color
    ctx.lineWidth = 0.8
    ctx.beginPath()
    for (let i = 1; i < side; i++) {
      for (const [p, q] of [[u, v], [v, u]]) {
        ctx.moveTo(...P(corner[0] + p[0] * i, corner[1] + p[1] * i))
        ctx.lineTo(...P(corner[0] + p[0] * i + q[0] * side, corner[1] + p[1] * i + q[1] * side))
      }
    }
    ctx.stroke()
  }
  const long = c()
  shape(ctx, [P(0, 0), P(a, 0), P(a, -a), P(0, -a)], 'rgba(76, 201, 240, 0.22)', BLUE)
  grid([0, 0], [1, 0], [0, -1], a, 'rgba(76, 201, 240, 0.45)')
  shape(ctx, [P(0, 0), P(0, b), P(-b, b), P(-b, 0)], 'rgba(247, 178, 103, 0.22)', ORANGE)
  grid([0, 0], [-1, 0], [0, 1], b, 'rgba(247, 178, 103, 0.45)')
  shape(ctx, [P(a, 0), P(a + b, a), P(b, a + b), P(0, b)], 'rgba(74, 222, 128, 0.2)', GREEN)
  grid([a, 0], [-a / long, b / long], [b / long, a / long], long, 'rgba(74, 222, 128, 0.4)')
  shape(ctx, [P(0, 0), P(a, 0), P(0, b)], 'rgba(232, 238, 247, 0.3)', PALE, 3)
  rightAngle(ctx, ox, oy, Math.min(14, scale * Math.min(a, b) * 0.3))
  const size = Math.max(12, Math.min(22, scale * 0.8))
  write(ctx, tidy(a * a), ...P(a / 2, -a / 2 - 0.2), BLUE, { size, align: 'center', weight: 700 })
  write(ctx, tidy(b * b), ...P(-b / 2, b / 2 - 0.2), ORANGE, { size, align: 'center', weight: 700 })
  write(ctx, tidy(long * long), ...P((a + b) / 2, (a + b) / 2 - 0.2), GREEN, { size, align: 'center', weight: 700 })
  handle(ctx, ...P(a, 0), BLUE)
  handle(ctx, ...P(0, b), ORANGE)
}

function drawRatios(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const { a, b } = state
  const narrow = w < 560
  const scale = Math.min((w - 130) / a, (h - top - 90) / b, 60)
  const ox = w / 2 - (a * scale) / 2
  const oy = top + (h - top - 40) / 2 + (b * scale) / 2
  Object.assign(view, { ox, oy, scale })
  const corner: Point = [ox + a * scale, oy]
  // The angle we look at is at the right end of the base.
  shape(ctx, [[ox, oy], corner, [ox, oy - b * scale]], 'rgba(160, 190, 230, 0.12)', 'rgba(160, 190, 230, 0.01)')
  const side = (from: Point, to: Point, color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(...from)
    ctx.lineTo(...to)
    ctx.stroke()
  }
  side([ox, oy], corner, BLUE)
  side([ox, oy], [ox, oy - b * scale], ORANGE)
  side(corner, [ox, oy - b * scale], GREEN)
  rightAngle(ctx, ox, oy, 15)
  const r = Math.min(46, a * scale * 0.35)
  ctx.strokeStyle = '#a78bfa'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(corner[0], corner[1], r, Math.PI, Math.PI + theta() * DEG)
  ctx.stroke()
  const size = narrow ? 13 : 16
  write(ctx, `${theta().toFixed(1)}°`, corner[0] - r - 6, corner[1] - 10, '#a78bfa', { size, align: 'right', weight: 700 })
  write(ctx, `${L('adjacent', 'आसन्न')} ${tidy(a)}`, ox + (a * scale) / 2, oy + 26, BLUE, { size, align: 'center' })
  write(ctx, `${L('opposite', 'सम्मुख')} ${tidy(b)}`, ox - 10, oy - (b * scale) / 2, ORANGE, { size, align: 'right', width: w })
  write(ctx, `${L('hypotenuse', 'कर्ण')} ${tidy(c())}`, ox + (a * scale) / 2 + 12, oy - (b * scale) / 2 - 12, GREEN, { size, width: w })
  handle(ctx, ...corner, BLUE)
  handle(ctx, ox, oy - b * scale, ORANGE)
}

function drawTower(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const high = tower()
  const { far, angle } = state
  const scale = Math.min((w - 150) / far, (h - top - 70) / high)
  const ground = h - 44
  const base = 40 + far * scale
  const eye: Point = [40, ground - EYES * scale]
  ctx.fillStyle = 'rgba(74, 222, 128, 0.25)'
  ctx.fillRect(0, ground, w, h - ground)
  // The tower.
  const wide = Math.max(14, Math.min(34, high * scale * 0.14))
  shape(ctx, [[base, ground], [base, ground - high * scale], [base + wide, ground - high * scale], [base + wide, ground]], 'rgba(247, 178, 103, 0.35)', ORANGE)
  for (let y = ground - 16; y > ground - high * scale + 10; y -= 22) {
    ctx.fillStyle = 'rgba(255, 230, 120, 0.6)'
    ctx.fillRect(base + wide * 0.3, y - 8, wide * 0.4, 8)
  }
  // The person: never drawn smaller than can be seen.
  const tall = Math.max(18, EYES * scale)
  ctx.strokeStyle = PALE
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(40, ground)
  ctx.lineTo(40, ground - tall + 4)
  ctx.stroke()
  ctx.fillStyle = PALE
  ctx.beginPath()
  ctx.arc(40, ground - tall, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = GREEN
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(...eye)
  ctx.lineTo(base, ground - high * scale)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.setLineDash([6, 5])
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.moveTo(...eye)
  ctx.lineTo(base, eye[1])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = '#a78bfa'
  ctx.lineWidth = 3
  const r = Math.min(54, far * scale * 0.3)
  ctx.beginPath()
  ctx.arc(eye[0], eye[1], r, -angle * DEG, 0)
  ctx.stroke()
  write(ctx, `${angle}°`, eye[0] + r + 8, eye[1] - Math.max(8, r * 0.3), '#a78bfa', { size: 16, weight: 700 })
  write(ctx, `${far} m`, (40 + base) / 2, ground + 24, BLUE, { size: 15, align: 'center' })
  write(ctx, `${high.toFixed(1)} m`, base + wide + 8, ground - (high * scale) / 2, ORANGE, { size: 16, weight: 700, width: w })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 50 : 12
  if (state.mode === 'squares') drawSquares(ctx, w, h, top)
  else if (state.mode === 'ratios') drawRatios(ctx, w, h, top)
  else drawTower(ctx, w, h, top)
  if (challenge && target !== null) targetBadge(ctx, `${L('Longest side', 'सबसे लंबी भुजा')} ${target}`, w)
}

const KEYS = ['mode', 'a', 'b', 'far', 'angle'] as const
const shell = new SimShell({
  title: t('title.pythagoras'),
  subtitle: t('sub.pythagoras'),
  selects: [
    {
      id: 'mode',
      label: L('Show', 'दिखाएँ'),
      options: [
        { value: 'squares', label: L('Squares on the sides', 'भुजाओं पर वर्ग') },
        { value: 'ratios', label: L('sin, cos and tan', 'sin, cos और tan') },
        { value: 'tower', label: L('How high is the tower?', 'मीनार कितनी ऊँची है?') },
      ],
      value: START.mode,
    },
  ],
  sliders: [
    { id: 'a', label: L('Side a', 'भुजा a'), min: 1, max: 15, step: 0.5, value: START.a },
    { id: 'b', label: L('Side b', 'भुजा b'), min: 1, max: 15, step: 0.5, value: START.b },
    { id: 'angle', label: L('Angle to the top of the tower', 'मीनार के सिरे का कोण'), min: 5, max: 75, step: 1, value: START.angle, format: (v) => `${v}°` },
    { id: 'far', label: L('Distance from the tower', 'मीनार से दूरी'), min: 5, max: 100, step: 1, value: START.far, format: (v) => `${v} m` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.pythagoras',
  dragHint: L('Drag the two sharp corners of the triangle', 'त्रिभुज के दोनों नुकीले कोने खींचें'),
  onInput: (id, value) => {
    if (id === 'mode') state.mode = String(value)
    else state[id as 'a' | 'b' | 'far' | 'angle'] = Number(value)
    update()
  },
  grab: (x, y) => {
    if (state.mode === 'tower') return null
    if (near(x, y, view.ox + state.a * view.scale, view.oy, 26)) return 'a'
    return near(x, y, view.ox, view.oy - state.b * view.scale, 26) ? 'b' : null
  },
  drag: (side, x, y) => shell.input(side, side === 'a' ? (x - view.ox) / view.scale : (view.oy - y) / view.scale),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const before = target
        do target = [6.5, 7.5, 8.5, 10, 12.5, 13, 15, 17][Math.floor(Math.random() * 8)]
        while (target === before)
      }
      if (challenge && state.mode === 'tower') {
        state.mode = 'squares'
        shell.setValue('mode', 'squares')
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { mode, a, b, far, angle } = state
  const long = c()
  const lines = {
    squares: ['a^2 + b^2 = c^2', `${tidy(a * a)} + ${tidy(b * b)} = ${tidy(long * long)}`, `c = \\sqrt{${tidy(long * long)}} = ${tidy(long)}`],
    ratios: [`\\sin\\theta = \\dfrac{${tidy(b)}}{${tidy(long)}} = ${(b / long).toFixed(3)}`, `\\cos\\theta = \\dfrac{${tidy(a)}}{${tidy(long)}} = ${(a / long).toFixed(3)}`, `\\tan\\theta = \\dfrac{${tidy(b)}}{${tidy(a)}} = ${(b / a).toFixed(3)}`],
    tower: [`h = d \\tan\\theta + ${EYES}`, `h = ${far} \\times ${Math.tan(angle * DEG).toFixed(3)} + ${EYES}`, `h = ${tower().toFixed(1)}\\ \\text{m}`],
  }[mode]!
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const off = target === null ? 0 : Math.abs(long - target)
  shell.showScore(challenge && target !== null, mode === 'tower' ? 0 : off < 0.06 ? 100 : Math.max(0, Math.round(88 - off * 9)))
  shell.requestDraw()
}

update()
