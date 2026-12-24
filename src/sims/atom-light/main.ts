import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, write } from '../../lib/draw'
import { colour, level, wavelength } from '../../lib/hydrogen'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'

const START = { from: 3, to: 2 }
const TOP = 6
const state = { ...START }
let challenge = false
let target: number | null = null
let clock = 0
let lastTime = 0

const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const jump = () => state.from !== state.to
const nm = () => wavelength(state.from, state.to)
const shade = (value: number) => {
  const rgb = colour(value)
  return rgb ? raw(`rgb(${rgb.join(', ')})`) : value < 380 ? '#a78bfa' : '#f87171'
}
const kind = (value: number) => (value < 380 ? L('ultraviolet: invisible', 'पराबैंगनी: अदृश्य') : value > 750 ? L('infrared: invisible', 'अवरक्त: अदृश्य') : L('visible light', 'दृश्य प्रकाश'))

/** A little wave that travels: the light that is sent out or taken in. */
function wave(ctx: CanvasRenderingContext2D, x: number, y: number, long: number, color: string): void {
  ctx.strokeStyle = color
  ctx.lineWidth = 3.5
  ctx.beginPath()
  for (let i = 0; i <= 60; i++) ctx.lineTo(x + (i / 60) * long, y + Math.sin((i / 60) * Math.PI * 7) * 8 * Math.sin((i / 60) * Math.PI))
  ctx.stroke()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 50 : 12
  const { from, to } = state
  const down = from > to
  // Atom: circles for the levels, drawn closer together than they really are.
  const strip = narrow ? 58 : 78
  const r = Math.min(w * (narrow ? 0.24 : 0.23), (h - top - strip - 20) / 2)
  const [cx, cy] = [narrow ? r + 10 : r + 34, top + r + 6]
  const radius = (n: number) => r * (0.16 + (0.84 * (n - 1)) / (TOP - 1))
  for (let n = 1; n <= TOP; n++) {
    ctx.strokeStyle = n === from || n === to ? PALE : 'rgba(160, 190, 230, 0.35)'
    ctx.lineWidth = n === from || n === to ? 2.2 : 1.2
    ctx.beginPath()
    ctx.arc(cx, cy, radius(n), 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = '#f87171'
  ctx.beginPath()
  ctx.arc(cx, cy, Math.max(4, r * 0.05), 0, Math.PI * 2)
  ctx.fill()
  // One round of the film: wait on the first level, jump, wait on the second.
  const film = clock % 3.2
  const part = Math.max(0, Math.min(1, (film - 1.1) / 0.35))
  const now = radius(from) + (radius(to) - radius(from)) * part
  const turn = clock * 1.4
  ctx.fillStyle = '#4cc9f0'
  ctx.beginPath()
  ctx.arc(cx + Math.cos(turn) * now, cy - Math.sin(turn) * now, narrow ? 6 : 8, 0, Math.PI * 2)
  ctx.fill()
  if (jump()) {
    const color = shade(nm())
    const long = r * 0.55
    if (down && film > 1.3) wave(ctx, cx + radius(to) + (film - 1.3) * r * 0.75, cy, long, color)
    if (!down && film < 1.1) wave(ctx, cx + radius(from) + (1.1 - film) * r * 0.85, cy, long, color)
  }

  // Energy ladder.
  const left = narrow ? w * 0.56 : w * 0.58
  const [high, low] = [top + 16, h - strip - 24]
  // Real distances: the upper levels crowd together. Their labels are kept apart.
  const Y = (n: number) => high + ((level(TOP) - level(n)) / (level(TOP) - level(1))) * (low - high)
  let before = -99
  for (let n = TOP; n >= 1; n--) {
    const y = Y(n)
    ctx.strokeStyle = n === from || n === to ? PALE : MUTED
    ctx.lineWidth = n === from || n === to ? 3.4 : 1.6
    ctx.beginPath()
    ctx.moveTo(left, y)
    ctx.lineTo(w - (narrow ? 72 : 118), y)
    ctx.stroke()
    const at = Math.max(y + 4, before + (narrow ? 12 : 15))
    before = at
    write(ctx, `${narrow ? '' : 'n = '}${n}   ${level(n).toFixed(2).replace('-', '−')} eV`, w - (narrow ? 68 : 112), at, n === from || n === to ? PALE : MUTED, { size: narrow ? 9.5 : 12, weight: n === from || n === to ? 700 : 500, width: w })
  }
  const x = left + (w - (narrow ? 72 : 118) - left) / 2
  if (jump()) arrow(ctx, x, Y(from), x, Y(to), shade(nm()), 5)
  if (!narrow) write(ctx, L('energy', 'ऊर्जा'), left - 12, high + 4, MUTED, { size: 13, align: 'right' })

  // Spectrum: every line that ends on the same level, and the chosen one.
  const bar = { x: 16, y: h - strip, w: w - 32, h: narrow ? 24 : 34 }
  // Logarithmic, so that ultraviolet and infrared fit too.
  const X = (value: number) => bar.x + (Math.log(value / 85) / Math.log(8000 / 85)) * bar.w
  ctx.fillStyle = raw('#05070c')
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h)
  for (let value = 380; value <= 750; value += 3) {
    const [red, green, blue] = colour(value)!
    ctx.fillStyle = raw(`rgba(${red}, ${green}, ${blue}, 0.28)`)
    ctx.fillRect(X(value), bar.y, X(value + 3) - X(value) + 0.6, bar.h)
  }
  const base = Math.min(from, to)
  for (let n = base + 1; n <= TOP; n++) {
    ctx.fillStyle = shade(wavelength(n, base))
    ctx.globalAlpha = 0.65
    ctx.fillRect(X(wavelength(n, base)) - 1, bar.y, 2, bar.h)
    ctx.globalAlpha = 1
  }
  if (jump()) {
    ctx.fillStyle = shade(nm())
    ctx.fillRect(X(nm()) - 2.5, bar.y - 6, 5, bar.h + 12)
    write(ctx, `${nm().toFixed(0)} nm`, X(nm()), bar.y - 12, PALE, { size: narrow ? 13 : 15, align: 'center', weight: 700, width: w })
  }
  const foot = h - (narrow ? 14 : 18)
  write(ctx, L('ultraviolet', 'पराबैंगनी'), bar.x, foot, MUTED, { size: 11 })
  write(ctx, L('visible', 'दृश्य'), (X(380) + X(750)) / 2, foot, PALE, { size: 11, align: 'center' })
  write(ctx, L('infrared', 'अवरक्त'), bar.x + bar.w, foot, MUTED, { size: 11, align: 'right' })
  if (challenge && target !== null) targetBadge(ctx, `${L('Send out light of', 'यह प्रकाश निकालें:')} ${target} nm`, w)
}

function tick(stamp: number): void {
  clock += Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  shell.requestDraw()
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.atom-light'),
  subtitle: t('sub.atom-light'),
  sliders: [
    { id: 'from', label: L('The electron starts on level', 'इलेक्ट्रॉन इस स्तर से चलता है'), min: 1, max: TOP, step: 1, value: START.from },
    { id: 'to', label: L('and jumps to level', 'और इस स्तर पर कूदता है'), min: 1, max: TOP, step: 1, value: START.to },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.atom-light',
  onInput: (id, value) => {
    state[id as 'from' | 'to'] = Number(value)
    clock = 0
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['from', 'to'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const before = target
        do {
          const to = 1 + Math.floor(Math.random() * 3)
          target = Math.round(wavelength(to + 1 + Math.floor(Math.random() * (TOP - to)), to))
        } while (target === before || target === Math.round(nm()))
      }
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { from, to } = state
  if (jump()) {
    const energy = Math.abs(level(from) - level(to))
    shell.setEquation(
      `\\begin{gathered} E = 13.6 \\left| \\dfrac{1}{${from}^2} - \\dfrac{1}{${to}^2} \\right| = ${energy.toFixed(2)}\\ \\text{eV} \\\\ \\lambda = \\dfrac{hc}{E} = ${nm().toFixed(0)}\\ \\text{nm} \\\\ \\text{${from > to ? L('sent out', 'उत्सर्जित') : L('taken in', 'अवशोषित')}: ${kind(nm())}} \\end{gathered}`,
    )
  } else shell.setEquation(`\\text{${L('no jump, no light', 'कूद नहीं, तो प्रकाश नहीं')}}`)
  let points = 0
  if (target !== null && jump()) {
    const off = Math.abs(Math.log(nm() / target))
    points = Math.round(nm()) === target ? (from > to ? 100 : 60) : Math.max(0, Math.round(75 - off * 40))
  }
  shell.showScore(challenge && target !== null, points)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
