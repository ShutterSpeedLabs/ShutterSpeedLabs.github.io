import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const A = 0
const B = 2
const ACCENT = '#4cc9f0'

type FnKey = 'square' | 'sin' | 'sqrt'
type Rule = 'left' | 'right' | 'mid' | 'trap'

const functions: Record<FnKey, { label: string; latex: string; fn: (x: number) => number }> = {
  square: { label: 'x²', latex: 'x^2', fn: (x) => x * x },
  sin: { label: 'sin x', latex: '\\sin x', fn: Math.sin },
  sqrt: { label: '√x', latex: '\\sqrt{x}', fn: Math.sqrt },
}

const state = { fn: 'square' as FnKey, n: 8, rule: 'left' as Rule }
let challenge = false

function riemann(fn: (x: number) => number, n: number, rule: Rule): number {
  const dx = (B - A) / n
  let sum = 0
  for (let i = 0; i < n; i++) {
    const x0 = A + i * dx
    const x1 = x0 + dx
    if (rule === 'left') sum += fn(x0)
    else if (rule === 'right') sum += fn(x1)
    else if (rule === 'mid') sum += fn((x0 + x1) / 2)
    else sum += (fn(x0) + fn(x1)) / 2
  }
  return sum * dx
}

function reference(fn: (x: number) => number): number {
  const n = 1000
  const dx = (B - A) / n
  let sum = fn(A) + fn(B)
  for (let i = 1; i < n; i++) sum += fn(A + i * dx) * (i % 2 ? 4 : 2)
  return (sum * dx) / 3
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const fn = functions[state.fn].fn
  const left = 52
  const right = w - 24
  const top = 26
  const bottom = h - 46
  const plotW = right - left
  const plotH = bottom - top
  const xMin = -0.3
  const xMax = 2.3

  let peak = 0
  for (let x = A; x <= B; x += 0.02) peak = Math.max(peak, fn(x))
  const yMax = Math.max(1.2, peak * 1.18)

  const toX = (x: number) => left + ((x - xMin) / (xMax - xMin)) * plotW
  const toY = (y: number) => bottom - (y / yMax) * plotH

  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(120, 160, 220, 0.12)'
  ctx.beginPath()
  for (let x = 0; x <= 2; x++) {
    const px = Math.round(toX(x)) + 0.5
    ctx.moveTo(px, top)
    ctx.lineTo(px, bottom)
  }
  for (let y = 1; y <= Math.floor(yMax); y++) {
    const py = Math.round(toY(y)) + 0.5
    ctx.moveTo(left, py)
    ctx.lineTo(right, py)
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.beginPath()
  ctx.moveTo(left, Math.round(toY(0)) + 0.5)
  ctx.lineTo(right + 6, Math.round(toY(0)) + 0.5)
  ctx.moveTo(Math.round(toX(0)) + 0.5, top)
  ctx.lineTo(Math.round(toX(0)) + 0.5, bottom + 6)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  for (let x = 0; x <= 2; x++) ctx.fillText(String(x), toX(x), bottom + 20)
  ctx.textAlign = 'right'
  for (let y = 1; y <= Math.floor(yMax); y++) ctx.fillText(String(y), left - 8, toY(y) + 4)
  ctx.textAlign = 'left'

  const dx = (B - A) / state.n
  for (let i = 0; i < state.n; i++) {
    const x0 = A + i * dx
    const x1 = x0 + dx
    ctx.beginPath()
    if (state.rule === 'trap') {
      const ya = fn(x0)
      const yb = fn(x1)
      ctx.moveTo(toX(x0), toY(0))
      ctx.lineTo(toX(x0), toY(ya))
      ctx.lineTo(toX(x1), toY(yb))
      ctx.lineTo(toX(x1), toY(0))
    } else {
      const y = state.rule === 'left' ? fn(x0) : state.rule === 'right' ? fn(x1) : fn((x0 + x1) / 2)
      ctx.rect(toX(x0), toY(y), toX(x1) - toX(x0), toY(0) - toY(y))
    }
    ctx.closePath()
    ctx.fillStyle = 'rgba(76, 201, 240, 0.16)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.5)'
    ctx.stroke()
  }

  ctx.save()
  ctx.shadowColor = 'rgba(76, 201, 240, 0.5)'
  ctx.shadowBlur = 10
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 2.5
  ctx.beginPath()
  for (let i = 0; i <= 200; i++) {
    const x = A + (i / 200) * (B - A)
    const px = toX(x)
    const py = toY(fn(x))
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.stroke()
  ctx.restore()

  const approx = riemann(fn, state.n, state.rule)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(`A ≈ ${approx.toFixed(3)}`, left + 8, top + 14)
}

const shell = new SimShell({
  title: t('title.area-under-curve'),
  subtitle: t('sub.area-under-curve'),
  sliders: [
    {
      id: 'n',
      label: t('area.n'),
      min: 1,
      max: 50,
      step: 1,
      value: state.n,
      format: (v) => String(Math.round(v)),
    },
  ],
  selects: [
    {
      id: 'fn',
      label: t('area.fn'),
      options: (Object.keys(functions) as FnKey[]).map((key) => ({
        value: key,
        label: functions[key].label,
      })),
      value: state.fn,
    },
    {
      id: 'rule',
      label: t('area.rule'),
      options: [
        { value: 'left', label: t('area.left') },
        { value: 'right', label: t('area.right') },
        { value: 'mid', label: t('area.mid') },
        { value: 'trap', label: t('area.trap') },
      ],
      value: state.rule,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.area-under-curve',
  onInput: (id, value) => {
    if (id === 'n') state.n = Number(value)
    else if (id === 'fn') state.fn = value as FnKey
    else if (id === 'rule') state.rule = value as Rule
    update()
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
      shell.setSliderBounds('n', 1, challenge ? 12 : 50)
      if (challenge) startChallenge()
    }
    if (id === 'new') {
      challenge = true
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
      shell.setSliderBounds('n', 1, 12)
      startChallenge()
    }
    if (id === 'reset') {
      challenge = false
      shell.setButtonLabel('challenge', t('shell.challenge'))
      Object.assign(state, { fn: 'square', n: 8, rule: 'left' })
      shell.setValue('fn', 'square')
      shell.setValue('rule', 'left')
      shell.setSliderBounds('n', 1, 50)
      shell.setValue('n', 8)
    }
    update()
  },
  draw,
})

function startChallenge(): void {
  const keys = Object.keys(functions) as FnKey[]
  const next = keys[Math.floor(Math.random() * keys.length)]
  state.fn = next
  state.n = 1
  state.rule = 'left'
  shell.setValue('fn', next)
  shell.setValue('n', 1)
  shell.setValue('rule', 'left')
}

function update(): void {
  const fn = functions[state.fn]
  const exact = reference(fn.fn)
  const approx = riemann(fn.fn, state.n, state.rule)
  const errPct = Math.abs(exact) < 1e-9 ? 0 : (Math.abs(approx - exact) / Math.abs(exact)) * 100
  shell.setEquation(
    `\\begin{gathered} \\int_0^2 ${fn.latex}\\,dx \\approx ${approx.toFixed(3)} \\\\ \\text{${L('exact', 'सही मान')}} = ${exact.toFixed(3)} \\qquad \\text{${L('error', 'त्रुटि')}} = ${errPct.toFixed(1)}\\% \\end{gathered}`,
  )
  if (challenge) shell.showScore(true, Math.max(0, Math.round(100 - errPct * 5)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
