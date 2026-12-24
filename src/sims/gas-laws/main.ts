import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const R = 8.314
const state = { pressure: 100, temp: 300, amount: 1 }
let challenge = false
let target: number | null = null
let time = 0
let lastTime = 0

const volume = () => (state.amount * R * state.temp) / state.pressure

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.42
  const topY = 44
  const botY = h - 56
  const halfW = Math.min(150, w * 0.2)
  const v = volume()
  // The gas column is drawn to scale, so halving V really halves its height.
  const gasH = Math.max(10, ((botY - topY) * v) / 140)
  const pistonY = botY - gasH

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.strokeRect(cx - halfW, topY, halfW * 2, botY - topY)

  ctx.fillStyle = 'rgba(76, 201, 240, 0.12)'
  ctx.fillRect(cx - halfW, pistonY, halfW * 2, gasH)

  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.fillRect(cx - halfW - 6, pistonY - 12, halfW * 2 + 12, 12)
  ctx.fillRect(cx - 5, topY - 34, 10, pistonY - 12 - (topY - 34))

  for (let i = 0; i < 30; i++) {
    const phase = i * 2.399963
    const px = cx + Math.sin(time * (1.2 + (i % 5) * 0.4) + phase) * (halfW - 16)
    const spread = (i % 9) / 8
    const py = pistonY + 5 + spread * (gasH - 10) + Math.sin(time * 2 + phase * 2) * 4
    ctx.beginPath()
    ctx.arc(px, Math.min(botY - 5, Math.max(pistonY + 5, py)), 4, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
    ctx.fill()
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(`${L('gas', 'गैस')} · ${v.toFixed(1)} L`, cx - halfW, botY + 20)

  const bx = w * 0.74
  const rows: [string, string][] = [
    ['P', `${state.pressure} kPa`],
    ['T', `${state.temp} K`],
    ['n', `${state.amount} mol`],
    ['V = nRT/P', `${v.toFixed(1)} L`],
  ]
  rows.forEach(([label, value], i) => {
    const y = h * 0.3 + i * 34
    ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(label, bx, y)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
    ctx.font = '700 15px system-ui, sans-serif'
    ctx.fillText(value, bx + 110, y)
  })

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 196, 14, 182, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target V', 'लक्ष्य V')} = ${target.toFixed(0)} L`, w - 186, 33)
  }
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.04, (now - lastTime) / 1000)
  lastTime = now
  time += dt * Math.sqrt(state.temp / 300)
  shell.requestDraw()
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.gas-laws'),
  subtitle: t('sub.gas-laws'),
  sliders: [
    { id: 'pressure', label: t('gas.pressure'), min: 50, max: 300, step: 10, value: state.pressure, format: (v) => String(Math.round(v)) },
    { id: 'temp', label: t('gas.temp'), min: 250, max: 400, step: 10, value: state.temp, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'amount',
      label: t('gas.amount'),
      options: [
        { value: '0.5', label: '0.5 mol' },
        { value: '1', label: '1 mol' },
        { value: '2', label: '2 mol' },
      ],
      value: '1',
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.gas-laws',
  onInput: (id, value) => {
    if (id === 'pressure') state.pressure = Number(value)
    else if (id === 'temp') state.temp = Number(value)
    else if (id === 'amount') state.amount = Number(value)
    update()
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
      Object.assign(state, { pressure: 100, temp: 300, amount: 1 })
      shell.setValue('pressure', 100)
      shell.setValue('temp', 300)
      shell.setValue('amount', '1')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round(20 + Math.random() * 80)
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} PV = nRT \\\\ V = \\dfrac{${state.amount} \\times 8.314 \\times ${state.temp}}{${state.pressure}} = ${volume().toFixed(1)}\\ \\text{L} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(volume() - target) * 2)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
