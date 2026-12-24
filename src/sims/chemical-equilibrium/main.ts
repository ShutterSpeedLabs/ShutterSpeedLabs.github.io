import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const state = { kf: 0.6, kr: 0.3, initialA: 6 }
let A = state.initialA
let B = 0
let lastTime = 0
let lastEq = 0
const history: { a: number; b: number }[] = []
let challenge = false
let target: number | null = null

const K = () => state.kf / state.kr

function reset(): void {
  A = state.initialA
  B = 0
  history.length = 0
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const total = Math.max(A + B, 1)
  const barX = 50
  const barW = w * 0.36
  const barH = 34

  const bar = (y: number, value: number, color: string, label: string) => {
    ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
    ctx.fillRect(barX, y, barW, barH)
    ctx.fillStyle = color
    ctx.fillRect(barX, y, barW * Math.min(1, value / total), barH)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
    ctx.strokeRect(barX + 0.5, y + 0.5, barW - 1, barH - 1)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
    ctx.font = '600 13px system-ui, sans-serif'
    ctx.fillText(`${label} = ${value.toFixed(2)}`, barX + 8, y + barH / 2 + 5)
  }
  bar(h * 0.18, A, 'rgba(76, 201, 240, 0.75)', '[A]')
  bar(h * 0.18 + barH + 14, B, 'rgba(247, 178, 103, 0.75)', '[B]')

  const gx0 = 50
  const gx1 = w - 36
  const gy0 = h * 0.46
  const gy1 = h * 0.86
  const maxV = Math.max(total, 1)
  const toX = (i: number) => gx0 + (i / 400) * (gx1 - gx0)
  const toY = (v: number) => gy1 - (v / maxV) * (gy1 - gy0)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.beginPath()
  ctx.moveTo(gx0, gy1 + 0.5)
  ctx.lineTo(gx1, gy1 + 0.5)
  ctx.moveTo(gx0 + 0.5, gy0)
  ctx.lineTo(gx0 + 0.5, gy1)
  ctx.stroke()

  const line = (key: 'a' | 'b', color: string) => {
    ctx.beginPath()
    history.forEach((point, i) => {
      const px = toX(i)
      const py = toY(point[key])
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.stroke()
  }
  line('a', 'rgba(76, 201, 240, 0.9)')
  line('b', 'rgba(247, 178, 103, 0.9)')

  const eqA = total / (1 + K())
  const eqB = (K() * total) / (1 + K())
  for (const [value, color] of [[eqA, 'rgba(76, 201, 240, 0.4)'], [eqB, 'rgba(247, 178, 103, 0.4)']] as [number, string][]) {
    ctx.save()
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.moveTo(gx0, toY(value))
    ctx.lineTo(gx1, toY(value))
    ctx.stroke()
    ctx.restore()
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(L('concentration vs time', 'समय के साथ सांद्रता'), gx0, gy0 - 10)
  ctx.fillText(L('dashed = equilibrium prediction', 'टूटी रेखा = साम्य पर मान'), gx0, gy1 + 18)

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
    ctx.fillText(`${t('eq.target')} K = ${target.toFixed(1)}`, w - 210, 33)
  }
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  const sub = 4
  const step = dt / sub
  for (let i = 0; i < sub; i++) {
    const dA = -state.kf * A + state.kr * B
    A = Math.max(0, A + dA * step)
    B = Math.max(0, B - dA * step)
  }
  history.push({ a: A, b: B })
  if (history.length > 400) history.shift()
  shell.requestDraw()
  if (now - lastEq > 150) {
    update()
    lastEq = now
  }
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.chemical-equilibrium'),
  subtitle: t('sub.chemical-equilibrium'),
  sliders: [
    { id: 'kf', label: t('eq.kf'), min: 0.1, max: 2, step: 0.1, value: state.kf, format: (v) => v.toFixed(1) },
    { id: 'kr', label: t('eq.kr'), min: 0.1, max: 2, step: 0.1, value: state.kr, format: (v) => v.toFixed(1) },
    { id: 'initialA', label: t('eq.initial'), min: 1, max: 10, step: 1, value: state.initialA, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.equilibrium',
  onInput: (id, value) => {
    if (id === 'kf') state.kf = Number(value)
    else if (id === 'kr') state.kr = Number(value)
    else if (id === 'initialA') state.initialA = Number(value)
    reset()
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
      target = null
      Object.assign(state, { kf: 0.6, kr: 0.3, initialA: 6 })
      shell.setValue('kf', 0.6)
      shell.setValue('kr', 0.3)
      shell.setValue('initialA', 6)
      shell.setButtonLabel('challenge', t('shell.challenge'))
      reset()
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.5 + Math.random() * 5) * 10) / 10
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} A \\rightleftharpoons B \\qquad K = \\dfrac{k_f}{k_r} = ${K().toFixed(2)} \\\\ [A] = ${A.toFixed(2)} \\qquad [B] = ${B.toFixed(2)} \\\\ Q = \\dfrac{[B]}{[A]} = ${(B / A).toFixed(2)} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - (Math.abs(K() - target) / target) * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

reset()
update()
requestAnimationFrame(loop)
