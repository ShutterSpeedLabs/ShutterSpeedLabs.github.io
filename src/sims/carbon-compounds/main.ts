import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'
import { L, t } from '../../lib/i18n'

const state = { carbons: 2 }
let challenge = false
let target: number | null = null

const hydrogens = (n: number) => 2 * n + 2
const mass = (n: number) => 12 * n + hydrogens(n)

const sub = (n: number) =>
  String(n)
    .split('')
    .map((d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)])
    .join('')

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const n = state.carbons
  const cy = h * 0.44
  const spacing = Math.min(120, (w - 160) / Math.max(1, n))
  const startX = w / 2 - ((n - 1) * spacing) / 2

  const atom = (x: number, y: number, r: number, fill: string, label: string, dark = false) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = 'rgba(11, 15, 20, 0.55)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = dark ? raw('#e8eef7') : '#04121a'
    ctx.font = `700 ${r * 0.95}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x, y + 1)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }

  const bond = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.strokeStyle = 'rgba(232, 238, 247, 0.65)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }

  const points = Array.from({ length: n }, (_, i) => ({
    x: startX + i * spacing,
    y: cy + (i % 2 === 0 ? -16 : 16),
  }))

  for (let i = 0; i < n - 1; i++) bond(points[i].x, points[i].y, points[i + 1].x, points[i + 1].y)

  points.forEach((p, i) => {
    const up = { x: p.x - 10, y: p.y - 30 }
    const down = { x: p.x + 10, y: p.y + 30 }
    bond(p.x, p.y, up.x, up.y)
    bond(p.x, p.y, down.x, down.y)
    atom(up.x, up.y, 9, '#e8eef7', 'H')
    atom(down.x, down.y, 9, '#e8eef7', 'H')
    if (i === 0) {
      bond(p.x, p.y, p.x - 34, p.y)
      atom(p.x - 44, p.y, 9, '#e8eef7', 'H')
    }
    if (i === n - 1) {
      bond(p.x, p.y, p.x + 34, p.y)
      atom(p.x + 44, p.y, 9, '#e8eef7', 'H')
    }
    atom(p.x, p.y, 17, raw('#5b6b82'), 'C', true)
  })

  const formula = `C${sub(n)}H${sub(hydrogens(n))}`
  ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
  ctx.font = '700 22px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(formula, w / 2, h * 0.72)
  ctx.font = '600 14px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.fillText(`${L('molar mass', 'आण्विक द्रव्यमान')} = ${mass(n)} g/mol`, w / 2, h * 0.72 + 28)
  ctx.textAlign = 'left'

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 206, 14, 192, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target mass', 'लक्ष्य द्रव्यमान')} = ${target} g/mol`, w - 196, 33)
  }
}

const shell = new SimShell({
  title: t('title.carbon-compounds'),
  subtitle: t('sub.carbon-compounds'),
  sliders: [
    { id: 'carbons', label: t('car.carbons'), min: 1, max: 6, step: 1, value: state.carbons, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.carbon-compounds',
  onInput: (id, value) => {
    if (id === 'carbons') state.carbons = Number(value)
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
      state.carbons = 2
      shell.setValue('carbons', 2)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  const options = [18, 30, 44, 58, 72, 86]
  return options[Math.floor(Math.random() * options.length)]
}

function update(): void {
  const n = state.carbons
  shell.setEquation(
    `\\begin{gathered} C_{${n}}H_{${hydrogens(n)}} \\qquad M = ${mass(n)}\\ \\text{g/mol} \\\\ C_nH_{2n+2} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(mass(n) - target) * 6)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
