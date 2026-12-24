import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const A_COLOR = '#4cc9f0'
const B_COLOR = '#f7b267'
const T_COLOR = '#f25f5c'

interface Frac {
  num: number
  den: number
}

const state = { denA: 4, numA: 3, denB: 3, numB: 2 }
let challenge = false
let target: Frac | null = null

const valueOf = (num: number, den: number) => num / den
const symOf = (a: number, b: number) => (a > b ? '>' : a < b ? '<' : '=')

function drawBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  den: number,
  num: number,
  color: string,
  label: string,
): void {
  const radius = 8

  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(label, x - 10, y + height / 2 + 5)
  ctx.textAlign = 'left'

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.clip()

  ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
  ctx.fillRect(x, y, width, height)

  const seg = width / den
  ctx.fillStyle = color
  for (let i = 0; i < num; i++) ctx.fillRect(x + i * seg, y, seg, height)

  ctx.strokeStyle = 'rgba(11, 15, 20, 0.65)'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let i = 1; i < den; i++) {
    const px = x + i * seg
    ctx.moveTo(px, y)
    ctx.lineTo(px, y + height)
  }
  ctx.stroke()
  ctx.restore()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(x + 0.75, y + 0.75, width - 1.5, height - 1.5, radius)
  ctx.stroke()

  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(`${num}/${den}`, x + width + 10, y + height / 2 + 5)
}

function drawNumberLine(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  vA: number,
  vB: number,
): void {
  const x0 = 64
  const x1 = w - 64
  const y = h * 0.82
  const xOf = (v: number) => x0 + v * (x1 - x0)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()

  ctx.font = '11px system-ui, sans-serif'
  const labels: Record<number, string> = { 0: '0', 3: '1/4', 6: '1/2', 9: '3/4', 12: '1' }
  for (let i = 0; i <= 12; i++) {
    const x = xOf(i / 12)
    const major = i % 3 === 0
    ctx.strokeStyle = major ? 'rgba(160, 190, 230, 0.5)' : 'rgba(160, 190, 230, 0.25)'
    ctx.beginPath()
    ctx.moveTo(x, y - (major ? 6 : 3))
    ctx.lineTo(x, y + (major ? 6 : 3))
    ctx.stroke()
    if (major) {
      ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
      ctx.textAlign = 'center'
      ctx.fillText(labels[i], x, y + 34)
      ctx.textAlign = 'left'
    }
  }

  ctx.fillStyle = 'rgba(76, 201, 240, 0.75)'
  ctx.fillRect(x0, y - 8, xOf(vA) - x0, 4)
  ctx.fillStyle = 'rgba(247, 178, 103, 0.75)'
  ctx.fillRect(x0, y + 4, xOf(vB) - x0, 4)

  const dot = (v: number, color: string, above: boolean, label: string) => {
    const x = xOf(v)
    const yy = above ? y - 18 : y + 18
    ctx.beginPath()
    ctx.arc(x, yy, 6, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.fillStyle = '#04121a'
    ctx.font = '700 9px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x, yy + 0.5)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }
  dot(vA, A_COLOR, true, 'A')
  dot(vB, B_COLOR, false, 'B')
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const vA = valueOf(state.numA, state.denA)
  const vB = valueOf(state.numB, state.denB)

  const barX = 64
  const barW = w - 128
  const barH = Math.max(22, Math.min(36, h * 0.085))
  const yA = h * 0.12
  const yB = h * 0.28

  drawBar(ctx, barX, yA, barW, barH, state.denA, state.numA, A_COLOR, 'A')
  drawBar(ctx, barX, yB, barW, barH, state.denB, state.numB, B_COLOR, 'B')

  ctx.font = '700 20px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.textAlign = 'center'
  ctx.fillText(symOf(vA, vB), w / 2, yB - 2)
  ctx.textAlign = 'left'

  if (challenge && target) {
    drawBar(ctx, barX, h * 0.44, barW, barH, target.den, target.num, T_COLOR, L('Target', 'लक्ष्य'))
  }

  drawNumberLine(ctx, w, h, vA, vB)
}

const denominators = () =>
  Array.from({ length: 11 }, (_, i) => {
    const d = i + 2
    return { value: String(d), label: String(d) }
  })

const shell = new SimShell({
  title: t('title.fractions-lab'),
  subtitle: t('sub.fractions-lab'),
  sliders: [
    {
      id: 'numA',
      label: t('fractions.numA'),
      min: 0,
      max: state.denA,
      step: 1,
      value: state.numA,
      format: (v) => String(Math.round(v)),
    },
    {
      id: 'numB',
      label: t('fractions.numB'),
      min: 0,
      max: state.denB,
      step: 1,
      value: state.numB,
      format: (v) => String(Math.round(v)),
    },
  ],
  selects: [
    { id: 'denA', label: t('fractions.denA'), options: denominators(), value: String(state.denA) },
    { id: 'denB', label: t('fractions.denB'), options: denominators(), value: String(state.denB) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.fractions-lab',
  onInput: (id, value) => {
    if (id === 'denA') {
      state.denA = Number(value)
      state.numA = Math.min(state.numA, state.denA)
      shell.setSliderBounds('numA', 0, state.denA)
      shell.setValue('numA', state.numA)
    } else if (id === 'numA') {
      state.numA = Number(value)
    } else if (id === 'denB') {
      state.denB = Number(value)
      state.numB = Math.min(state.numB, state.denB)
      shell.setSliderBounds('numB', 0, state.denB)
      shell.setValue('numB', state.numB)
    } else if (id === 'numB') {
      state.numB = Number(value)
    }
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
      Object.assign(state, { denA: 4, numA: 3, denB: 3, numB: 2 })
      shell.setValue('denA', 4)
      shell.setValue('denB', 3)
      shell.setSliderBounds('numA', 0, 4)
      shell.setValue('numA', 3)
      shell.setSliderBounds('numB', 0, 3)
      shell.setValue('numB', 2)
    }
    update()
  },
  draw,
})

function makeTarget(): Frac {
  const dens = [2, 3, 4, 5, 6, 8, 10, 12]
  const den = dens[Math.floor(Math.random() * dens.length)]
  return { num: 1 + Math.floor(Math.random() * (den - 1)), den }
}

/** 3/4 is exactly 0.75, but 2/3 is only about 0.67. */
const decimalLatex = (num: number, den: number) =>
  `${Number.isInteger((num * 100) / den) ? '=' : '\\approx'} ${valueOf(num, den).toFixed(2)}`

function update(): void {
  const vA = valueOf(state.numA, state.denA)
  const vB = valueOf(state.numB, state.denB)
  shell.setEquation(
    `\\begin{gathered} \\dfrac{${state.numA}}{${state.denA}} ${decimalLatex(state.numA, state.denA)} \\qquad \\dfrac{${state.numB}}{${state.denB}} ${decimalLatex(state.numB, state.denB)} \\\\ \\dfrac{${state.numA}}{${state.denA}} ${symOf(vA, vB)} \\dfrac{${state.numB}}{${state.denB}} \\end{gathered}`,
  )
  if (challenge && target) {
    const score = Math.max(0, Math.round(100 - Math.abs(vA - target.num / target.den) * 100))
    shell.showScore(true, score)
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
