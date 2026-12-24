import '../../styles/global.css'
import { L, t } from '../../lib/i18n'
import { LOAD_AT, SECONDS, simulate } from '../../lib/pid'
import { SimShell } from '../../lib/shell'
import { targetBadge } from '../../lib/challenge'

const START = { kp: 4, ki: 0, kd: 0, load: 0 }
const state = { ...START }
/** What the challenge asks for. */
const GOAL = { overshoot: 5, settling: 2.5 }
let run = simulate(gains())
let challenge = false
let playing = true
let time = 0
let turn = 0
let lastTime = 0

function gains() {
  return { ...state, load: state.load / 100 }
}
const speedAt = (seconds: number) => run.speed[Math.min(run.speed.length - 1, Math.round((seconds / SECONDS) * (run.speed.length - 1)))]

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const left = 40
  const right = narrow ? w - 14 : w - 170
  const top = 56
  const bottom = narrow ? h * 0.72 : h - 44
  const highest = Math.max(1.5, Math.min(2.2, Math.max(...run.speed) * 1.08))
  const toX = (seconds: number) => left + (seconds / SECONDS) * (right - left)
  const toY = (value: number) => bottom - (Math.max(-0.1, Math.min(highest, value)) / highest) * (bottom - top)

  // The band of ±2% around the target.
  ctx.fillStyle = 'rgba(74, 222, 128, 0.16)'
  ctx.fillRect(left, toY(1.02), right - left, toY(0.98) - toY(1.02))
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.18)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let s = 0; s <= SECONDS; s++) {
    ctx.moveTo(toX(s), top)
    ctx.lineTo(toX(s), bottom)
  }
  ctx.stroke()
  ctx.strokeStyle = '#4ade80'
  ctx.setLineDash([7, 5])
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(left, toY(1))
  ctx.lineTo(right, toY(1))
  ctx.stroke()
  if (state.load) {
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)'
    ctx.beginPath()
    ctx.moveTo(toX(LOAD_AT), top)
    ctx.lineTo(toX(LOAD_AT), bottom)
    ctx.stroke()
  }
  ctx.setLineDash([])

  const curve = (until: number) => {
    ctx.beginPath()
    const last = Math.floor((until / SECONDS) * (run.speed.length - 1))
    for (let i = 0; i <= last; i++) ctx.lineTo(toX((i / (run.speed.length - 1)) * SECONDS), toY(run.speed[i]))
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.35)'
  ctx.lineWidth = 2
  curve(SECONDS)
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 3.5
  curve(time)

  ctx.font = '12px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.textAlign = 'right'
  for (const percent of [0, 50, 100, 150, 200]) if (percent / 100 <= highest) ctx.fillText(String(percent), left - 6, toY(percent / 100) + 4)
  ctx.textAlign = 'center'
  for (let s = 0; s <= SECONDS; s += 2) ctx.fillText(String(s), toX(s), bottom + 16)
  ctx.textAlign = 'left'
  ctx.fillText(L('speed (rpm)', 'चाल (rpm)'), 8, top - 14)
  ctx.textAlign = 'right'
  ctx.fillText(L('time (s) →', 'समय (s) →'), right, bottom + 32)
  ctx.textAlign = 'left'
  ctx.fillStyle = '#4ade80'
  ctx.fillText(L('target 100', 'लक्ष्य 100'), right - 68, toY(1.02) - 6)
  if (state.load) {
    ctx.fillStyle = '#f87171'
    ctx.fillText(L('load added', 'भार जुड़ा'), toX(LOAD_AT) + 5, bottom - 8)
  }

  // The motor wheel turns at the speed of this moment.
  const now = speedAt(time)
  const r = narrow ? h * 0.085 : 54
  const [cx, cy] = narrow ? [w * 0.24, h - r - 8] : [w - 82, (top + bottom) / 2 - 10]
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.lineWidth = narrow ? 4 : 7
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 3
  ctx.beginPath()
  for (let i = 0; i < 3; i++) {
    const angle = turn + (i * Math.PI * 2) / 3
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r)
  }
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.font = `700 ${narrow ? 15 : 20}px system-ui, sans-serif`
  if (narrow) ctx.fillText(`${Math.round(now * 100)} rpm`, w * 0.6, cy + 5)
  else ctx.fillText(`${Math.round(now * 100)} rpm`, cx, cy + r + 34)
  ctx.textAlign = 'left'

  if (challenge) targetBadge(ctx, L(`Overshoot ≤ ${GOAL.overshoot}%, settle ≤ ${GOAL.settling} s`, `ओवरशूट ≤ ${GOAL.overshoot}%, स्थिर ≤ ${GOAL.settling} s`), w)
}

function tick(now: number): void {
  const dt = Math.min(0.05, (now - (lastTime || now)) / 1000)
  lastTime = now
  if (playing) {
    // One second of rest at the end before it starts again.
    time = time > SECONDS + 1 ? 0 : time + dt * 1.6
    turn += speedAt(time) * dt * 8
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.pid-control'),
  subtitle: t('sub.pid-control'),
  sliders: [
    { id: 'kp', label: L('P: react to the error', 'P: त्रुटि पर प्रतिक्रिया'), min: 0, max: 20, step: 0.5, value: START.kp, format: (v) => v.toFixed(1) },
    { id: 'ki', label: L('I: add up past error', 'I: पिछली त्रुटि जोड़ना'), min: 0, max: 20, step: 0.5, value: START.ki, format: (v) => v.toFixed(1) },
    { id: 'kd', label: L('D: brake when changing fast', 'D: तेज़ बदलाव पर रोक'), min: 0, max: 10, step: 0.5, value: START.kd, format: (v) => v.toFixed(1) },
    { id: 'load', label: L('Extra load at 5 s', '5 s पर अतिरिक्त भार'), min: 0, max: 100, step: 10, value: START.load, format: (v) => `${Math.round(v)} %` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.pid-control',
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    run = simulate(gains())
    time = 0
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'challenge') challenge = !challenge
    else {
      challenge = false
      playing = true
      time = 0
      Object.assign(state, START)
      for (const key of ['kp', 'ki', 'kd', 'load'] as const) shell.setValue(key, START[key])
      run = simulate(gains())
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { overshoot, settling, error, stable } = run
  const settles = settling === null ? L('not settled in 5 s', '5 s में स्थिर नहीं') : L(`settles in ${settling.toFixed(2)} s`, `${settling.toFixed(2)} s में स्थिर`)
  shell.setEquation(
    stable
      ? `\\begin{gathered} \\text{${L('overshoot', 'ओवरशूट')}} = ${overshoot.toFixed(1)}\\% \\\\ \\text{${settles}} \\\\ \\text{${L('error left', 'बची त्रुटि')}} = ${error.toFixed(1)}\\% \\end{gathered}`
      : `\\begin{gathered} \\text{${L('Unstable!', 'अस्थिर!')}} \\\\ K_i > (2.5 + K_d)(1 + K_p) \\end{gathered}`,
  )
  let points = 0
  if (stable) {
    const slow = settling === null ? 1 : Math.max(0, settling - GOAL.settling) / 2.5
    points = overshoot <= GOAL.overshoot && slow === 0 ? 100 : Math.max(0, Math.round(88 - Math.max(0, overshoot - GOAL.overshoot) * 1.2 - slow * 45))
  }
  shell.showScore(challenge, points)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
