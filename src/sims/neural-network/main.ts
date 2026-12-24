import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

interface Dataset {
  id: string
  label: string
  points: [number, number, number][]
}

const DATASETS: Dataset[] = [
  { id: 'and', label: 'AND', points: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]] },
  { id: 'or', label: 'OR', points: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]] },
  { id: 'nand', label: 'NAND', points: [[0, 0, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]] },
  { id: 'xor', label: 'XOR', points: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]] },
]

const state = { w1: 1, w2: 1, b: -1.5, dataset: 'and' }
let challenge = false

const data = () => DATASETS.find((d) => d.id === state.dataset) ?? DATASETS[0]
const predict = (x1: number, x2: number) => (state.w1 * x1 + state.w2 * x2 + state.b >= 0 ? 1 : 0)
const accuracy = () => data().points.filter(([x1, x2, y]) => predict(x1, x2) === y).length / data().points.length

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const size = Math.min(w * 0.62, h * (w < 560 ? 0.6 : 0.72))
  const x0 = w * 0.08
  const y0 = h * 0.1
  const toX = (v: number) => x0 + (v / 1) * size
  const toY = (v: number) => y0 + size - v * size

  ctx.fillStyle = 'rgba(10, 18, 32, 0.8)'
  ctx.fillRect(x0, y0, size, size)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, size - 1, size - 1)
  ctx.strokeStyle = 'rgba(120, 160, 220, 0.15)'
  for (let i = 1; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(x0 + (size * i) / 4, y0)
    ctx.lineTo(x0 + (size * i) / 4, y0 + size)
    ctx.moveTo(x0, y0 + (size * i) / 4)
    ctx.lineTo(x0 + size, y0 + (size * i) / 4)
    ctx.stroke()
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText('x₁', x0 + size - 10, y0 + size + 16)
  ctx.fillText('x₂', x0 - 14, y0 + 10)

  if (Math.abs(state.w2) > 0.001) {
    const xa = 0
    const ya = (-state.b - state.w1 * xa) / state.w2
    const xb = 1
    const yb = (-state.b - state.w1 * xb) / state.w2
    ctx.save()
    ctx.beginPath()
    ctx.rect(x0, y0, size, size)
    ctx.clip()
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(toX(xa), toY(ya))
    ctx.lineTo(toX(xb), toY(yb))
    ctx.stroke()
    ctx.restore()
  } else if (Math.abs(state.w1) > 0.001) {
    const x = -state.b / state.w1
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.9)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(toX(x), y0)
    ctx.lineTo(toX(x), y0 + size)
    ctx.stroke()
  }

  for (const [x1, x2, y] of data().points) {
    const px = toX(x1)
    const py = toY(x2)
    const pred = predict(x1, x2)
    ctx.beginPath()
    ctx.arc(px, py, 13, 0, Math.PI * 2)
    ctx.fillStyle = y === 1 ? 'rgba(76, 201, 240, 0.85)' : 'rgba(247, 178, 103, 0.85)'
    ctx.fill()
    ctx.strokeStyle = pred === y ? '#4ade80' : '#f87171'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = '#04121a'
    ctx.font = '700 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(pred), px, py)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }

  const acc = accuracy()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
  ctx.font = '700 15px system-ui, sans-serif'
  ctx.fillText(`${L('accuracy', 'सटीकता')} = ${(acc * 100).toFixed(0)}%`, x0, y0 + size + 42)
  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`${data().label} · w₁x₁ + w₂x₂ + b ≥ 0 → 1`, x0, y0 + size + 60)

  if (challenge) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 200, 14, 186, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('nn.goal')} ${data().label}`, w - 190, 33)
  }
}

const shell = new SimShell({
  title: t('title.neural-network'),
  subtitle: t('sub.neural-network'),
  sliders: [
    { id: 'w1', label: t('nn.w1'), min: -2, max: 2, step: 0.1, value: state.w1, format: (v) => v.toFixed(1) },
    { id: 'w2', label: t('nn.w2'), min: -2, max: 2, step: 0.1, value: state.w2, format: (v) => v.toFixed(1) },
    { id: 'b', label: t('nn.b'), min: -2, max: 2, step: 0.1, value: state.b, format: (v) => v.toFixed(1) },
  ],
  selects: [
    {
      id: 'dataset',
      label: t('nn.dataset'),
      options: DATASETS.map((d) => ({ value: d.id, label: d.label })),
      value: state.dataset,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.neural-network',
  onInput: (id, value) => {
    if (id === 'dataset') state.dataset = value as string
    else if (id === 'w1' || id === 'w2' || id === 'b') state[id] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      const options = DATASETS.filter((d) => d.id !== state.dataset)
      state.dataset = options[Math.floor(Math.random() * options.length)].id
      shell.setValue('dataset', state.dataset)
      Object.assign(state, { w1: 0, w2: 0, b: 0 })
      shell.setValue('w1', 0)
      shell.setValue('w2', 0)
      shell.setValue('b', 0)
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { w1: 1, w2: 1, b: -1.5, dataset: 'and' })
      shell.setValue('w1', 1)
      shell.setValue('w2', 1)
      shell.setValue('b', -1.5)
      shell.setValue('dataset', 'and')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function update(): void {
  const acc = accuracy()
  shell.setEquation(
    `\\begin{gathered} \\hat{y} = \\text{${L('step', 'स्टेप')}}(w_1x_1 + w_2x_2 + b) \\\\ w_1 = ${state.w1.toFixed(1)},\\ w_2 = ${state.w2.toFixed(1)},\\ b = ${state.b.toFixed(1)} \\\\ \\text{${L('accuracy', 'सटीकता')}} = ${(acc * 100).toFixed(0)}\\% \\end{gathered}`,
  )
  if (challenge) shell.showScore(true, Math.round(acc * 100))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
