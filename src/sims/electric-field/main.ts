import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { field, fieldLines, K, type Charge } from '../../lib/charges'
import { arrow, handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { view: 'lines', q1: 3, q2: -3, d: 2, x: 0, y: 0.6 }
const state = { ...START }
let challenge = false
/** Metres to pixels, and the middle of the picture. */
const view = { cx: 0, cy: 0, scale: 1 }
let charges: Charge[] = []
let lines: ReturnType<typeof fieldLines> = []

const X = (x: number) => view.cx + x * view.scale
const Y = (y: number) => view.cy - y * view.scale
/** Between two charges of the same kind there is one place where they cancel. */
const calm = () => {
  const [a, b] = [Math.sqrt(Math.abs(state.q1)), Math.sqrt(Math.abs(state.q2))]
  return state.q1 * state.q2 > 0 ? -state.d / 2 + (state.d * a) / (a + b) : null
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  Object.assign(view, { cx: w / 2, cy: h / 2 + (challenge ? 14 : 0), scale: Math.min(w / 4.5, h / 2.75) })
  const [wide, high] = [w / 2 / view.scale, h / 2 / view.scale]

  if (state.view === 'potential') {
    // Warm colours for positive potential, cold ones for negative; the steps are lines of equal potential.
    // Whole screen pixels, so that no lines show between the cells.
    const zoom = ctx.getTransform().a || 1
    const cell = Math.round(9 * zoom) / zoom
    for (let px = 0; px < w; px += cell) {
      for (let py = 0; py < h; py += cell) {
        const { potential } = field(charges, (px + cell / 2 - view.cx) / view.scale, (view.cy - py - cell / 2) / view.scale)
        const level = Math.min(9, Math.floor(Math.abs(potential) / 6))
        ctx.fillStyle = potential > 0 ? `rgba(248, 113, 113, ${0.05 + level * 0.075})` : `rgba(76, 201, 240, ${0.05 + level * 0.075})`
        ctx.fillRect(px, py, cell, cell)
      }
    }
  }
  ctx.lineWidth = 1.6
  for (const { points, forward } of lines) {
    ctx.strokeStyle = state.view === 'potential' ? 'rgba(232, 238, 247, 0.3)' : 'rgba(167, 139, 250, 0.75)'
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(X(x), Y(y))
    ctx.stroke()
    const i = Math.min(points.length - 2, 26)
    if (i < 1 || state.view === 'potential') continue
    const [a, b] = forward ? [points[i], points[i + 1]] : [points[i + 1], points[i]]
    const turn = Math.atan2(Y(b[1]) - Y(a[1]), X(b[0]) - X(a[0]))
    ctx.save()
    ctx.translate(X(b[0]), Y(b[1]))
    ctx.rotate(turn)
    ctx.fillStyle = 'rgba(167, 139, 250, 0.95)'
    ctx.beginPath()
    ctx.moveTo(6, 0)
    ctx.lineTo(-4, -4.5)
    ctx.lineTo(-4, 4.5)
    ctx.fill()
    ctx.restore()
  }

  // Forces between the two charges: always equal, and opposite.
  const pushed = Math.sign(state.q1 * state.q2)
  const long = 26 + Math.min(44, ((K * Math.abs(state.q1 * state.q2)) / state.d ** 2) * 0.6)
  charges.forEach(({ q, x, y }, i) => {
    const away = i ? 1 : -1
    if (pushed) arrow(ctx, X(x) + away * pushed * 18, Y(y), X(x) + away * pushed * (18 + long), Y(y), 'rgba(247, 178, 103, 0.95)', 3.5)
    ctx.fillStyle = q > 0 ? '#f87171' : q < 0 ? '#4cc9f0' : 'rgba(160, 190, 230, 0.8)'
    ctx.beginPath()
    ctx.arc(X(x), Y(y), 18, 0, Math.PI * 2)
    ctx.fill()
    write(ctx, q > 0 ? '+' : q < 0 ? '−' : '0', X(x), Y(y) + 7, '#07111f', { size: 21, align: 'center', weight: 800 })
    write(ctx, `${String(q).replace('-', '−')} µC`, X(x), Y(y) + 36, 'rgba(232, 238, 247, 0.95)', { align: 'center', width: w })
  })

  // The probe: a tiny positive charge that feels the field.
  const here = field(charges, state.x, state.y)
  const [px, py] = [X(state.x), Y(state.y)]
  if (here.size > 0.02) {
    const reach = 16 + Math.min(70, 22 * Math.log10(1 + here.size * 3))
    arrow(ctx, px, py, px + (here.x / here.size) * reach, py - (here.y / here.size) * reach, '#4ade80', 4)
  }
  handle(ctx, px, py, '#4ade80')
  const label = `E = ${here.size.toFixed(1)} kN/C`
  const at = { x: Math.max(62, Math.min(w - 62, px)), y: py + (state.y > high - 0.35 ? 36 : -24) }
  ctx.fillStyle = 'rgba(7, 17, 31, 0.8)'
  ctx.beginPath()
  ctx.roundRect(at.x - 58, at.y - 15, 116, 21, 6)
  ctx.fill()
  write(ctx, label, at.x, at.y, '#4ade80', { align: 'center' })
  if (state.view === 'potential') {
    ctx.fillStyle = 'rgba(7, 17, 31, 0.8)'
    ctx.beginPath()
    ctx.roundRect(6, h - 27, 270, 21, 6)
    ctx.fill()
    write(ctx, L('red: positive, blue: negative potential', 'लाल: धनात्मक, नीला: ऋणात्मक विभव'), 12, h - 12, 'rgba(232, 238, 247, 0.95)', { size: 12 })
  }
  if (challenge) targetBadge(ctx, wide > 0 ? L('Find where the field is zero', 'वह जगह खोजें जहाँ क्षेत्र शून्य है') : '', w)
}

const shell = new SimShell({
  title: t('title.electric-field'),
  subtitle: t('sub.electric-field'),
  selects: [
    {
      id: 'view',
      label: L('Show', 'दिखाएँ'),
      options: [
        { value: 'lines', label: L('Field lines', 'क्षेत्र रेखाएँ') },
        { value: 'potential', label: L('Electric potential', 'विद्युत विभव') },
      ],
      value: START.view,
    },
  ],
  sliders: [
    { id: 'q1', label: L('Left charge', 'बायाँ आवेश'), min: -5, max: 5, step: 1, value: START.q1, format: (v) => `${v} µC` },
    { id: 'q2', label: L('Right charge', 'दायाँ आवेश'), min: -5, max: 5, step: 1, value: START.q2, format: (v) => `${v} µC` },
    { id: 'd', label: L('Distance between them', 'उनके बीच की दूरी'), min: 0.5, max: 3, step: 0.1, value: START.d, format: (v) => `${v.toFixed(1)} m` },
    { id: 'x', label: L('Probe: sideways', 'परीक्षण बिंदु: दाएँ-बाएँ'), min: -2, max: 2, step: 0.02, value: START.x, format: (v) => `${v.toFixed(2)} m` },
    { id: 'y', label: L('Probe: up and down', 'परीक्षण बिंदु: ऊपर-नीचे'), min: -1.2, max: 1.2, step: 0.02, value: START.y, format: (v) => `${v.toFixed(2)} m` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.electric-field',
  dragHint: L('Drag the green probe or a charge', 'हरे परीक्षण बिंदु या किसी आवेश को खींचें'),
  onInput: (id, value) => {
    if (id === 'view') state.view = String(value)
    else state[id as 'q1' | 'q2' | 'd' | 'x' | 'y'] = Number(value)
    if (id !== 'x' && id !== 'y') build()
    update()
  },
  grab: (x, y) => {
    if (near(x, y, X(state.x), Y(state.y), 24)) return 'probe'
    return charges.some((charge) => near(x, y, X(charge.x), Y(charge.y), 26)) ? 'charge' : null
  },
  drag: (what, px, py) => {
    const [x, y] = [(px - view.cx) / view.scale, (view.cy - py) / view.scale]
    if (what === 'charge') shell.input('d', Math.abs(x) * 2)
    else {
      shell.input('x', x)
      shell.input('y', y)
    }
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      set(START)
    } else {
      const begin = id === 'new' || !challenge
      challenge = begin
      if (begin) {
        const sign = Math.random() < 0.5 ? -1 : 1
        let [a, b] = [1, 1]
        while (a === b) [a, b] = [1 + Math.floor(Math.random() * 5), 1 + Math.floor(Math.random() * 5)]
        set({ ...state, q1: a * sign, q2: b * sign, d: 1 + Math.floor(Math.random() * 11) / 5, x: 0, y: 0.8 })
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function set(values: typeof START): void {
  Object.assign(state, values)
  for (const key of ['view', 'q1', 'q2', 'd', 'x', 'y'] as const) shell.setValue(key, values[key])
  build()
}

function build(): void {
  charges = [{ q: state.q1, x: -state.d / 2, y: 0 }, { q: state.q2, x: state.d / 2, y: 0 }]
  lines = fieldLines(charges, 3)
}

function update(): void {
  const { q1, q2, d, x, y } = state
  const force = (K * q1 * q2) / d ** 2
  const { size, potential } = field(charges, x, y)
  const word = force > 0 ? L('they repel', 'वे प्रतिकर्षित करते हैं') : force < 0 ? L('they attract', 'वे आकर्षित करते हैं') : L('no force', 'कोई बल नहीं')
  shell.setEquation(
    `\\begin{gathered} F = \\dfrac{k\\,|q_1 q_2|}{d^2} = ${Math.abs(force).toFixed(1)}\\ \\text{mN} \\\\ \\text{${word}} \\\\ E = ${size.toFixed(1)}\\ \\text{kN/C} \\qquad V = ${potential.toFixed(1)}\\ \\text{kV} \\end{gathered}`,
  )
  const place = calm()
  const far = place === null ? Infinity : Math.hypot(x - place, y)
  shell.showScore(challenge, far <= 0.045 ? 100 : Math.max(0, Math.round(88 - far * 60)))
  shell.requestDraw()
}

build()
update()
