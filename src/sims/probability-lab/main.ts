import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

interface Ball {
  r: number
  t: number
  x: number
  choices: boolean[]
}

const state = { rows: 8, p: 0.5 }
let counts: number[] = Array(state.rows + 1).fill(0)
let balls: Ball[] = []
let total = 0
let running = true
let lastTime = 0
let stepAcc = 0
let spawnAcc = 0
let challenge = false
let target: number | null = null

const STEP_MS = 210
const SPAWN_MS = 190

function resetBoard(): void {
  counts = Array(state.rows + 1).fill(0)
  balls = []
  total = 0
  stepAcc = 0
  spawnAcc = 0
}

function spawnBall(): Ball {
  const choices: boolean[] = []
  for (let i = 0; i < state.rows; i++) choices.push(Math.random() < state.p)
  return { r: 0, t: 0, x: 0, choices }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const n = state.rows
  const spacing = Math.min(36, (w - 140) / (n + 1))
  const centerX = w / 2
  const top = 46
  const binTop = h - 66
  const rowGap = (binTop - top - 30) / Math.max(1, n)
  const binY = h - 52

  ctx.fillStyle = 'rgba(160, 190, 230, 0.5)'
  for (let r = 0; r < n; r++) {
    const y = top + r * rowGap
    for (let i = 0; i <= r; i++) {
      const x = centerX + (i - r / 2) * spacing
      ctx.beginPath()
      ctx.arc(x, y, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const maxExpected = Math.max(...counts.map((_, k) => binomial(n, k, state.p))) * Math.max(total, 1)
  const maxCount = Math.max(1, maxExpected, ...counts)
  const barArea = h * 0.3

  for (let k = 0; k <= n; k++) {
    const x = centerX + (k - n / 2) * spacing
    const barH = (counts[k] / maxCount) * barArea
    ctx.fillStyle = 'rgba(76, 201, 240, 0.35)'
    ctx.fillRect(x - spacing * 0.38, binY - barH, spacing * 0.76, barH)
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.6)'
    ctx.lineWidth = 1
    ctx.strokeRect(x - spacing * 0.38 + 0.5, binY - barH + 0.5, spacing * 0.76 - 1, Math.max(0, barH - 1))
  }

  ctx.strokeStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let k = 0; k <= n; k++) {
    const x = centerX + (k - n / 2) * spacing
    const expected = binomial(n, k, state.p) * total
    const y = binY - (expected / maxCount) * barArea
    if (k === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(centerX - (n / 2 + 0.6) * spacing, binY + 0.5)
  ctx.lineTo(centerX + (n / 2 + 0.6) * spacing, binY + 0.5)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.textAlign = 'center'
  for (let k = 0; k <= n; k++) {
    if (n > 9 && k % 2 === 1) continue
    ctx.fillText(String(k), centerX + (k - n / 2) * spacing, binY + 16)
  }
  ctx.textAlign = 'left'

  for (const ball of balls) {
    const x = centerX + ball.x * spacing
    const y = top + (ball.r + ball.t) * rowGap
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#4cc9f0'
    ctx.lineWidth = 2
    ctx.stroke()
  }

  if (challenge && target !== null) {
    const x = centerX + (target - n / 2) * spacing
    ctx.save()
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.8)'
    ctx.beginPath()
    ctx.moveTo(x, top - 10)
    ctx.lineTo(x, binY)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.fillText(L('target', 'लक्ष्य'), x + 5, top - 12)
  }
}

function binomial(n: number, k: number, p: number): number {
  let coef = 1
  for (let i = 0; i < k; i++) coef = (coef * (n - i)) / (i + 1)
  return coef * Math.pow(p, k) * Math.pow(1 - p, n - k)
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(100, now - lastTime)
  lastTime = now
  let landed = false
  if (running) {
    stepAcc += dt
    spawnAcc += dt
    while (stepAcc >= STEP_MS) {
      stepAcc -= STEP_MS
      for (const ball of balls) {
        ball.t += 1
        if (ball.t >= 1) {
          ball.t = 0
          ball.r += 1
          ball.x += ball.choices[ball.r - 1] ? 0.5 : -0.5
        }
      }
      balls = balls.filter((ball) => {
        if (ball.r >= state.rows) {
          const bin = Math.round(ball.x + state.rows / 2)
          if (bin >= 0 && bin < counts.length) {
            counts[bin]++
            total++
            landed = true
          }
          return false
        }
        return true
      })
    }
    while (spawnAcc >= SPAWN_MS) {
      spawnAcc -= SPAWN_MS
      if (balls.length < 40) balls.push(spawnBall())
    }
  }
  if (running) shell.requestDraw()
  if (landed) update()
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.probability-lab'),
  subtitle: t('sub.probability-lab'),
  sliders: [
    { id: 'rows', label: t('prob.rows'), min: 4, max: 12, step: 1, value: state.rows, format: (v) => String(Math.round(v)) },
    { id: 'p', label: t('prob.p'), min: 0.2, max: 0.8, step: 0.05, value: state.p, format: (v) => v.toFixed(2) },
  ],
  buttons: [
    { id: 'play', label: t('wave.pause'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.probability-lab',
  onInput: (id, value) => {
    if (id === 'rows') {
      state.rows = Number(value)
      resetBoard()
    } else if (id === 'p') {
      state.p = Number(value)
      resetBoard()
    }
    update()
  },
  onButton: (id) => {
    if (id === 'play') {
      running = !running
      shell.setButtonLabel('play', running ? t('wave.pause') : t('wave.play'))
    }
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
      Object.assign(state, { rows: 8, p: 0.5 })
      shell.setValue('rows', 8)
      shell.setValue('p', 0.5)
      shell.setButtonLabel('challenge', t('shell.challenge'))
      resetBoard()
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round(state.rows * (0.2 + Math.random() * 0.6))
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} n = ${state.rows} \\qquad p = ${state.p.toFixed(2)} \\\\ \\text{${L('mean bin', 'औसत बिन')}} = np = ${(state.rows * state.p).toFixed(2)} \\qquad \\text{${L('balls', 'गेंदें')}} = ${total} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(state.rows * state.p - target) * 10)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
