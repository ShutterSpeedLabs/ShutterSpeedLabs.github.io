import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { faces, measure, type Solid, type Vec } from '../../lib/solids'
import { raw } from '../../lib/theme'

const START = { solid: 'cuboid' as Solid, a: 6, b: 4, h: 5, open: 0 }
const state = { ...START }
let challenge = false
let target: number | null = null
let yaw = 0.6
let pitch = 0.42
let playing = false
let way = 1
let lastTime = 0
const held = { x: 0, y: 0 }
const spot = { x: 0, y: 0, reach: 0 }

/** Base, sides and top, as red, green, blue. */
const COLORS = [[76, 201, 240], [247, 178, 103], [167, 139, 250]]

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 52 : 12
  const { solid, a, b } = state
  const all = faces(solid, state, solid === 'sphere' ? 0 : state.open / 100)
  // Turn about the upright axis, then tip towards the viewer. The third number says how near a point is.
  // While it opens, the view moves to where the flat net can be seen best: from above, or from the front.
  const opened = solid === 'sphere' ? 0 : state.open / 100
  const [about, tip] = [yaw - 0.55 * opened, pitch + (solid === 'cuboid' || solid === 'pyramid' ? 0.75 : -0.4) * opened]
  const [cy, sy, cp, sp] = [Math.cos(about), Math.sin(about), Math.cos(tip), Math.sin(tip)]
  const turned = all.map((face) => ({
    ...face,
    points: face.points.map(([x, y, z]): Vec => {
      const [u, v] = [x * cy - y * sy, x * sy + y * cy]
      return [u, -(z * cp + v * sp), z * sp - v * cp]
    }),
  }))
  const flat = turned.flatMap(({ points }) => points)
  const [left, right] = [Math.min(...flat.map(([x]) => x)), Math.max(...flat.map(([x]) => x))]
  const [high, low] = [Math.min(...flat.map(([, y]) => y)), Math.max(...flat.map(([, y]) => y))]
  const room = { w: w - 40, h: h - top - (narrow ? 62 : 74) }
  // Small solids are drawn small, large ones so that they fit.
  const scale = Math.min(room.w / (right - left), room.h / (low - high), narrow ? 20 : 34)
  const [ox, oy] = [w / 2 - ((left + right) / 2) * scale, top + room.h / 2 + 6 - ((high + low) / 2) * scale]
  Object.assign(spot, { x: w / 2, y: top + room.h / 2, reach: Math.max(right - left, low - high) * scale * 0.55 + 20 })

  const depth = (points: Vec[]) => points.reduce((sum, [, , z]) => sum + z, 0) / points.length
  turned.sort((p, q) => depth(p.points) - depth(q.points))
  for (const { points, part, smooth } of turned) {
    // A face that looks straight at us is bright, one that we see from the side is darker.
    const [p, q, r] = [points[0], points[Math.floor(points.length / 3)], points[Math.floor((points.length * 2) / 3)]]
    const [ux, uy, uz, vx, vy, vz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2], r[0] - p[0], r[1] - p[1], r[2] - p[2]]
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]
    const size = Math.hypot(n[0], n[1], n[2]) || 1
    const light = 0.5 + 0.5 * Math.abs((n[2] * 0.8 + n[1] * -0.45 + n[0] * 0.25) / size)
    const [red, green, blue] = COLORS[part].map((c) => Math.round(c * light))
    ctx.fillStyle = raw(`rgba(${red}, ${green}, ${blue}, ${smooth ? 1 : 0.94})`)
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(ox + x * scale, oy + y * scale)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = smooth ? raw(`rgb(${red}, ${green}, ${blue})`) : raw('rgba(7, 17, 31, 0.85)')
    ctx.lineWidth = smooth ? 0.8 : 1.8
    ctx.stroke()
  }

  const names = {
    cuboid: L(`${a} × ${b} × ${state.h} cm`, `${a} × ${b} × ${state.h} cm`),
    cylinder: L(`radius ${a} cm, height ${state.h} cm`, `त्रिज्या ${a} cm, ऊँचाई ${state.h} cm`),
    cone: L(`radius ${a} cm, height ${state.h} cm, slant ${measure(solid, state).slant.toFixed(1)} cm`, `त्रिज्या ${a} cm, ऊँचाई ${state.h} cm, तिर्यक ${measure(solid, state).slant.toFixed(1)} cm`),
    pyramid: L(`square base ${a} cm, height ${state.h} cm`, `वर्ग आधार ${a} cm, ऊँचाई ${state.h} cm`),
    sphere: state.open ? L('A sphere has no flat net', 'गोले का कोई सपाट जाल नहीं होता') : L(`radius ${a} cm`, `त्रिज्या ${a} cm`),
  }
  write(ctx, names[solid], w / 2, h - 16, 'rgba(232, 238, 247, 0.95)', { size: narrow ? 13 : 16, align: 'center', width: w })
  if (challenge && target !== null) targetBadge(ctx, `${L('Volume', 'आयतन')} ${target} cm³`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    state.open = Math.max(0, Math.min(100, state.open + way * dt * 45))
    if (state.open === 0 || state.open === 100) setPlaying(false)
    shell.setValue('open', Math.round(state.open))
    update()
  }
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : state.open >= 50 ? L('Fold up', 'मोड़कर बनाएँ') : L('Unfold', 'खोलें'))
}

const KEYS = ['solid', 'a', 'b', 'h', 'open'] as const
const shell = new SimShell({
  title: t('title.solids'),
  subtitle: t('sub.solids'),
  selects: [
    {
      id: 'solid',
      label: L('Solid', 'ठोस'),
      options: [
        { value: 'cuboid', label: L('Cuboid', 'घनाभ') },
        { value: 'cylinder', label: L('Cylinder', 'बेलन') },
        { value: 'cone', label: L('Cone', 'शंकु') },
        { value: 'pyramid', label: L('Pyramid', 'पिरामिड') },
        { value: 'sphere', label: L('Sphere', 'गोला') },
      ],
      value: START.solid,
    },
  ],
  sliders: [
    { id: 'a', label: L('Length, side or radius', 'लंबाई, भुजा या त्रिज्या'), min: 1, max: 10, step: 1, value: START.a, format: (v) => `${v} cm` },
    { id: 'b', label: L('Width (cuboid)', 'चौड़ाई (घनाभ)'), min: 1, max: 10, step: 1, value: START.b, format: (v) => `${v} cm` },
    { id: 'h', label: L('Height (not for the sphere)', 'ऊँचाई (गोले में नहीं)'), min: 1, max: 12, step: 1, value: START.h, format: (v) => `${v} cm` },
    { id: 'open', label: L('Unfold', 'खोलें'), min: 0, max: 100, step: 1, value: START.open, format: (v) => `${Math.round(v)} %` },
  ],
  buttons: [
    { id: 'run', label: L('Unfold', 'खोलें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.solids',
  dragHint: L('Drag the solid to turn it', 'ठोस को घुमाने के लिए खींचें'),
  onInput: (id, value) => {
    if (id === 'solid') state.solid = value as Solid
    else state[id as 'a' | 'b' | 'h' | 'open'] = Number(value)
    if (id === 'open') setPlaying(false)
    update()
  },
  grab: (x, y) => (Math.hypot(x - spot.x, y - spot.y) < spot.reach ? 'solid' : null),
  drag: (_, x, y, start) => {
    if (!start) {
      yaw += (x - held.x) * 0.012
      pitch = Math.max(-1.5, Math.min(1.5, pitch + (y - held.y) * 0.012))
      shell.requestDraw()
    }
    Object.assign(held, { x, y })
  },
  onButton: (id) => {
    if (id === 'run') {
      if (!playing) way = state.open >= 50 ? -1 : 1
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      yaw = 0.6
      pitch = 0.42
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
      setPlaying(false)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = [60, 72, 96, 120, 144, 150, 168, 180, 200, 240, 280, 300, 336, 360, 400][Math.floor(Math.random() * 15)]
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { solid, a, b, h } = state
  const { volume, surface, slant } = measure(solid, state)
  const tidy = (value: number) => String(Number(value.toFixed(1)))
  const [v, s] = {
    cuboid: [`V = lwh = ${a} \\times ${b} \\times ${h}`, 'A = 2(lw + wh + lh)'],
    cylinder: [`V = \\pi r^2 h = \\pi \\times ${a}^2 \\times ${h}`, 'A = 2\\pi r(r + h)'],
    cone: [`V = \\tfrac13 \\pi r^2 h = \\tfrac13 \\pi \\times ${a}^2 \\times ${h}`, `A = \\pi r(r + \\ell),\\ \\ell = ${tidy(slant)}`],
    pyramid: [`V = \\tfrac13 a^2 h = \\tfrac13 \\times ${a}^2 \\times ${h}`, `A = a^2 + 2as,\\ s = ${tidy(slant)}`],
    sphere: [`V = \\tfrac43 \\pi r^3 = \\tfrac43 \\pi \\times ${a}^3`, 'A = 4\\pi r^2'],
  }[solid]
  shell.setEquation(`\\begin{gathered} ${v} \\\\ V = ${tidy(volume)}\\ \\text{cm}^3 \\\\ ${s} \\\\ A = ${tidy(surface)}\\ \\text{cm}^2 \\end{gathered}`)
  const off = target === null ? 0 : Math.abs(volume - target) / target
  shell.showScore(challenge && target !== null, off < 0.015 ? 100 : Math.max(0, Math.round(88 - off * 90)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
