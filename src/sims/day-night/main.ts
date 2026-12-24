import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'

const START = 9
const state = { hour: START }
let playing = false
let challenge = false
let target: number | null = null
let lastTime = 0
const view = { x: 0, y: 0, r: 1 }

const MOMENTS: Record<number, () => string> = {
  0: () => L('midnight', 'आधी रात'),
  6: () => L('sunrise', 'सूर्योदय'),
  12: () => L('noon', 'दोपहर'),
  18: () => L('sunset', 'सूर्यास्त'),
}
const isDay = () => state.hour > 6 && state.hour < 18
const phase = () => MOMENTS[state.hour % 24]?.() ?? (isDay() ? L('day', 'दिन') : L('night', 'रात'))
const clock = () => `${Math.floor(state.hour)}:${String(Math.round((state.hour % 1) * 60)).padStart(2, '0')}`

/** Seen from above the North Pole the Earth turns anticlockwise. Midnight is the side away from the Sun. */
const angle = () => (state.hour / 24) * Math.PI * 2
const spot = (r: number) => ({ x: view.x + Math.cos(angle()) * r, y: view.y - Math.sin(angle()) * r })

function drawEarth(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const narrow = w < 560
  const spaceW = narrow ? w : w * 0.56
  const spaceH = narrow ? h * 0.56 : h
  const r = Math.min(spaceW * 0.23, spaceH * 0.3)
  Object.assign(view, { x: spaceW * 0.64, y: spaceH * 0.52, r })
  const { x, y } = view

  ctx.fillStyle = raw('#060b16')
  ctx.fillRect(0, 0, spaceW, spaceH)
  const sun = spaceH * 0.32
  ctx.fillStyle = raw('#ffc93c')
  ctx.beginPath()
  ctx.arc(-sun * 0.35, y, sun, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = raw('rgba(255, 201, 60, 0.55)')
  ctx.lineWidth = 2
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath()
    ctx.moveTo(sun * 0.8, y + i * r * 0.42)
    ctx.lineTo(x - r - 18, y + i * r * 0.42)
    ctx.stroke()
  }

  // Lit half towards the Sun, dark half away from it.
  ctx.fillStyle = raw('#2f9be8')
  ctx.beginPath()
  ctx.arc(x, y, r, Math.PI / 2, (Math.PI * 3) / 2)
  ctx.fill()
  ctx.fillStyle = raw('#10284a')
  ctx.beginPath()
  ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2)
  ctx.fill()
  // Land turns with the Earth.
  ctx.fillStyle = raw('rgba(74, 190, 120, 0.75)')
  for (const [turn, far, size] of [[0, 0.62, 0.3], [2.1, 0.55, 0.36], [4.2, 0.6, 0.27]]) {
    ctx.beginPath()
    ctx.arc(x + Math.cos(angle() + turn) * r * far, y - Math.sin(angle() + turn) * r * far, r * size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = raw('#ffffff')
  ctx.beginPath()
  ctx.arc(x, y, 3, 0, Math.PI * 2)
  ctx.fill()

  // The child stands on the rim, feet towards the middle of the Earth.
  const feet = spot(r)
  const head = spot(r + 22)
  ctx.strokeStyle = raw('#ff7ab6')
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(feet.x, feet.y)
  ctx.lineTo(head.x, head.y)
  ctx.stroke()
  ctx.lineCap = 'butt'
  ctx.fillStyle = raw('#ffd9b8')
  ctx.beginPath()
  ctx.arc(head.x, head.y, 8, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = raw('rgba(255, 255, 255, 0.85)')
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(L('Sun', 'सूर्य'), 10, y + sun + 18)
  ctx.textAlign = 'center'
  ctx.fillText(L('Earth from above the North Pole', 'उत्तरी ध्रुव के ऊपर से पृथ्वी'), spaceW * 0.58, spaceH - 12)
  ctx.textAlign = 'left'
}

/** What the child sees: the Sun rises in the east and sets in the west. */
function drawSky(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const narrow = w < 560
  const x = narrow ? 0 : w * 0.56
  const y = narrow ? h * 0.56 : 0
  const [width, height] = [w - x, h - y]
  const ground = y + height * 0.74
  const up = Math.sin(((state.hour - 6) / 12) * Math.PI)
  const light = Math.max(0, Math.min(1, up * 1.6 + 0.25))
  const mix = (night: number, day: number) => Math.round(night + (day - night) * light)

  ctx.fillStyle = raw(`rgb(${mix(10, 132)}, ${mix(16, 205)}, ${mix(40, 250)})`)
  ctx.fillRect(x, y, width, height)
  if (light < 0.35) {
    ctx.fillStyle = raw(`rgba(255, 255, 255, ${0.9 - light * 2.5})`)
    for (let i = 0; i < 26; i++) ctx.fillRect(x + ((i * 97) % 100) * 0.01 * width, y + ((i * 53) % 68) * 0.01 * height, 2, 2)
  }
  const sunX = x + width * (0.12 + 0.76 * ((state.hour - 6) / 12))
  const sunY = ground - up * height * 0.5
  if (up > -0.2) {
    ctx.fillStyle = raw(up < 0.25 ? '#ff9b3d' : '#ffd23f')
    ctx.beginPath()
    ctx.arc(sunX, sunY, Math.min(24, height * 0.09), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = raw(`rgb(${mix(16, 96)}, ${mix(34, 170)}, ${mix(30, 92)})`)
  ctx.fillRect(x, ground, width, y + height - ground)

  ctx.textAlign = 'center'
  ctx.fillStyle = raw('#ffffff')
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(L('East', 'पूर्व'), x + width * 0.14, ground + 19)
  ctx.fillText(L('West', 'पश्चिम'), x + width * 0.86, ground + 19)
  ctx.font = '700 20px system-ui, sans-serif'
  ctx.fillText(`${clock()} · ${phase()}`, x + width / 2, y + height - 14)
  ctx.textAlign = 'left'
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  drawEarth(ctx, w, h)
  drawSky(ctx, w, h)
  if (challenge && target !== null) {
    ctx.fillStyle = raw('rgba(6, 11, 22, 0.8)')
    ctx.fillRect(w - 230, 6, 224, 44)
    targetBadge(ctx, `${L('For the child, make it', 'बच्चे के लिए बनाएँ')} ${MOMENTS[target]()}`, w)
  }
}

function tick(time: number): void {
  const dt = Math.min(0.05, (time - (lastTime || time)) / 1000)
  lastTime = time
  if (playing) {
    state.hour = (state.hour + dt * 2) % 24
    shell.setValue('hour', Number(state.hour.toFixed(2)))
    update()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.day-night'),
  subtitle: t('sub.day-night'),
  sliders: [{ id: 'hour', label: L('Time of day (hours)', 'दिन का समय (घंटे)'), min: 0, max: 24, step: 0.5, value: START, format: (v) => String(Number(v.toFixed(1))) }],
  buttons: [
    { id: 'run', label: L('Turn the Earth', 'पृथ्वी घुमाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.day-night',
  dragHint: L('Drag the child around the Earth', 'बच्चे को पृथ्वी के चारों ओर खींचें'),
  onInput: (_, value) => {
    state.hour = Number(value)
    update()
  },
  grab: (x, y) => {
    const child = spot(view.r + 14)
    return Math.hypot(x - child.x, y - child.y) < 30 ? 'child' : null
  },
  drag: (_, x, y) => {
    playing = false
    shell.setButtonLabel('run', L('Turn the Earth', 'पृथ्वी घुमाएँ'))
    shell.input('hour', ((Math.atan2(view.y - y, x - view.x) / (Math.PI * 2) + 1) % 1) * 24)
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = playing = false
      state.hour = START
      shell.setValue('hour', START)
    } else {
      challenge = id === 'new' || !challenge
      playing = false
      if (challenge && (id === 'new' || target === null)) {
        const others = [0, 6, 12, 18].filter((hour) => Math.abs(state.hour - hour) > 1 && hour !== target)
        target = others[Math.floor(Math.random() * others.length)]
      }
    }
    shell.setButtonLabel('run', playing ? L('Stop', 'रोकें') : L('Turn the Earth', 'पृथ्वी घुमाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  shell.setEquation(`\\begin{gathered} ${clock().replace(':', '{:}')} \\\\ \\text{${phase()}} \\end{gathered}`)
  const apart = target === null ? 0 : Math.abs((state.hour % 24) - target)
  const off = Math.min(apart, 24 - apart)
  shell.showScore(challenge && target !== null, Math.max(0, Math.round(100 - off * 12)), !playing)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
