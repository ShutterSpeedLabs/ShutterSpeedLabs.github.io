import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { hour: 3, minute: 15 }
const state = { ...START }
let challenge = false
/** Minutes after 12 o'clock. */
let target: number | null = null
const view = { cx: 0, cy: 0, r: 1 }

const digital = (hour: number, minute: number) => `${hour}:${String(minute).padStart(2, '0')}`
const nextHour = (hour: number) => (hour % 12) + 1

function inWords(hour: number, minute: number): string {
  const next = nextHour(hour)
  if (minute === 0) return L(`${hour} o'clock`, `${hour} बजे`)
  if (minute === 15) return L(`quarter past ${hour}`, `सवा ${hour} बजे`)
  if (minute === 30) return L(`half past ${hour}`, hour === 1 ? 'डेढ़ बजे' : hour === 2 ? 'ढाई बजे' : `साढ़े ${hour} बजे`)
  if (minute === 45) return L(`quarter to ${next}`, next === 1 ? 'पौन बजे' : `पौने ${next} बजे`)
  const count = (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`
  return minute < 30
    ? L(`${count(minute)} past ${hour}`, `${hour} बजकर ${minute} मिनट`)
    : L(`${count(60 - minute)} to ${next}`, `${next} बजने में ${60 - minute} मिनट`)
}

const minuteAngle = () => (state.minute / 60) * Math.PI * 2
const hourAngle = () => ((state.hour % 12) / 12 + state.minute / 720) * Math.PI * 2
const tip = (angle: number, length: number) => ({ x: view.cx + Math.sin(angle) * length, y: view.cy - Math.cos(angle) * length })
const minuteTip = () => tip(minuteAngle(), view.r * 0.8)
const hourTip = () => tip(hourAngle(), view.r * 0.52)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const r = Math.min(w * 0.42, (h - 112) / 2)
  Object.assign(view, { cx: w / 2, cy: r + 48, r })
  const { cx, cy } = view

  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.07)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2
    const a = tip(angle, r * 0.95)
    const b = tip(angle, r * (i % 5 ? 0.92 : 0.88))
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.7)'
    ctx.lineWidth = i % 5 ? 1 : 2.5
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
    if (i % 5) continue
    const number = tip(angle, r * 0.75)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.font = `700 ${Math.max(13, r * 0.14)}px system-ui, sans-serif`
    ctx.fillText(String(i / 5 || 12), number.x, number.y)
    // Minutes outside the rim, for learning to count in fives.
    const outside = tip(angle, r + 13)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = `600 ${Math.max(10, r * 0.075)}px system-ui, sans-serif`
    ctx.fillText(String(i), outside.x, outside.y)
  }
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  const hand = (end: { x: number; y: number }, width: number, color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(end.x, end.y)
    ctx.stroke()
    ctx.lineCap = 'butt'
    handle(ctx, end.x, end.y, color)
  }
  hand(hourTip(), 8, '#4cc9f0')
  hand(minuteTip(), 5, '#f7b267')
  ctx.beginPath()
  ctx.arc(cx, cy, 7, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.fill()

  ctx.textAlign = 'center'
  ctx.font = '700 22px system-ui, sans-serif'
  ctx.fillText(inWords(state.hour, state.minute), cx, h - 14)
  ctx.textAlign = 'left'

  if (challenge && target !== null) targetBadge(ctx, `${L('Show', 'दिखाएँ')} ${digital(Math.floor(target / 60) || 12, target % 60)}`, w)
}

const shell = new SimShell({
  title: t('title.clock-time'),
  subtitle: t('sub.clock-time'),
  sliders: [
    { id: 'hour', label: L('Hour', 'घंटा'), min: 1, max: 12, step: 1, value: START.hour },
    { id: 'minute', label: L('Minutes', 'मिनट'), min: 0, max: 59, step: 1, value: START.minute },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.clock-time',
  dragHint: L('Drag the hands', 'सुइयों को खींचें'),
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (x, y) => {
    const [m, h] = [minuteTip(), hourTip()]
    return near(x, y, m.x, m.y, 26) ? 'minute' : near(x, y, h.x, h.y, 26) ? 'hour' : null
  },
  drag: (hand, x, y) => {
    const turn = (Math.atan2(x - view.cx, view.cy - y) / (Math.PI * 2) + 1) % 1
    if (hand === 'hour') {
      shell.input('hour', Math.round((turn - state.minute / 720) * 12 + 12) % 12 || 12)
      return
    }
    const minute = Math.round(turn * 60) % 60
    // Passing 12 moves the hour on, or back, as on a real clock.
    if (state.minute > 40 && minute < 20) shell.input('hour', nextHour(state.hour))
    else if (state.minute < 20 && minute > 40) shell.input('hour', state.hour === 1 ? 12 : state.hour - 1)
    shell.input('minute', minute)
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      shell.setValue('hour', START.hour)
      shell.setValue('minute', START.minute)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = Math.floor(Math.random() * 144) * 5
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { hour, minute } = state
  shell.setEquation(`\\begin{gathered} ${hour}{:}${String(minute).padStart(2, '0')} \\\\ \\text{${inWords(hour, minute)}} \\end{gathered}`)
  const apart = target === null ? 0 : Math.abs((hour % 12) * 60 + minute - target)
  const off = Math.min(apart, 720 - apart)
  shell.showScore(challenge && target !== null, off === 0 ? 100 : Math.max(0, Math.round(85 - off / 4)))
  shell.requestDraw()
}

update()
