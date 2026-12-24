import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

type BaseKey = 'square' | 'abs' | 'sqrt' | 'sin' | 'inv'

interface Params {
  base: BaseKey
  a: number
  b: number
  h: number
  k: number
}

const bases: Record<BaseKey, { label: string; latex: string; fn: (x: number) => number }> = {
  square: { label: 'x²', latex: 'x^2', fn: (x) => x * x },
  abs: { label: '|x|', latex: '|x|', fn: (x) => Math.abs(x) },
  sqrt: { label: '√x', latex: '\\sqrt{x}', fn: (x) => Math.sqrt(x) },
  sin: { label: 'sin x', latex: '\\sin x', fn: (x) => Math.sin(x) },
  inv: { label: '1/x', latex: '\\dfrac{1}{x}', fn: (x) => 1 / x },
}

const state: Params = { base: 'square', a: 1, b: 1, h: 0, k: 0 }
let target: Params | null = null
let challenge = false
const view = { cx: 0, cy: 0, scale: 1 }

const RANGE = 10

function g(p: Params, x: number): number {
  const y = bases[p.base].fn(p.b * (x - p.h))
  return p.a * y + p.k
}

const fmt = (v: number): string => {
  const r = Math.round(v * 10) / 10
  return (Object.is(r, -0) ? 0 : r).toString()
}
const inner = (h: number): string => (h === 0 ? 'x' : h > 0 ? `x - ${fmt(h)}` : `x + ${fmt(-h)}`)
const coeff = (v: number): string => (v === 1 ? '' : v === -1 ? '-' : fmt(v))
const tail = (k: number): string => (k === 0 ? '' : k > 0 ? ` + ${fmt(k)}` : ` - ${fmt(-k)}`)

function equation(p: Params): string {
  const x = inner(p.h)
  const bx = p.b === 1 ? x : `${fmt(p.b)}(${x})`
  const k = tail(p.k)
  switch (p.base) {
    case 'square':
      return `g(x) = ${coeff(p.a)}\\left(${bx}\\right)^2${k}`
    case 'abs':
      return `g(x) = ${coeff(p.a)}\\left|${bx}\\right|${k}`
    case 'sqrt':
      return `g(x) = ${coeff(p.a)}\\sqrt{${bx}}${k}`
    case 'sin':
      return `g(x) = ${coeff(p.a)}\\sin\\!\\left(${bx}\\right)${k}`
    case 'inv':
      return `g(x) = \\dfrac{${fmt(p.a)}}{${bx}}${k}`
  }
}

function makeTarget(): Params {
  const pick = (min: number, max: number) => Math.round((min + Math.random() * (max - min)) * 10) / 10
  let a = pick(-2.5, 2.5)
  if (Math.abs(a) < 0.5) a = a < 0 ? -1 : 1
  return {
    base: state.base,
    a,
    b: Math.round((0.5 + Math.random() * 1.5) * 10) / 10,
    h: pick(-4, 4),
    k: pick(-4, 4),
  }
}

function score(targetParams: Params, current: Params): number {
  let sum = 0
  let n = 0
  for (let x = -9; x <= 9; x += 0.1) {
    const yt = g(targetParams, x)
    const yc = g(current, x)
    if (!Number.isFinite(yt) && !Number.isFinite(yc)) continue
    if (!Number.isFinite(yt) || !Number.isFinite(yc)) {
      // Only one curve exists here (for example √x flipped the wrong way): count it as a miss.
      sum += 10
      n++
      continue
    }
    sum += Math.min(Math.abs(yt - yc), 30)
    n++
  }
  if (!n) return 0
  return Math.max(0, Math.round(100 - (sum / n) * 6))
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)

  const pad = 18
  const scale = Math.min((w - pad * 2) / (RANGE * 2), (h - pad * 2) / (RANGE * 2))
  const cx = w / 2
  const cy = h / 2
  const toX = (x: number) => cx + x * scale
  const toY = (y: number) => cy - y * scale
  const fromX = (px: number) => (px - cx) / scale
  Object.assign(view, { cx, cy, scale })

  const gridStep = scale < 18 ? 2 : 1
  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(120, 160, 220, 0.10)'
  ctx.beginPath()
  for (let x = -RANGE; x <= RANGE; x += gridStep) {
    const px = Math.round(toX(x)) + 0.5
    ctx.moveTo(px, 0)
    ctx.lineTo(px, h)
  }
  for (let y = -RANGE; y <= RANGE; y += gridStep) {
    const py = Math.round(toY(y)) + 0.5
    ctx.moveTo(0, py)
    ctx.lineTo(w, py)
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.beginPath()
  ctx.moveTo(0, Math.round(toY(0)) + 0.5)
  ctx.lineTo(w, Math.round(toY(0)) + 0.5)
  ctx.moveTo(Math.round(toX(0)) + 0.5, 0)
  ctx.lineTo(Math.round(toX(0)) + 0.5, h)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  for (let x = -RANGE + 2; x <= RANGE - 2; x += 2) {
    ctx.fillText(String(x), toX(x) + 3, toY(0) + 14)
  }
  for (let y = -RANGE + 2; y <= RANGE - 2; y += 2) {
    ctx.fillText(String(y), toX(0) + 6, toY(y) - 3)
  }

  const plot = (fn: (x: number) => number, color: string, lineWidth: number, dash: number[] = []) => {
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth = lineWidth
    ctx.setLineDash(dash)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()
    let pen = false
    let previous = 0
    for (let px = 0; px <= w; px += 1) {
      const x = fromX(px)
      const y = fn(x)
      if (!Number.isFinite(y)) {
        pen = false
        continue
      }
      const py = toY(y)
      if (py < -h * 2 || py > h * 3) {
        pen = false
        continue
      }
      // Jumping from above the graph to below it means an asymptote, not a steep line.
      const jumped = (previous < 0 && py > h) || (previous > h && py < 0)
      if (!pen || jumped) {
        ctx.moveTo(px, py)
        pen = true
      } else {
        ctx.lineTo(px, py)
      }
      previous = py
    }
    ctx.stroke()
    ctx.restore()
  }

  plot((x) => bases[state.base].fn(x), 'rgba(147, 164, 188, 0.55)', 1.5, [5, 5])

  if (challenge && target) {
    plot((x) => g(target!, x), 'rgba(247, 178, 103, 0.6)', 2.5, [8, 6])
  }

  ctx.save()
  ctx.shadowColor = 'rgba(76, 201, 240, 0.55)'
  ctx.shadowBlur = 14
  plot((x) => g(state, x), '#4cc9f0', 2.5)
  ctx.restore()

  // The parent function's origin lands on (h, k), whatever the function is.
  handle(ctx, toX(state.h), toY(state.k), '#f7b267')
  ctx.beginPath()
  ctx.arc(toX(state.h), toY(state.k), 5, 0, Math.PI * 2)
  ctx.fillStyle = '#f7b267'
  ctx.fill()
}

const shell = new SimShell({
  title: t('title.function-transformer'),
  subtitle: t('sub.function-transformer'),
  sliders: [
    { id: 'a', label: L('a · vertical stretch / flip', 'a · ऊर्ध्वाधर खिंचाव / पलटना'), min: -3, max: 3, step: 0.1, value: state.a, format: fmt },
    { id: 'b', label: L('b · horizontal stretch / flip', 'b · क्षैतिज खिंचाव / पलटना'), min: -2, max: 2, step: 0.1, value: state.b, format: fmt },
    { id: 'h', label: L('h · horizontal shift', 'h · क्षैतिज खिसकाव'), min: -5, max: 5, step: 0.1, value: state.h, format: fmt },
    { id: 'k', label: L('k · vertical shift', 'k · ऊर्ध्वाधर खिसकाव'), min: -5, max: 5, step: 0.1, value: state.k, format: fmt },
  ],
  selects: [
    {
      id: 'base',
      label: L('Parent function', 'मूल फलन'),
      options: (Object.keys(bases) as BaseKey[]).map((key) => ({ value: key, label: bases[key].label })),
      value: state.base,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.function-transformer',
  onInput: (id, value) => {
    if (id === 'base') state.base = value as BaseKey
    else state[id as 'a' | 'b' | 'h' | 'k'] = Number(value)
    update()
  },
  dragHint: L('Drag the orange dot to shift the graph', 'ग्राफ़ खिसकाने के लिए नारंगी बिंदु खींचें'),
  grab: (x, y) => (near(x, y, view.cx + state.h * view.scale, view.cy - state.k * view.scale) ? 'origin' : null),
  drag: (_handle, x, y) => {
    shell.input('h', (x - view.cx) / view.scale)
    shell.input('k', (view.cy - y) / view.scale)
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && !target) target = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      target = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      Object.assign(state, { a: 1, b: 1, h: 0, k: 0 })
      for (const key of ['a', 'b', 'h', 'k'] as const) shell.setValue(key, state[key])
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setEquation(equation(state))
  if (challenge && target) shell.showScore(true, score(target, state))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
