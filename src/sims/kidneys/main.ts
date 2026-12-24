import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { scatter, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { balance, FILTERED, STRONGEST } from '../../lib/kidney'
import { SimShell } from '../../lib/shell'

const START = { drink: 1.5, sweat: 0.5, salt: 5 }
const state = { ...START }
let challenge = false
/** Litres of sweat on a hot day. */
let target: number | null = null
let playing = true
let clock = 0
let lastTime = 0

const now = () => balance(state.drink, state.sweat, state.salt)
const MUTED = 'rgba(160, 190, 230, 0.9)'
const BLUE = '#4cc9f0'
const RED = '#f87171'
const GREEN = '#4ade80'
const ORANGE = '#f7b267'
type Point = [number, number]

/** Follows a line through points; part runs from 0 to 1. */
function along(points: Point[], part: number): Point {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
  let far = part * lengths.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lengths.length; i++) {
    if (far <= lengths[i]) return [points[i][0] + ((points[i + 1][0] - points[i][0]) * far) / lengths[i], points[i][1] + ((points[i + 1][1] - points[i][1]) * far) / lengths[i]]
    far -= lengths[i]
  }
  return points[points.length - 1]
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 48 : 8
  const s = narrow ? Math.min(w * 0.56, h - top - 12) : Math.min(w * 0.52, h - top - 16)
  const P = (x: number, y: number): Point => [8 + x * s, top + y * s]
  const { urine, strength, change, signal } = now()

  // One of about a million tiny filters: a knot of blood vessels in a cup, a long loop, and the way out.
  const vessel: Point[] = [P(0, 0.12), P(0.16, 0.12), P(0.2, 0.17)]
  const away: Point[] = [P(0.24, 0.1), P(0.4, 0.05), P(0.62, 0.05), P(0.7, 0.16), P(0.7, 0.5), P(0.56, 0.68), P(0.6, 0.9), P(0.78, 0.94), P(1, 0.94)]
  const tubule: Point[] = [P(0.29, 0.2), P(0.4, 0.17), P(0.5, 0.24), P(0.44, 0.33), P(0.36, 0.38), P(0.36, 0.82), P(0.4, 0.88), P(0.44, 0.82), P(0.44, 0.45), P(0.56, 0.36), P(0.64, 0.3), P(0.86, 0.3), P(0.86, 0.98)]
  const line = (points: Point[], color: string, width: number) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.stroke()
    ctx.lineCap = 'butt'
  }
  line(vessel, 'rgba(248, 113, 113, 0.55)', s * 0.04)
  line(away, 'rgba(248, 113, 113, 0.3)', s * 0.035)
  line(tubule, 'rgba(247, 178, 103, 0.32)', s * 0.045)
  // Strong urine is dark, weak urine is pale.
  line([P(0.86, 0.3), P(0.86, 0.98)], `rgba(227, 195, 65, ${0.25 + signal * 0.7})`, s * 0.05)
  ctx.strokeStyle = ORANGE
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(...P(0.215, 0.19), s * 0.088, 0.35, Math.PI * 2 - 0.35)
  ctx.stroke()
  ctx.strokeStyle = RED
  ctx.lineWidth = s * 0.014
  ctx.beginPath()
  for (let i = 0; i <= 60; i++) {
    const a = i * 0.62
    const r = s * (0.02 + 0.042 * Math.abs(Math.sin(i * 0.37)))
    const [x, y] = P(0.21, 0.19)
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  ctx.stroke()

  // Water leaves the tube all along its way; waste stays; blood cells never get in.
  const dot = (at: Point, color: string, r: number) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(at[0], at[1], r, 0, Math.PI * 2)
    ctx.fill()
  }
  const small = narrow ? 2.4 : 3.6
  for (let i = 0; i < 8; i++) dot(along([...vessel, ...away], (clock * 0.06 + i / 8) % 1), RED, small * 1.5)
  const drops = 46
  // How much of the water is still in the tube at the end: tiny in life, so it is drawn larger here.
  const rest = Math.min(0.75, 0.06 + (urine / 6) * 0.6)
  for (let i = 0; i < drops; i++) {
    const part = (clock * 0.07 + i / drops) % 1
    const leaves = 0.1 + 0.85 * scatter(i)
    const at = along(tubule, part)
    if (scatter(i, 2) > rest && part > leaves) {
      const out = (part - leaves) * 6
      if (out < 1) dot([at[0] + out * s * 0.09, at[1] - out * s * 0.03], `rgba(76, 201, 240, ${1 - out})`, small)
    } else dot(at, BLUE, small)
  }
  for (let i = 0; i < 9; i++) dot(along(tubule, (clock * 0.07 + (i + 0.5) / 9) % 1), '#e3c341', small * 1.15)
  const size = narrow ? 10 : 13
  write(ctx, L('blood in', 'रक्त भीतर'), ...P(0.01, 0.085), RED, { size })
  write(ctx, L('clean blood', 'साफ़ रक्त'), ...P(0.76, 0.995), RED, { size, align: 'right' })
  write(ctx, L('filter', 'छन्नी'), ...P(0.21, 0.32), ORANGE, { size, align: 'center' })
  write(ctx, L('urine', 'मूत्र'), ...P(0.9, 0.85), '#e3c341', { size })

  // The balance of a day.
  const x = narrow ? s + 14 : s + 48
  const room = w - x - 12
  const big = narrow ? 15 : 24
  let y = top + (narrow ? 22 : 40)
  const row = (words: string, value: string, color: string, part: number) => {
    write(ctx, words, x, y, MUTED, { size: narrow ? 10.5 : 14 })
    write(ctx, value, x, y + big * 1.15, color, { size: big, weight: 700, width: w })
    const bar = y + big * 1.5
    ctx.fillStyle = 'rgba(160, 190, 230, 0.2)'
    ctx.fillRect(x, bar, room, 6)
    ctx.fillStyle = color
    ctx.fillRect(x, bar, room * Math.max(0, Math.min(1, part)), 6)
    y += narrow ? (h - top - 30) / 4 : (h - top - 40) / 4
  }
  row(L('urine each day', 'हर दिन मूत्र'), `${urine.toFixed(2)} L`, '#e3c341', urine / 6)
  row(L('strength of the urine', 'मूत्र की सांद्रता'), `${strength.toFixed(0)} mosm/L`, ORANGE, strength / STRONGEST)
  row(L('signal “save water” (ADH)', 'संकेत “पानी बचाओ” (ADH)'), `${(signal * 100).toFixed(0)}%`, '#a78bfa', signal)
  row(L('water in the body', 'शरीर में पानी'), change < -0.005 ? `${change.toFixed(2).replace('-', '−')} L` : change > 0.005 ? `+${change.toFixed(2)} L` : L('in balance', 'संतुलित'), Math.abs(change) < 0.005 ? GREEN : RED, Math.abs(change) < 0.005 ? 1 : Math.abs(change) / 3)
  if (challenge && target !== null) targetBadge(ctx, L(`You sweat ${target.toFixed(1)} L: drink just enough`, `${target.toFixed(1)} L पसीना: बस उतना पिएँ जितना ज़रूरी`), w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    clock += dt
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const KEYS = ['drink', 'sweat', 'salt'] as const
const shell = new SimShell({
  title: t('title.kidneys'),
  subtitle: t('sub.kidneys'),
  sliders: [
    { id: 'drink', label: L('Water you drink', 'पिया गया पानी'), min: 0, max: 8, step: 0.1, value: START.drink, format: (v) => `${v.toFixed(1)} L` },
    { id: 'sweat', label: L('Water lost as sweat', 'पसीने में गया पानी'), min: 0.2, max: 5, step: 0.1, value: START.sweat, format: (v) => `${v.toFixed(1)} L` },
    { id: 'salt', label: L('Salt in your food', 'भोजन में नमक'), min: 0, max: 20, step: 1, value: START.salt, format: (v) => `${v} g` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.kidneys',
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge) {
        const before = target
        while (target === before || target === null) target = 1.5 + Math.floor(Math.random() * 31) / 10
        state.sweat = target
        shell.setValue('sweat', target)
      }
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { urine, change } = now()
  shell.setEquation(
    `\\begin{gathered} \\text{${L('filtered', 'छना')}}: ${FILTERED}\\ \\text{L} \\\\ \\text{${L('taken back', 'वापस लिया')}}: ${(FILTERED - urine).toFixed(1)}\\ \\text{L}\\ (${(((FILTERED - urine) / FILTERED) * 100).toFixed(1)}\\%) \\\\ \\text{${L('urine', 'मूत्र')}} = ${urine.toFixed(2)}\\ \\text{L} \\end{gathered}`,
  )
  // Just enough: with a tenth of a litre less the body would dry out.
  const enough = change > -0.005 && balance(state.drink - 0.1, state.sweat, state.salt).change < -0.005
  const same = target !== null && Math.abs(state.sweat - target) < 0.05
  const { change: missing, strength } = now()
  const off = missing < 0 ? -missing : ((STRONGEST - strength) / STRONGEST) * 1.5
  shell.showScore(challenge && target !== null, !same ? 0 : enough ? 100 : Math.max(0, Math.round(88 - off * 35)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
