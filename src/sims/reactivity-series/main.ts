import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, scatter, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { balance, displaces, METALS, type Metal, type MetalId } from '../../lib/metals'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'

const START = { mode: 'salt', metal: 'zn' as MetalId, other: 'cu' as MetalId, time: 8 }
const LONGEST = 30
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = false
let clock = 0
let lastTime = 0

const IDS = Object.keys(METALS) as MetalId[]
const metal = (): Metal => METALS[state.metal]
const other = (): Metal => METALS[state.other]
const label = (m: Metal) => L(m.en, m.hi)
const works = () => displaces(metal(), other())
const volts = () => Math.abs(metal().volts - other().volts)
/** Faster when the two metals are far apart in the series. */
const progress = () => (works() ? 1 - Math.exp((-state.time * (0.35 + volts())) / 9) : 0)
const PALE = 'rgba(232, 238, 247, 0.95)'
const GREEN = '#4ade80'
/** Thin outline, so that bright metals show on a bright stage too. */
const EDGE = 'rgba(160, 190, 230, 0.6)'

function beaker(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number, fill: string[]): void {
  for (const color of fill) {
    ctx.fillStyle = color
    ctx.fillRect(x, y + tall * 0.2, wide, tall * 0.8)
  }
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y + tall)
  ctx.lineTo(x + wide, y + tall)
  ctx.lineTo(x + wide, y)
  ctx.stroke()
}

/** Every metal of the series; the two chosen ones stand out. */
function series(ctx: CanvasRenderingContext2D, x: number, y: number, tall: number, size: number): void {
  write(ctx, L('more reactive', 'अधिक अभिक्रियाशील'), x, y - 8, 'rgba(160, 190, 230, 0.9)', { size: 11 })
  IDS.forEach((id, i) => {
    const m = METALS[id]
    const row = y + (tall * (i + 0.7)) / IDS.length
    const chosen = id === state.metal || id === state.other
    ctx.fillStyle = raw(m.color)
    ctx.strokeStyle = EDGE
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x + 8, row - 4, chosen ? 9 : 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    write(ctx, `${m.symbol}  ${m.volts > 0 ? '+' : '−'}${Math.abs(m.volts).toFixed(2)} V`, x + 24, row, chosen ? GREEN : 'rgba(160, 190, 230, 0.75)', { size, weight: chosen ? 700 : 500 })
  })
  write(ctx, L('less reactive', 'कम अभिक्रियाशील'), x, y + tall + 14, 'rgba(160, 190, 230, 0.9)', { size: 11 })
}

/** Fades a colour such as rgba(1, 2, 3, 0.5). */
const faded = (color: string, part: number) => color.replace(/[\d.]+\)$/, (alpha) => `${(parseFloat(alpha) * part).toFixed(3)})`)

function drawSalt(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number): void {
  const done = progress()
  beaker(ctx, x, y, wide, tall, [faded(other().solution, 1 - done), faded(metal().solution, done)])
  // The strip loses atoms and gets a coat of the other metal.
  const strip = wide * 0.2
  const [sx, sy, long] = [x + wide / 2 - strip / 2, y - tall * 0.16, tall * 1.0]
  ctx.fillStyle = raw(metal().color)
  ctx.fillRect(sx, sy, strip, long)
  ctx.strokeStyle = EDGE
  ctx.lineWidth = 1
  ctx.strokeRect(sx, sy, strip, long)
  if (done > 0) {
    ctx.fillStyle = raw(other().color)
    const from = y + tall * 0.2
    for (let i = 0; i < Math.round(90 * done); i++) {
      const side = i % 2 ? 1 : -1
      const py = from + scatter(i) * (sy + long - from)
      ctx.beginPath()
      ctx.arc(sx + strip / 2 + side * (strip / 2 + scatter(i, 2) * 7 * done), py, 2.5 + 2.5 * scatter(i, 3), 0, Math.PI * 2)
      ctx.fill()
    }
    for (let i = 0; i < Math.round(26 * done); i++) {
      ctx.beginPath()
      ctx.arc(x + 14 + scatter(i, 4) * (wide - 28), y + tall - 5 - scatter(i, 5) * 8, 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  write(ctx, label(metal()), x + wide / 2, sy - 9, PALE, { size: 13, align: 'center' })
  write(ctx, L(`${other().en} salt solution`, `${other().hi} लवण का विलयन`), x + wide / 2, y + tall + 20, PALE, { size: 13, align: 'center' })
}

function drawCell(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number): void {
  const each = wide * 0.38
  const [a, b] = [x, x + wide - each]
  const sides = [metal(), other()]
  // Salt bridge first, so that its ends hang into both beakers.
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.5)'
  ctx.lineWidth = 11
  ctx.beginPath()
  ctx.moveTo(a + each * 0.82, y + tall * 0.6)
  ctx.lineTo(a + each * 0.82, y - 10)
  ctx.lineTo(b + each * 0.18, y - 10)
  ctx.lineTo(b + each * 0.18, y + tall * 0.6)
  ctx.stroke()
  ;[a, b].forEach((bx, i) => {
    beaker(ctx, bx, y, each, tall, [sides[i].solution])
    ctx.fillStyle = raw(sides[i].color)
    ctx.fillRect(bx + each * 0.36, y - tall * 0.3, each * 0.2, tall * 1.08)
    ctx.strokeStyle = EDGE
    ctx.lineWidth = 1
    ctx.strokeRect(bx + each * 0.36, y - tall * 0.3, each * 0.2, tall * 1.08)
    write(ctx, label(sides[i]), bx + each / 2, y + tall + 20, PALE, { size: 13, align: 'center' })
  })
  // The wire, the meter, and the electrons on their way from the more reactive metal.
  const [left, right, up] = [a + each * 0.46, b + each * 0.46, y - tall * 0.3 - 34]
  ctx.strokeStyle = PALE
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(left, y - tall * 0.3)
  ctx.lineTo(left, up)
  ctx.lineTo(right, up)
  ctx.lineTo(right, y - tall * 0.3)
  ctx.stroke()
  const way = Math.sign(other().volts - metal().volts)
  if (way) {
    ctx.fillStyle = '#e3c341'
    for (let i = 0; i < 9; i++) {
      const part = (clock * 0.15 + i / 9) % 1
      ctx.beginPath()
      ctx.arc(left + (way > 0 ? part : 1 - part) * (right - left), up, 4, 0, Math.PI * 2)
      ctx.fill()
    }
    const middle = (left + right) / 2
    arrow(ctx, middle - way * 62, up - 32, middle + way * 62, up - 32, '#e3c341', 2.5)
    write(ctx, L('electrons', 'इलेक्ट्रॉन'), middle, up - 42, '#e3c341', { size: 12, align: 'center' })
    write(ctx, '−', way > 0 ? left - 16 : right + 16, y - tall * 0.3 + 4, '#4cc9f0', { size: 24, align: 'center' })
    write(ctx, '+', way > 0 ? right + 16 : left - 16, y - tall * 0.3 + 4, '#f87171', { size: 24, align: 'center' })
  }
  ctx.fillStyle = '#0d1a2e'
  ctx.strokeStyle = GREEN
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect((left + right) / 2 - 40, up - 18, 80, 36, 8)
  ctx.fill()
  ctx.stroke()
  write(ctx, `${volts().toFixed(2)} V`, (left + right) / 2, up + 6, GREEN, { size: 17, align: 'center', weight: 700 })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 48 : 14
  const list = narrow ? 104 : 150
  series(ctx, w - list - 4, top + 22, h - top - 56, narrow ? 12 : 15)
  const room = w - list - (narrow ? 22 : 60)
  const x = narrow ? 8 : 30
  if (state.mode === 'salt') {
    const wide = Math.min(room * 0.86, 260)
    const tall = h * 0.5
    drawSalt(ctx, x + (room - wide) / 2, top + h * 0.2, wide, tall)
    const words = state.metal === state.other ? L('Same metal: nothing happens', 'वही धातु: कुछ नहीं होता') : works() ? L(`${other().en} is pushed out`, `${other().hi} बाहर निकलता है`) : L('No reaction', 'कोई अभिक्रिया नहीं')
    write(ctx, words, x + room / 2, h - 12, works() ? GREEN : '#f87171', { size: narrow ? 13 : 17, align: 'center', weight: 700 })
  } else drawCell(ctx, x, top + (h - top) * 0.42, room, (h - top) * 0.36)
  if (challenge && target !== null) targetBadge(ctx, `${L('Build a cell of', 'सेल बनाएँ')} ${target.toFixed(2)} V`, w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  clock += dt
  if (playing) {
    state.time = Math.min(LONGEST, state.time + dt * 5)
    if (state.time === LONGEST) setPlaying(false)
    shell.setValue('time', Math.round(state.time))
    update()
  }
  if (state.mode === 'cell') shell.requestDraw()
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const options = IDS.map((id) => ({ value: id, label: `${METALS[id].symbol} – ${L(METALS[id].en, METALS[id].hi)}` }))
const shell = new SimShell({
  title: t('title.reactivity-series'),
  subtitle: t('sub.reactivity-series'),
  selects: [
    {
      id: 'mode',
      label: L('Experiment', 'प्रयोग'),
      options: [
        { value: 'salt', label: L('Metal in a salt solution', 'लवण के विलयन में धातु') },
        { value: 'cell', label: L('Two metals make a cell', 'दो धातुओं से सेल') },
      ],
      value: START.mode,
    },
    { id: 'metal', label: L('Metal', 'धातु'), options, value: START.metal },
    { id: 'other', label: L('Salt of, or second metal', 'किसका लवण, या दूसरी धातु'), options, value: START.other },
  ],
  sliders: [{ id: 'time', label: L('Time in the solution', 'विलयन में समय'), min: 0, max: LONGEST, step: 1, value: START.time, format: (v) => `${Math.round(v)} ${L('min', 'मिनट')}` }],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.reactivity-series',
  onInput: (id, value) => {
    if (id === 'time') {
      setPlaying(false)
      state.time = Number(value)
    } else Object.assign(state, { [id]: String(value) })
    update()
  },
  onButton: (id) => {
    if (id === 'run') {
      if (!playing && state.time >= LONGEST) state.time = 0
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      setPlaying(false)
      Object.assign(state, START)
      for (const key of ['mode', 'metal', 'other', 'time'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const before = target
        do {
          const [a, b] = [0, 0].map(() => METALS[IDS[Math.floor(Math.random() * IDS.length)]])
          target = Math.round(Math.abs(a.volts - b.volts) * 100) / 100
        } while (!target || target === before || target === Math.round(volts() * 100) / 100)
      }
      if (challenge) {
        state.mode = 'cell'
        shell.setValue('mode', 'cell')
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const [m, o] = [metal(), other()]
  const ion = ({ symbol, charge }: Metal) => `\\text{${symbol}}^{${charge > 1 ? charge : ''}+}`
  const many = (n: number) => (n > 1 ? `${n}\\,` : '')
  let lines: string[]
  if (state.mode === 'cell') {
    lines = state.metal === state.other
      ? ['E = 0.00\\ \\text{V}', `\\text{${L('two equal metals make no cell', 'दो समान धातुओं से सेल नहीं बनता')}}`]
      : [`E = ${Math.max(m.volts, o.volts).toFixed(2)} - (${Math.min(m.volts, o.volts).toFixed(2)}) = ${volts().toFixed(2)}\\ \\text{V}`, `\\text{${L('minus pole', 'ऋण ध्रुव')}: ${(works() ? m : o).symbol}}`]
  } else if (works()) {
    const [a, b] = balance(m, o)
    lines = [`${many(a)}\\text{${m.symbol}} + ${many(b)}${ion(o)} \\to ${many(a)}${ion(m)} + ${many(b)}\\text{${o.symbol}}`, `\\text{${L('done', 'पूरा')}}: ${Math.round(progress() * 100)}\\%`]
  } else lines = [`\\text{${m.symbol}} + ${ion(o)} \\to \\text{${L('no reaction', 'अभिक्रिया नहीं')}}`]
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const off = target === null ? 0 : Math.abs(volts() - target)
  shell.showScore(challenge && target !== null, state.mode !== 'cell' ? 0 : off < 0.015 ? 100 : Math.max(0, Math.round(80 - off * 30)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
