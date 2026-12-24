import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { view: 'wire', current: 5, distance: 5, turns: 100, magnet: 200 }
const state = { ...START }
/** Length of the coil and of the wire between the poles, and area of the turning loop. */
const LENGTH = 0.1
const AREA = 0.005
let challenge = false
let target: number | null = null
let angle = 0.5
let compass = -0.7
let lastTime = 0
const spot = { x: 0, y: 0, cx: 0, cy: 0, scale: 1 }

const MUTED = 'rgba(160, 190, 230, 0.9)'
const PALE = 'rgba(232, 238, 247, 0.95)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'

/** Microtesla, millitesla, millinewton and newton metre. */
const wireField = () => (0.2 * Math.abs(state.current)) / (state.distance / 100)
const coilField = () => ((4e-7 * Math.PI * state.turns * Math.abs(state.current)) / LENGTH) * 1000
const force = () => state.magnet * Math.abs(state.current) * LENGTH
const torque = () => (state.turns * state.magnet * Math.abs(state.current) * AREA) / 1000

/** A wire seen from its end: a dot when the current comes towards us, a cross when it goes away. */
function wireEnd(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, towards: boolean): void {
  ctx.fillStyle = state.current ? ORANGE : 'rgba(160, 190, 230, 0.7)'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  if (!state.current) return
  ctx.fillStyle = ctx.strokeStyle = '#07111f'
  ctx.lineWidth = Math.max(1.5, r * 0.18)
  ctx.beginPath()
  if (towards) {
    ctx.arc(x, y, r * 0.28, 0, Math.PI * 2)
    ctx.fill()
  } else {
    const s = r * 0.5
    ctx.moveTo(x - s, y - s)
    ctx.lineTo(x + s, y + s)
    ctx.moveTo(x + s, y - s)
    ctx.lineTo(x - s, y + s)
    ctx.stroke()
  }
}

function pole(ctx: CanvasRenderingContext2D, name: 'N' | 'S', x: number, y: number, wide: number, tall: number): void {
  ctx.fillStyle = name === 'N' ? '#f87171' : BLUE
  ctx.fillRect(x, y, wide, tall)
  write(ctx, name, x + wide / 2, y + tall / 2 + 9, '#07111f', { size: 26, align: 'center', weight: 800 })
}

function drawWire(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const [cx, cy] = [w / 2, h / 2 + (challenge ? 16 : 0)]
  const scale = Math.min(w / 2, h / 2) / 11
  Object.assign(spot, { cx, cy, scale })
  const way = Math.sign(state.current)
  for (let r = 1; r <= 10; r++) {
    // The field gets weaker with the distance.
    ctx.strokeStyle = `rgba(167, 139, 250, ${Math.min(1, (Math.abs(state.current) / r) * 0.35 + (state.current ? 0.08 : 0))})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, r * scale, 0, Math.PI * 2)
    ctx.stroke()
    if (!way || r % 2) continue
    for (const a of [0.6, 0.6 + Math.PI]) {
      const [x, y] = [cx + Math.cos(a) * r * scale, cy - Math.sin(a) * r * scale]
      const turn = Math.atan2(-Math.cos(a) * way, -Math.sin(a) * way)
      arrow(ctx, x - Math.cos(turn) * 5, y - Math.sin(turn) * 5, x + Math.cos(turn) * 5, y + Math.sin(turn) * 5, 'rgba(167, 139, 250, 0.95)', 2)
    }
  }
  wireEnd(ctx, cx, cy, 17, state.current > 0)
  // The compass needle lies along the circle.
  const [x, y] = [cx + Math.cos(compass) * state.distance * scale, cy - Math.sin(compass) * state.distance * scale]
  Object.assign(spot, { x, y })
  handle(ctx, x, y, '#4ade80')
  ctx.fillStyle = 'rgba(7, 17, 31, 0.9)'
  ctx.strokeStyle = PALE
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(x, y, 18, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  const turn = way ? Math.atan2(-Math.cos(compass) * way, -Math.sin(compass) * way) : -Math.PI / 2
  for (const [side, color] of [[1, '#f87171'], [-1, PALE]] as const) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x + Math.cos(turn) * 15 * side, y + Math.sin(turn) * 15 * side)
    ctx.lineTo(x + Math.sin(turn) * 5, y - Math.cos(turn) * 5)
    ctx.lineTo(x - Math.sin(turn) * 5, y + Math.cos(turn) * 5)
    ctx.fill()
  }
  write(ctx, `${wireField().toFixed(1)} µT`, x, y + 36, '#4ade80', { align: 'center', width: w })
  write(ctx, state.current > 0 ? L('current towards you', 'धारा आपकी ओर') : state.current < 0 ? L('current away from you', 'धारा आपसे दूर') : L('no current', 'धारा नहीं'), 14, h - 14, ORANGE, { size: 13 })
}

function drawCoil(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const [cx, cy] = [w / 2, h / 2 + (challenge ? 14 : 0)]
  const long = Math.min(w * 0.42, 330)
  const r = Math.min(h * 0.15, long * 0.24)
  const count = Math.max(4, Math.min(16, Math.round(state.turns / 25)))
  const wires = Array.from({ length: count }, (_, i) => -long / 2 + (long * (i + 0.5)) / count)
  /** Field of long wires seen from the end; far enough from the truth to be a picture, close enough to have the right shape. */
  const at = (x: number, y: number) => {
    let [bx, by] = [0, 0]
    for (const wx of wires) {
      for (const [wy, sign] of [[r, 1], [-r, -1]]) {
        const [dx, dy] = [x - wx, y - wy]
        const far = Math.max(30, dx * dx + dy * dy)
        bx -= (sign * dy) / far
        by += (sign * dx) / far
      }
    }
    return [bx, by]
  }
  if (state.current) {
    const way = Math.sign(state.current)
    const strong = 0.35 + 0.6 * Math.min(1, coilField() / 15)
    for (const start of [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8]) {
      ctx.strokeStyle = `rgba(167, 139, 250, ${strong})`
      ctx.lineWidth = 2
      for (const side of [1, -1]) {
        let [x, y] = [0, start * r]
        ctx.beginPath()
        ctx.moveTo(cx + x, cy - y)
        for (let i = 0; i < 1500; i++) {
          const [bx, by] = at(x, y)
          const size = Math.hypot(bx, by) || 1
          x += (bx / size) * 2 * side
          y += (by / size) * 2 * side
          ctx.lineTo(cx + x, cy - y)
          // Back in the middle, outside: the other half of the line meets it here.
          if (i > 40 && x * side < 0) break
          if (Math.abs(x) > w || Math.abs(y) > h) break
        }
        ctx.stroke()
      }
      arrow(ctx, cx - 8 * way, cy - start * r, cx + 8 * way, cy - start * r, 'rgba(167, 139, 250, 0.95)', 2)
    }
    // The field leaves the coil at its north pole.
    for (const [name, side] of [['N', way], ['S', -way]] as const) write(ctx, name, cx + side * (long / 2 + 26), cy + 9, name === 'N' ? '#f87171' : BLUE, { size: 25, align: 'center', weight: 800 })
  }
  const dot = Math.min(10, (long / count) * 0.42)
  for (const x of wires) {
    wireEnd(ctx, cx + x, cy - r, dot, state.current > 0)
    wireEnd(ctx, cx + x, cy + r, dot, state.current < 0)
  }
  write(ctx, `${coilField().toFixed(1)} mT`, cx, cy + r + 34, '#4ade80', { size: 18, align: 'center', weight: 700 })
  write(ctx, L('a coil 10 cm long, cut open', '10 cm लंबी कुंडली, बीच से काटी हुई'), 14, h - 14, MUTED, { size: 13 })
}

function drawForce(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const [cx, cy] = [w / 2, h / 2 + (challenge ? 14 : 0)]
  const gap = Math.min(w * 0.24, 150)
  const tall = h * 0.5
  const wide = Math.min(w * 0.18, 110)
  pole(ctx, 'N', cx - gap - wide, cy - tall / 2, wide, tall)
  pole(ctx, 'S', cx + gap, cy - tall / 2, wide, tall)
  const lines = Math.round(state.magnet / 70)
  for (let i = 0; i < lines; i++) {
    const y = cy - tall / 2 + (tall * (i + 0.5)) / lines
    arrow(ctx, cx - gap + 6, y, cx + gap - 6, y, 'rgba(167, 139, 250, 0.55)', 2)
  }
  const push = Math.sign(state.current) * Math.min(1, force() / 500)
  const y = cy - push * tall * 0.18
  wireEnd(ctx, cx, y, 18, state.current > 0)
  if (force() > 0) arrow(ctx, cx, y - Math.sign(push) * 22, cx, y - Math.sign(push) * (40 + Math.abs(push) * tall * 0.3), '#4ade80', 5)
  write(ctx, `F = ${force().toFixed(0)} mN`, cx + 28, y + 5, '#4ade80', { size: 17, weight: 700 })
  write(ctx, L('10 cm of wire between the poles', 'ध्रुवों के बीच 10 cm तार'), 14, h - 14, MUTED, { size: 13 })
}

function drawMotor(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const [cx, cy] = [w / 2, h / 2 + (challenge ? 14 : 0)]
  const r = Math.min(w * 0.17, h * 0.27)
  const wide = Math.min(w * 0.16, 100)
  pole(ctx, 'N', cx - r - 34 - wide, cy - r * 0.9, wide, r * 1.8)
  pole(ctx, 'S', cx + r + 34, cy - r * 0.9, wide, r * 1.8)
  for (let i = 0; i < Math.round(state.magnet / 90); i++) {
    const y = cy - r * 0.85 + (r * 1.7 * (i + 0.5)) / Math.round(state.magnet / 90)
    arrow(ctx, cx - r - 28, y, cx + r + 28, y, 'rgba(167, 139, 250, 0.35)', 1.6)
  }
  const way = Math.sign(state.current)
  const ends = [angle, angle + Math.PI].map((a) => [cx + Math.cos(a) * r, cy - Math.sin(a) * r, Math.cos(a)] as const)
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.75)'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(ends[0][0], ends[0][1])
  ctx.lineTo(ends[1][0], ends[1][1])
  ctx.stroke()
  for (const [x, y, side] of ends) {
    // The commutator turns the current round at the top and the bottom, so the right side is always pushed the same way.
    wireEnd(ctx, x, y, 16, side * way > 0)
    const push = Math.sign(side) * way * (18 + Math.min(1, torque() / 1.5) * r * 0.5)
    if (way && state.magnet && Math.abs(side) > 0.08) arrow(ctx, x, y - Math.sign(push) * 18, x, y - push - Math.sign(push) * 14, '#4ade80', 4)
  }
  ctx.fillStyle = PALE
  ctx.beginPath()
  ctx.arc(cx, cy, 6, 0, Math.PI * 2)
  ctx.fill()
  const now = torque() * Math.abs(Math.cos(angle))
  write(ctx, L(`turning effect now: ${now.toFixed(2)} N·m`, `अभी बल आघूर्ण: ${now.toFixed(2)} N·m`), w / 2, Math.min(cy + r + 44, h - 36), '#4ade80', { align: 'center', width: w })
  write(ctx, L('a loop of 5 cm × 10 cm, seen from its end', '5 cm × 10 cm का लूप, सिरे से देखा हुआ'), 14, h - 14, MUTED, { size: 13 })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  ;({ wire: drawWire, coil: drawCoil, force: drawForce, motor: drawMotor })[state.view]!(ctx, w, h)
  if (challenge && target !== null) targetBadge(ctx, `${L('Coil: make', 'कुंडली: बनाएँ')} ${target.toFixed(1)} mT`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (state.view === 'motor' && torque() > 0) {
    angle = (angle + Math.sign(state.current) * Math.min(9, 0.8 + torque() * 6) * dt) % (Math.PI * 2)
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.magnetic-current'),
  subtitle: t('sub.magnetic-current'),
  selects: [
    {
      id: 'view',
      label: L('Experiment', 'प्रयोग'),
      options: [
        { value: 'wire', label: L('Field around a wire', 'तार के चारों ओर क्षेत्र') },
        { value: 'coil', label: L('Field of a coil', 'कुंडली का क्षेत्र') },
        { value: 'force', label: L('Force on a wire', 'तार पर बल') },
        { value: 'motor', label: L('Electric motor', 'विद्युत मोटर') },
      ],
      value: START.view,
    },
  ],
  sliders: [
    { id: 'current', label: L('Current I', 'धारा I'), min: -10, max: 10, step: 0.5, value: START.current, format: (v) => `${v.toFixed(1)} A` },
    { id: 'distance', label: L('Distance from the wire', 'तार से दूरी'), min: 1, max: 10, step: 0.5, value: START.distance, format: (v) => `${v.toFixed(1)} cm` },
    { id: 'turns', label: L('Turns of the coil or motor', 'कुंडली या मोटर के फेरे'), min: 10, max: 400, step: 10, value: START.turns },
    { id: 'magnet', label: L('Strength of the magnet', 'चुंबक की प्रबलता'), min: 0, max: 500, step: 10, value: START.magnet, format: (v) => `${v} mT` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.magnetic-current',
  dragHint: L('Around the wire: drag the compass', 'तार के चारों ओर: कंपास को खींचें'),
  onInput: (id, value) => {
    if (id === 'view') state.view = String(value)
    else state[id as 'current' | 'distance' | 'turns' | 'magnet'] = Number(value)
    update()
  },
  grab: (x, y) => (state.view === 'wire' && near(x, y, spot.x, spot.y, 28) ? 'compass' : null),
  drag: (_, x, y) => {
    compass = Math.atan2(spot.cy - y, x - spot.cx)
    shell.input('distance', Math.hypot(x - spot.cx, y - spot.cy) / spot.scale)
    shell.requestDraw()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      compass = -0.7
      Object.assign(state, START)
      for (const key of ['view', 'current', 'distance', 'turns', 'magnet'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 2 + Math.floor(Math.random() * 27) / 2
      if (challenge) {
        state.view = 'coil'
        shell.setValue('view', 'coil')
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { view, current, distance, turns, magnet } = state
  const amps = Math.abs(current)
  const lines = {
    wire: ['B = \\dfrac{\\mu_0 I}{2\\pi r}', `B = ${wireField().toFixed(1)}\\ \\text{µT ${L('at', 'दूरी')}}\\ ${distance}\\ \\text{cm}`],
    coil: ['B = \\dfrac{\\mu_0 N I}{\\ell}', `B = ${coilField().toFixed(2)}\\ \\text{mT}`],
    force: [`F = B I \\ell = ${(magnet / 1000).toFixed(2)} \\times ${amps} \\times 0.1`, `F = ${force().toFixed(0)}\\ \\text{mN}`],
    motor: ['M = N B I A', `= ${turns} \\times ${(magnet / 1000).toFixed(2)} \\times ${amps} \\times 0.005`, `M = ${torque().toFixed(2)}\\ \\text{N·m}\\ \\text{${L('at most', 'अधिकतम')}}`],
  }[view]!
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const off = target === null ? 0 : Math.abs(coilField() - target) / target
  shell.showScore(challenge && target !== null, view !== 'coil' ? 0 : off < 0.03 ? 100 : Math.max(0, Math.round(88 - off * 90)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
