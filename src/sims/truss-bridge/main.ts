import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { PANELS, solveTruss, type Truss } from '../../lib/truss'

const START = { load: 100, at: 2, height: 3, panel: 4 }
const state = { ...START }
let truss: Truss = solveTruss(state)
let challenge = false
let target: number | null = null
const view = { x: 0, y: 0, scale: 1 }

const TENSION = '#4cc9f0'
const COMPRESSION = '#f87171'
const largest = (sign: 1 | -1) => Math.max(0, ...truss.members.map(({ force }) => force * sign))

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const { joints, members } = truss
  const span = PANELS * state.panel
  const scale = Math.min((w - (narrow ? 50 : 110)) / span, (h - 210) / Math.max(state.height, 2))
  const left = (w - span * scale) / 2
  const road = h / 2 + (state.height * scale) / 2 - 4
  Object.assign(view, { x: left, y: road, scale })
  const at = ({ x, y }: { x: number; y: number }) => ({ x: left + x * scale, y: road - y * scale })
  const biggest = Math.max(largest(1), largest(-1), 0.001)

  // Supports: fixed on the left, rolling on the right.
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.85)'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.lineWidth = 2
  for (const [i, x] of [left, left + span * scale].entries()) {
    ctx.beginPath()
    if (i === 0) {
      ctx.moveTo(x, road + 6)
      ctx.lineTo(x - 13, road + 28)
      ctx.lineTo(x + 13, road + 28)
      ctx.closePath()
    } else ctx.arc(x, road + 16, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }

  for (const { from, to, force } of members) {
    const [a, b] = [at(joints[from]), at(joints[to])]
    ctx.strokeStyle = force > 0 ? TENSION : force < 0 ? COMPRESSION : 'rgba(160, 190, 230, 0.6)'
    ctx.lineWidth = 2.5 + (Math.abs(force) / biggest) * (narrow ? 7 : 11)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  for (const joint of joints) {
    const { x, y } = at(joint)
    ctx.beginPath()
    ctx.arc(x, y, narrow ? 3.5 : 5, 0, Math.PI * 2)
    ctx.fill()
  }

  // The number sits on a small plate, so that it can be read on its bar.
  ctx.font = `700 ${narrow ? 10 : 13}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const { from, to, force } of members) {
    const [a, b] = [at(joints[from]), at(joints[to])]
    const text = String(Math.round(Math.abs(force)))
    const half = ctx.measureText(text).width / 2 + 4
    const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2]
    ctx.fillStyle = '#0a1220'
    ctx.beginPath()
    ctx.roundRect(x - half, y - 9, half * 2, 18, 5)
    ctx.fill()
    ctx.fillStyle = force > 0 ? TENSION : force < 0 ? COMPRESSION : 'rgba(160, 190, 230, 0.9)'
    ctx.fillText(text, x, y + 1)
  }
  ctx.textBaseline = 'alphabetic'

  const load = at(joints[state.at])
  arrow(ctx, load.x, load.y + 8, load.x, load.y + 50, '#f7b267', 4)
  handle(ctx, load.x, load.y + 50, '#f7b267')
  ctx.fillStyle = '#f7b267'
  ctx.fillText(`${state.load} kN`, load.x, load.y + 78)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.fillText(`↑ ${truss.left.toFixed(0)} kN`, Math.max(30, left), road + 46)
  ctx.fillText(`↑ ${truss.right.toFixed(0)} kN`, Math.min(w - 30, left + span * scale), road + 46)

  ctx.font = `600 ${narrow ? 11 : 13}px system-ui, sans-serif`
  ctx.textAlign = 'left'
  ctx.fillStyle = TENSION
  ctx.fillText(L('■ pulled (tension)', '■ खिंचाव (तनाव)'), 12, h - 12)
  ctx.textAlign = 'right'
  ctx.fillStyle = COMPRESSION
  ctx.fillText(L('■ pushed (compression)', '■ दबाव (संपीडन)'), w - 12, h - 12)
  ctx.textAlign = 'left'

  if (challenge && target !== null) targetBadge(ctx, L(`Largest push ${target} kN`, `सबसे बड़ा दबाव ${target} kN`), w)
}

const shell = new SimShell({
  title: t('title.truss-bridge'),
  subtitle: t('sub.truss-bridge'),
  sliders: [
    { id: 'load', label: L('Weight of the truck', 'ट्रक का भार'), min: 10, max: 300, step: 10, value: START.load, format: (v) => `${v} kN` },
    { id: 'at', label: L('Truck at joint', 'ट्रक किस जोड़ पर'), min: 1, max: PANELS - 1, step: 1, value: START.at },
    { id: 'height', label: L('Height of the truss', 'ट्रस की ऊँचाई'), min: 1, max: 6, step: 0.5, value: START.height, format: (v) => `${v.toFixed(1)} m` },
    { id: 'panel', label: L('Length of one panel', 'एक खंड की लंबाई'), min: 2, max: 6, step: 0.5, value: START.panel, format: (v) => `${v.toFixed(1)} m` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.truss-bridge',
  dragHint: L('Drag the truck to another joint', 'ट्रक को दूसरे जोड़ पर खींचें'),
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (x, y) => (near(x, y, view.x + state.at * state.panel * view.scale, view.y + 50, 28) ? 'truck' : null),
  drag: (_, x) => shell.input('at', (x - view.x) / (state.panel * view.scale)),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['load', 'at', 'height', 'panel'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 10 * (5 + Math.floor(Math.random() * 26))
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  truss = solveTruss(state)
  const push = largest(-1)
  shell.setEquation(
    `\\begin{gathered} \\text{${L('largest pull', 'सबसे बड़ा खिंचाव')}} = ${largest(1).toFixed(1)}\\ \\text{kN} \\\\ \\text{${L('largest push', 'सबसे बड़ा दबाव')}} = ${push.toFixed(1)}\\ \\text{kN} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(push - target) / target
  shell.showScore(challenge && target !== null, off < 0.04 ? 100 : Math.max(0, Math.round(88 - off * 90)))
  shell.requestDraw()
}

update()
