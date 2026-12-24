import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

const state = { start: 8, jump: 3, op: '+' as '+' | '-' }
let challenge = false
let target: number | null = null
const view = { x0: 0, spacing: 1, y: 0 }

const result = () => (state.op === '+' ? state.start + state.jump : state.start - state.jump)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const x0 = 44
  const x1 = w - 44
  const y = h * 0.62
  const toX = (n: number) => x0 + (n / 20) * (x1 - x0)
  const spacing = toX(1) - toX(0)
  Object.assign(view, { x0, spacing, y })

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()

  ctx.font = '600 11px system-ui, sans-serif'
  ctx.textAlign = 'center'
  for (let n = 0; n <= 20; n++) {
    const px = toX(n)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(px, y - 5)
    ctx.lineTo(px, y + 5)
    ctx.stroke()
    ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
    ctx.fillText(String(n), px, y + 20)
  }
  ctx.textAlign = 'left'

  const sign = state.op === '+' ? 1 : -1
  for (let k = 0; k < state.jump; k++) {
    const from = state.start + sign * k
    const to = from + sign
    const mid = toX((from + to) / 2)
    ctx.beginPath()
    ctx.arc(mid, y, spacing / 2 - 1, Math.PI, Math.PI * 2)
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.85)'
    ctx.lineWidth = 2
    ctx.stroke()

    const tipX = toX(to)
    const tipY = y - 7
    const head = Math.min(5, spacing * 0.2)
    ctx.beginPath()
    ctx.moveTo(tipX, tipY)
    ctx.lineTo(tipX - head, tipY - head * 1.5)
    ctx.lineTo(tipX + head, tipY - head * 1.5)
    ctx.closePath()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
    ctx.fill()
  }

  const dot = (n: number, color: string, label: string, dy: number) => {
    const px = toX(n)
    handle(ctx, px, y, color, 14)
    ctx.beginPath()
    ctx.arc(px, y, 8, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.fillStyle = color
    ctx.font = '700 12px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(label, px, y + dy)
    ctx.textAlign = 'left'
  }
  dot(state.start, '#4cc9f0', L('start', 'शुरू'), 40)
  dot(result(), '#f7b267', L('land', 'पहुँचे'), 56)

  ctx.textAlign = 'center'
  ctx.font = '700 34px system-ui, sans-serif'
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText(String(state.start), w / 2 - 90, h * 0.22)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.fillText(state.op, w / 2 - 42, h * 0.22)
  ctx.fillStyle = '#f7b267'
  ctx.fillText(String(state.jump), w / 2 + 4, h * 0.22)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.fillText('=', w / 2 + 48, h * 0.22)
  ctx.fillStyle = '#4ade80'
  ctx.fillText(String(result()), w / 2 + 92, h * 0.22)
  ctx.textAlign = 'left'

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 220, 14, 206, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('numline.target')} ${target}`, w - 210, 33)
  }
}

const shell = new SimShell({
  title: t('title.number-line'),
  subtitle: t('sub.number-line'),
  sliders: [
    { id: 'start', label: t('numline.start'), min: 5, max: 15, step: 1, value: state.start, format: (v) => String(Math.round(v)) },
    { id: 'jump', label: t('numline.jump'), min: 1, max: 5, step: 1, value: state.jump, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'op',
      label: t('numline.op'),
      options: [
        { value: '+', label: L('add (+)', 'जोड़ (+)') },
        { value: '-', label: L('subtract (−)', 'घटाना (−)') },
      ],
      value: state.op,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.number-line',
  onInput: (id, value) => {
    if (id === 'start') state.start = Number(value)
    else if (id === 'jump') state.jump = Number(value)
    else if (id === 'op') state.op = value as '+' | '-'
    update()
  },
  dragHint: L('Drag the blue or the orange dot', 'नीले या नारंगी बिंदु को खींचें'),
  grab: (x, y) => {
    if (near(x, y, view.x0 + result() * view.spacing, view.y)) return 'land'
    return near(x, y, view.x0 + state.start * view.spacing, view.y) ? 'start' : null
  },
  drag: (what, x) => {
    const n = Math.round((x - view.x0) / view.spacing)
    if (what === 'start') shell.input('start', n)
    else if (n !== state.start) {
      shell.input('op', n > state.start ? '+' : '-')
      shell.input('jump', Math.abs(n - state.start))
    }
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
      Object.assign(state, { start: 8, jump: 3, op: '+' })
      shell.setValue('start', 8)
      shell.setValue('jump', 3)
      shell.setValue('op', '+')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.floor(Math.random() * 21)
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} ${state.start} ${state.op === '+' ? '+' : '-'} ${state.jump} = ${result()} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(result() - target) * 20)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
