import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { n1: 12, n2: 36, speed: 60, torque: 5, idler: 'no' }
const IDLER = 16
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = true
let lastTime = 0
/** How far the driving gear has turned, in radians. */
let turned = 0

const ratio = () => state.n2 / state.n1
const outSpeed = () => state.speed / ratio()
const outTorque = () => state.torque * ratio()
const power = () => (state.torque * state.speed * Math.PI * 2) / 60
const tidy = (value: number) => String(Number(value.toFixed(value < 10 ? 2 : 1)))

/** One gear; `phase` 0 puts a tooth exactly to the right. */
function drawGear(ctx: CanvasRenderingContext2D, x: number, y: number, teeth: number, module: number, phase: number, color: string): void {
  const pitch = (teeth * module) / 2
  const outer = pitch + module * 0.9
  const root = pitch - module * 1.05
  const step = (Math.PI * 2) / teeth
  ctx.beginPath()
  for (let i = 0; i < teeth; i++) {
    const mid = phase + i * step
    for (const [offset, r] of [[-0.29, root], [-0.15, outer], [0.15, outer], [0.29, root]] as const) {
      ctx.lineTo(x + Math.cos(mid + offset * step) * r, y + Math.sin(mid + offset * step) * r)
    }
  }
  ctx.closePath()
  ctx.globalAlpha = 0.3
  ctx.fillStyle = color
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.stroke()
  // Axle, and a mark that shows how far it has turned.
  ctx.beginPath()
  ctx.arc(x, y, Math.max(4, module * 1.6), 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + Math.cos(phase) * root * 0.86, y + Math.sin(phase) * root * 0.86)
  ctx.lineWidth = 4
  ctx.stroke()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const { n1, n2 } = state
  const idler = state.idler === 'yes'
  const narrow = w < 560
  const across = n1 + n2 + (idler ? IDLER : 0) + 2
  const tallest = Math.max(n1, n2) + 2
  const space = h - (narrow ? 104 : 128)
  const module = Math.min((w - 24) / across, space / tallest)
  const y = (narrow ? 44 : 52) + space / 2
  let x = (w - (across - 2) * module) / 2 + (n1 * module) / 2
  const x1 = x

  // Each next gear turns the other way, slower or faster by its teeth. Its phase puts a gap where the last one has a tooth.
  let phase = turned
  let teeth = n1
  drawGear(ctx, x, y, n1, module, phase, '#4cc9f0')
  const mesh = (next: number, color: string) => {
    x += ((teeth + next) * module) / 2
    phase = Math.PI + Math.PI / next - (phase * teeth) / next
    teeth = next
    drawGear(ctx, x, y, next, module, phase, color)
  }
  if (idler) mesh(IDLER, '#a78bfa')
  mesh(n2, '#f7b267')

  ctx.textAlign = 'center'
  const lines = (cx: number, color: string, ...words: string[]) => {
    ctx.fillStyle = color
    words.forEach((line, i) => {
      ctx.font = `${i ? 600 : 700} ${narrow ? 12 : 15}px system-ui, sans-serif`
      const half = ctx.measureText(line).width / 2 + 6
      ctx.fillText(line, Math.min(w - half, Math.max(half, cx)), h - (narrow ? 44 : 54) + i * (narrow ? 16 : 20))
    })
  }
  const way = (clockwise: boolean) => (clockwise ? '↻' : '↺')
  lines(Math.min(x1, w * 0.26), '#4cc9f0', `${L('Motor', 'मोटर')} ${way(true)}`, `${state.speed} rpm`, `${state.torque} N·m`)
  lines(Math.max(x, w * 0.72), '#f7b267', `${L('Output', 'आउटपुट')} ${way(idler)}`, `${tidy(outSpeed())} rpm`, `${tidy(outTorque())} N·m`)
  ctx.textAlign = 'left'

  if (challenge && target !== null) targetBadge(ctx, `${L('Output', 'आउटपुट')} ${target} rpm`, w)
}

function tick(time: number): void {
  const dt = Math.min(0.05, (time - (lastTime || time)) / 1000)
  lastTime = time
  if (playing) {
    turned += (state.speed / 60) * Math.PI * 2 * dt * 0.5
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.gears'),
  subtitle: t('sub.gears'),
  sliders: [
    { id: 'n1', label: L('Teeth on the motor gear', 'मोटर गियर के दाँते'), min: 8, max: 40, step: 1, value: START.n1 },
    { id: 'n2', label: L('Teeth on the output gear', 'आउटपुट गियर के दाँते'), min: 8, max: 60, step: 1, value: START.n2 },
    { id: 'speed', label: L('Motor speed', 'मोटर की चाल'), min: 10, max: 120, step: 5, value: START.speed, format: (v) => `${v} rpm` },
    { id: 'torque', label: L('Motor torque', 'मोटर का बल आघूर्ण'), min: 1, max: 20, step: 1, value: START.torque, format: (v) => `${v} N·m` },
  ],
  selects: [
    {
      id: 'idler',
      label: L('Third gear in between', 'बीच में तीसरा गियर'),
      options: [
        { value: 'no', label: L('No', 'नहीं') },
        { value: 'yes', label: L('Yes (idler, 16 teeth)', 'हाँ (आइडलर, 16 दाँते)') },
      ],
      value: START.idler,
    },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.gears',
  onInput: (id, value) => {
    if (id === 'idler') state.idler = String(value)
    else state[id as 'n1' | 'n2' | 'speed' | 'torque'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      Object.assign(state, START)
      for (const key of ['n1', 'n2', 'speed', 'torque', 'idler'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 10 * (1 + Math.floor(Math.random() * 30))
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  shell.setEquation(
    `\\begin{gathered} \\text{${L('gear ratio', 'गियर अनुपात')}} = \\dfrac{${state.n2}}{${state.n1}} = ${tidy(ratio())} \\\\ \\text{${L('output', 'आउटपुट')}}: ${tidy(outSpeed())}\\ \\text{rpm},\\ ${tidy(outTorque())}\\ \\text{N·m} \\\\ \\text{${L('power', 'शक्ति')}} = ${tidy(power())}\\ \\text{W} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(outSpeed() - target) / target
  shell.showScore(challenge && target !== null, off < 0.02 ? 100 : Math.max(0, Math.round(88 - off * 100)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
