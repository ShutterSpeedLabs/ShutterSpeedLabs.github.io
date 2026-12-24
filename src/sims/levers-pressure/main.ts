import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const LIQUIDS = {
  water: { en: 'Water', hi: 'पानी', density: 1000, color: 'rgba(76, 201, 240, 0.4)' },
  sea: { en: 'Sea water', hi: 'समुद्री पानी', density: 1025, color: 'rgba(56, 140, 220, 0.45)' },
  oil: { en: 'Oil', hi: 'तेल', density: 900, color: 'rgba(227, 195, 65, 0.4)' },
  mercury: { en: 'Mercury', hi: 'पारा', density: 13600, color: 'rgba(190, 200, 215, 0.6)' },
}
type Liquid = keyof typeof LIQUIDS
const START = { mode: 'lever', liquid: 'water' as Liquid, left: 6, leftAt: 2, right: 4, rightAt: 2, depth: 4, push: 100, large: 100 }
const G = 9.8
/** The small piston of the press, in cm². */
const SMALL = 5
const state = { ...START }
let challenge = false
let target = { left: 0, leftAt: 0, right: 0 }
let tilt = 0
let lastTime = 0
const view = { x: 0, y: 0, unit: 1 }

const moment = (mass: number, at: number) => mass * G * at
const turning = () => moment(state.right, state.rightAt) - moment(state.left, state.leftAt)
const pressure = () => (LIQUIDS[state.liquid].density * G * state.depth) / 1000
const lifted = () => (state.push * state.large) / SMALL

const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'

function drawLever(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const [cx, cy] = [w / 2, top + (h - top) * 0.62]
  const unit = (w / 2 - 34) / 3.15
  Object.assign(view, { x: cx, y: cy, unit })
  ctx.fillStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx + 34, cy + h * 0.2)
  ctx.lineTo(cx - 34, cy + h * 0.2)
  ctx.fill()
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(tilt)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.fillRect(-3.15 * unit, -7, 6.3 * unit, 10)
  ctx.strokeStyle = 'rgba(7, 17, 31, 0.6)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (let d = -3; d <= 3; d += 0.5) {
    ctx.moveTo(d * unit, -7)
    ctx.lineTo(d * unit, d % 1 ? -2 : 3)
  }
  ctx.stroke()
  for (const [side, mass, at, color] of [[-1, state.left, state.leftAt, BLUE], [1, state.right, state.rightAt, ORANGE]] as const) {
    const size = 22 + Math.cbrt(mass) * (narrow ? 10 : 18)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(side * at * unit - size / 2, -7 - size, size, size, 6)
    ctx.fill()
    write(ctx, `${mass} kg`, side * at * unit, -7 - size / 2 + 5, '#07111f', { size: narrow ? 11 : 15, align: 'center', weight: 800 })
    write(ctx, `${at} m`, side * at * unit, 24, color, { size: narrow ? 12 : 15, align: 'center', weight: 700 })
  }
  ctx.restore()
  const net = turning()
  const words = Math.abs(net) < 0.01 ? L('In balance', 'संतुलन में') : net > 0 ? L('The right side goes down', 'दायाँ भाग नीचे जाता है') : L('The left side goes down', 'बायाँ भाग नीचे जाता है')
  write(ctx, words, w / 2, h - 14, Math.abs(net) < 0.01 ? GREEN : PALE, { size: narrow ? 15 : 19, align: 'center', weight: 700, width: w })
}

function drawDepth(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const box = { x: narrow ? 34 : 60, y: top + 24, w: w * (narrow ? 0.44 : 0.46), h: h - top - 46 }
  const { color } = LIQUIDS[state.liquid]
  ctx.fillStyle = color
  ctx.fillRect(box.x, box.y, box.w, box.h)
  ctx.strokeStyle = MUTED
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(box.x, box.y - 14)
  ctx.lineTo(box.x, box.y + box.h)
  ctx.lineTo(box.x + box.w, box.y + box.h)
  ctx.lineTo(box.x + box.w, box.y - 14)
  ctx.stroke()
  const Y = (depth: number) => box.y + (depth / 10) * (box.h - 22)
  Object.assign(view, { x: box.x + box.w * 0.45, y: Y(state.depth), unit: (box.h - 22) / 10 })
  for (let d = 0; d <= 10; d += 2) write(ctx, `${d}`, box.x - 8, Y(d) + 4, MUTED, { size: 12, align: 'right', weight: 500 })
  write(ctx, L('depth (m)', 'गहराई (m)'), box.x, box.y - 20, MUTED, { size: 12, width: w })
  // Pressure pushes from all sides, and equally strongly.
  const long = 12 + Math.min(1, pressure() / 200) * 46
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    arrow(ctx, view.x + Math.cos(a) * (20 + long), view.y + Math.sin(a) * (20 + long), view.x + Math.cos(a) * 18, view.y + Math.sin(a) * 18, 'rgba(248, 113, 113, 0.95)', 3)
  }
  handle(ctx, view.x, view.y, GREEN)
  const x = box.x + box.w + (narrow ? 14 : 44)
  write(ctx, `${pressure().toFixed(0)} kPa`, x, top + (h - top) * 0.32, GREEN, { size: narrow ? 22 : 34, weight: 700, width: w })
  write(ctx, L('from the liquid', 'द्रव के कारण'), x, top + (h - top) * 0.32 + 24, PALE, { size: narrow ? 12 : 15, width: w })
  write(ctx, `+ 101 kPa`, x, top + (h - top) * 0.55, MUTED, { size: narrow ? 16 : 22, weight: 700, width: w })
  write(ctx, L('from the air above', 'ऊपर की वायु से'), x, top + (h - top) * 0.55 + 22, MUTED, { size: narrow ? 12 : 15, width: w })
}

function drawPress(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const floor = h - 56
  const level = top + (h - top) * 0.5
  const small = w * 0.055
  const large = small * Math.sqrt(state.large / SMALL)
  const [x1, x2] = [w * 0.17, w * 0.52]
  // Both pistons stand on the same oil.
  ctx.fillStyle = 'rgba(227, 195, 65, 0.45)'
  ctx.fillRect(x1, level, small, floor - level)
  ctx.fillRect(x2, level, large, floor - level)
  ctx.fillRect(x1, floor - 26, x2 - x1 + 4, 26)
  ctx.strokeStyle = MUTED
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x1, level - 40)
  ctx.lineTo(x1, floor)
  ctx.lineTo(x2 + large, floor)
  ctx.lineTo(x2 + large, level - 40)
  ctx.moveTo(x1 + small, level - 40)
  ctx.lineTo(x1 + small, floor - 26)
  ctx.lineTo(x2, floor - 26)
  ctx.lineTo(x2, level - 40)
  ctx.stroke()
  ctx.fillStyle = PALE
  ctx.fillRect(x1 + 2, level - 12, small - 4, 12)
  ctx.fillRect(x2 + 2, level - 12, large - 4, 12)
  arrow(ctx, x1 + small / 2, level - 76, x1 + small / 2, level - 16, BLUE, 5)
  arrow(ctx, x2 + large / 2, level - 16, x2 + large / 2, level - 96, ORANGE, 8)
  const size = narrow ? 13 : 18
  write(ctx, `${state.push} N`, x1 + small / 2, level - 86, BLUE, { size, align: 'center', weight: 700, width: w })
  write(ctx, `${lifted().toFixed(0)} N`, x2 + large / 2, level - 106, ORANGE, { size: size + 4, align: 'center', weight: 700, width: w })
  write(ctx, `${SMALL} cm²`, x1 + small / 2, floor + 22, BLUE, { size, align: 'center', width: w })
  write(ctx, `${state.large} cm²`, x2 + large / 2, floor + 22, ORANGE, { size, align: 'center', width: w })
  write(ctx, L(`the same ${((state.push / SMALL) * 10).toFixed(0)} kPa everywhere`, `हर जगह समान ${((state.push / SMALL) * 10).toFixed(0)} kPa`), w / 2, h - 10, GREEN, { size: narrow ? 13 : 16, align: 'center', weight: 700, width: w })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 48 : 8
  ;({ lever: drawLever, depth: drawDepth, press: drawPress })[state.mode]!(ctx, w, h, top)
  if (challenge) targetBadge(ctx, L(`Balance it with ${target.right} kg on the right`, `दाईं ओर ${target.right} kg से संतुलित करें`), w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  const goal = state.mode === 'lever' ? Math.max(-0.16, Math.min(0.16, turning() * 0.0035)) : 0
  if (Math.abs(goal - tilt) > 1e-4) {
    tilt += (goal - tilt) * Math.min(1, dt * 7)
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const KEYS = ['mode', 'liquid', 'left', 'leftAt', 'right', 'rightAt', 'depth', 'push', 'large'] as const
const shell = new SimShell({
  title: t('title.levers-pressure'),
  subtitle: t('sub.levers-pressure'),
  selects: [
    {
      id: 'mode',
      label: L('Experiment', 'प्रयोग'),
      options: [
        { value: 'lever', label: L('Lever: a seesaw', 'उत्तोलक: सी-सॉ') },
        { value: 'depth', label: L('Pressure in a liquid', 'द्रव में दाब') },
        { value: 'press', label: L('Hydraulic press', 'द्रवचालित प्रेस') },
      ],
      value: START.mode,
    },
    { id: 'liquid', label: L('Liquid', 'द्रव'), options: Object.entries(LIQUIDS).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })), value: START.liquid },
  ],
  sliders: [
    { id: 'right', label: L('Seesaw: mass on the right', 'सी-सॉ: दायाँ द्रव्यमान'), min: 1, max: 20, step: 1, value: START.right, format: (v) => `${v} kg` },
    { id: 'rightAt', label: L('Seesaw: distance on the right', 'सी-सॉ: दाईं दूरी'), min: 0.25, max: 3, step: 0.25, value: START.rightAt, format: (v) => `${v} m` },
    { id: 'left', label: L('Seesaw: mass on the left', 'सी-सॉ: बायाँ द्रव्यमान'), min: 1, max: 20, step: 1, value: START.left, format: (v) => `${v} kg` },
    { id: 'leftAt', label: L('Seesaw: distance on the left', 'सी-सॉ: बाईं दूरी'), min: 0.25, max: 3, step: 0.25, value: START.leftAt, format: (v) => `${v} m` },
    { id: 'depth', label: L('Liquid: depth', 'द्रव: गहराई'), min: 0, max: 10, step: 0.5, value: START.depth, format: (v) => `${v} m` },
    { id: 'push', label: L('Press: your push', 'प्रेस: आपका बल'), min: 10, max: 500, step: 10, value: START.push, format: (v) => `${v} N` },
    { id: 'large', label: L('Press: large piston', 'प्रेस: बड़ा पिस्टन'), min: 5, max: 200, step: 5, value: START.large, format: (v) => `${v} cm²` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.levers-pressure',
  dragHint: L('Drag a weight along the seesaw, or the point in the liquid', 'सी-सॉ पर भार या द्रव में बिंदु को खींचें'),
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'mode' || id === 'liquid' ? String(value) : Number(value) })
    if (state.mode !== 'lever') challenge = false
    update()
  },
  grab: (x, y) => {
    if (state.mode === 'depth') return near(x, y, view.x, view.y, 28) ? 'depth' : null
    if (state.mode !== 'lever') return null
    for (const [id, side, at] of [['rightAt', 1, state.rightAt], ['leftAt', -1, state.leftAt]] as const) {
      const far = side * at * view.unit
      if (near(x, y, view.x + far * Math.cos(tilt), view.y - 30 + far * Math.sin(tilt), 38)) return id
    }
    return null
  },
  drag: (id, x, y) => {
    if (id === 'depth') shell.input('depth', state.depth + (y - view.y) / view.unit)
    else shell.input(id, Math.abs(x - view.x) / view.unit)
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      set(START)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge) {
        const pick = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1))
        let far = 0
        // Only tasks whose answer lies on a quarter of a metre, and not where the weight already is.
        while (far < 0.5 || far > 3 || far * 4 !== Math.round(far * 4) || far === state.rightAt) {
          target = { left: pick(2, 16), leftAt: pick(2, 12) / 4, right: pick(2, 16) }
          far = (target.left * target.leftAt) / target.right
        }
        set({ ...state, ...target, mode: 'lever' })
      }
    }
    update()
  },
  draw,
})

function set(values: typeof START): void {
  Object.assign(state, values)
  for (const key of KEYS) shell.setValue(key, values[key])
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { mode, left, leftAt, right, rightAt, depth, push, large, liquid } = state
  const lines = {
    lever: [`\\text{${L('left', 'बायाँ')}}: ${left} \\times 9.8 \\times ${leftAt} = ${moment(left, leftAt).toFixed(0)}\\ \\text{N·m}`, `\\text{${L('right', 'दायाँ')}}: ${right} \\times 9.8 \\times ${rightAt} = ${moment(right, rightAt).toFixed(0)}\\ \\text{N·m}`],
    depth: ['p = \\rho g h', `${LIQUIDS[liquid].density} \\times 9.8 \\times ${depth} = ${pressure().toFixed(1)}\\ \\text{kPa}`],
    press: ['\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}', `F_2 = ${push} \\times \\dfrac{${large}}{${SMALL}} = ${lifted().toFixed(0)}\\ \\text{N}`],
  }[mode]!
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const kept = left === target.left && leftAt === target.leftAt && right === target.right
  const off = Math.abs(turning()) / Math.max(1, moment(left, leftAt))
  shell.showScore(challenge, !kept ? Math.max(0, Math.round(50 - off * 30)) : off < 0.005 ? 100 : Math.max(0, Math.round(88 - off * 70)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
