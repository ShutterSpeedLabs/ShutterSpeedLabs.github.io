import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { length: 6, width: 4 }
const MAX = { length: 12, width: 8 }
const state = { ...START }
let challenge = false
let target: { area: number; perimeter: number } | null = null
const view = { x: 0, y: 0, cell: 1 }

const area = () => state.length * state.width
const perimeter = () => 2 * (state.length + state.width)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const { length, width } = state
  const cell = Math.min((w - 90) / MAX.length, (h - 130) / MAX.width)
  const left = (w - cell * MAX.length) / 2 + 12
  const top = 74
  Object.assign(view, { x: left, y: top, cell })
  const right = left + length * cell
  const bottom = top + width * cell

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.14)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 0; i <= MAX.length; i++) {
    ctx.moveTo(left + i * cell, top)
    ctx.lineTo(left + i * cell, top + MAX.width * cell)
  }
  for (let j = 0; j <= MAX.width; j++) {
    ctx.moveTo(left, top + j * cell)
    ctx.lineTo(left + MAX.length * cell, top + j * cell)
  }
  ctx.stroke()

  ctx.fillStyle = 'rgba(76, 201, 240, 0.25)'
  ctx.fillRect(left, top, length * cell, width * cell)
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.7)'
  ctx.beginPath()
  for (let i = 1; i < length; i++) {
    ctx.moveTo(left + i * cell, top)
    ctx.lineTo(left + i * cell, bottom)
  }
  for (let j = 1; j < width; j++) {
    ctx.moveTo(left, top + j * cell)
    ctx.lineTo(right, top + j * cell)
  }
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (cell > 20) {
    ctx.fillStyle = 'rgba(232, 238, 247, 0.75)'
    ctx.font = `600 ${cell * 0.34}px system-ui, sans-serif`
    for (let j = 0; j < width; j++) for (let i = 0; i < length; i++) ctx.fillText(String(j * length + i + 1), left + (i + 0.5) * cell, top + (j + 0.5) * cell)
  }

  // The fence around it is the perimeter.
  ctx.strokeStyle = '#f7b267'
  ctx.lineWidth = 5
  ctx.strokeRect(left, top, length * cell, width * cell)
  ctx.fillStyle = '#f7b267'
  ctx.font = '700 15px system-ui, sans-serif'
  ctx.fillText(`${length} cm`, (left + right) / 2, top - 15)
  ctx.save()
  ctx.translate(left - 17, (top + bottom) / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.fillText(`${width} cm`, 0, 0)
  ctx.restore()
  handle(ctx, right, bottom, '#4ade80')

  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.font = `700 ${w < 480 ? 13 : 16}px system-ui, sans-serif`
  const edge = Math.min(left, 14 + Math.max(0, w - 480) / 3)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText(`${L('Area', 'क्षेत्रफल')} = ${area()} cm²`, edge, h - 16)
  ctx.fillStyle = '#f7b267'
  ctx.textAlign = 'right'
  ctx.fillText(`${L('Perimeter', 'परिमाप')} = ${perimeter()} cm`, w - edge, h - 16)
  ctx.textAlign = 'left'

  if (challenge && target) {
    targetBadge(ctx, `${L('Area', 'क्षेत्रफल')} ${target.area} cm², ${L('perimeter', 'परिमाप')} ${target.perimeter} cm`, w)
  }
}

const shell = new SimShell({
  title: t('title.area-perimeter'),
  subtitle: t('sub.area-perimeter'),
  sliders: [
    { id: 'length', label: L('Length', 'लंबाई'), min: 1, max: MAX.length, step: 1, value: START.length, format: (v) => `${v} cm` },
    { id: 'width', label: L('Width', 'चौड़ाई'), min: 1, max: MAX.width, step: 1, value: START.width, format: (v) => `${v} cm` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.area-perimeter',
  dragHint: L('Drag the corner of the rectangle', 'आयत के कोने को खींचें'),
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (x, y) => (near(x, y, view.x + state.length * view.cell, view.y + state.width * view.cell, 26) ? 'corner' : null),
  drag: (_, x, y) => {
    shell.input('length', (x - view.x) / view.cell)
    shell.input('width', (y - view.y) / view.cell)
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      shell.setValue('length', START.length)
      shell.setValue('width', START.width)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || !target)) {
        const [a, b] = [2 + Math.floor(Math.random() * 11), 2 + Math.floor(Math.random() * 7)]
        target = { area: a * b, perimeter: 2 * (a + b) }
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { length, width } = state
  shell.setEquation(
    `\\begin{gathered} \\text{${L('area', 'क्षेत्रफल')}} = ${length} \\times ${width} = ${area()}\\ \\text{cm}^2 \\\\ \\text{${L('perimeter', 'परिमाप')}} = 2 \\times (${length} + ${width}) = ${perimeter()}\\ \\text{cm} \\end{gathered}`,
  )
  const off = target ? Math.abs(area() - target.area) + Math.abs(perimeter() - target.perimeter) : 0
  shell.showScore(challenge && target !== null, off === 0 ? 100 : Math.max(0, 85 - off * 3))
  shell.requestDraw()
}

update()
