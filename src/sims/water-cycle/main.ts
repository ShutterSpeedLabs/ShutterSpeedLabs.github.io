import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'

const START = { heat: 6, wind: 5 }
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = true
let lastTime = 0

/** All water that rises comes down again: some on the land, the rest on the sea. */
const rises = () => state.heat
const onLand = () => (state.heat * state.wind) / 10

type Stage = 'rising' | 'falling' | 'flowing'
/** Positions are parts of the picture, so the drops keep their place when it changes size. */
interface Drop {
  stage: Stage
  x: number
  y: number
  from: number
}
let drops: Drop[] = []
let waiting = 0

const SEA = 0.8
const SHORE = 0.46
const CLOUD = 0.2
const cloudX = () => 0.27 + (state.wind / 10) * 0.45
/** Height of the ground at x: a beach that climbs to a mountain. */
const ground = (x: number) => (x < SHORE ? SEA : SEA - 0.42 * Math.sin(Math.min(1, (x - SHORE) / 0.4) * (Math.PI / 2)))

function move(dt: number): void {
  waiting += rises() * dt * 1.6
  for (; waiting >= 1; waiting--) {
    const x = 0.05 + Math.random() * 0.36
    drops.push({ stage: 'rising', x, y: SEA, from: x })
  }
  const cloud = cloudX()
  drops = drops.filter((drop) => {
    if (drop.stage === 'rising') {
      drop.y -= dt * 0.16
      const done = (SEA - drop.y) / (SEA - CLOUD)
      drop.x = drop.from + (cloud + (drop.from - 0.23) * 0.4 - drop.from) * done
      if (drop.y > CLOUD) return true
      // Now part of the cloud. The wind decides over what it falls.
      const land = Math.random() < state.wind / 10
      drop.stage = 'falling'
      drop.x = land ? Math.max(SHORE + 0.04, cloud + (Math.random() - 0.3) * 0.24) : Math.min(SHORE - 0.03, cloud + (Math.random() - 0.75) * 0.24)
      return true
    }
    if (drop.stage === 'falling') {
      drop.y += dt * 0.5
      if (drop.y < ground(drop.x)) return true
      drop.stage = 'flowing'
      return drop.x > SHORE
    }
    drop.x -= dt * 0.11
    drop.y = ground(drop.x) - 0.004
    return drop.x > SHORE - 0.02
  })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const { heat, wind } = state
  const narrow = w < 560
  ctx.fillStyle = raw(`rgb(${120 + heat * 5}, ${190 + heat * 2}, ${240 + heat})`)
  ctx.fillRect(0, 0, w, h)

  const sun = 20 + heat * (narrow ? 1.6 : 2.6)
  ctx.fillStyle = raw('rgba(255, 214, 80, 0.3)')
  ctx.beginPath()
  ctx.arc(w * 0.1, h * 0.17, sun * 1.45, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = raw('#ffc928')
  ctx.beginPath()
  ctx.arc(w * 0.1, h * 0.17, sun, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = raw('#1e7fc2')
  ctx.fillRect(0, h * SEA, w * 0.6, h)
  ctx.fillStyle = raw('#5a9e54')
  ctx.beginPath()
  ctx.moveTo(w * SHORE, h)
  for (let x = SHORE; x <= 1.001; x += 0.01) ctx.lineTo(w * x, h * ground(x))
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()
  // The river the drops run down in.
  ctx.strokeStyle = raw(`rgba(60, 150, 220, ${0.15 + Math.min(1, onLand() / 6) * 0.75})`)
  ctx.lineWidth = 2 + onLand() * 0.7
  ctx.beginPath()
  for (let x = SHORE - 0.02; x <= 0.86; x += 0.01) ctx.lineTo(w * x, h * ground(x))
  ctx.stroke()

  for (const drop of drops) {
    ctx.beginPath()
    if (drop.stage === 'rising') {
      ctx.fillStyle = raw('rgba(255, 255, 255, 0.75)')
      ctx.arc(w * drop.x + Math.sin(drop.y * 40) * 4, h * drop.y, 3, 0, Math.PI * 2)
    } else {
      ctx.fillStyle = raw('#0f5fa8')
      ctx.ellipse(w * drop.x, h * drop.y, 2.2, drop.stage === 'falling' ? 6 : 2.6, 0, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  const size = heat ? 0.45 + heat / 12 : 0
  const shade = 245 - heat * 9
  ctx.fillStyle = raw(`rgb(${shade}, ${shade + 3}, ${shade + 8})`)
  for (const [dx, dy, r] of [[-34, 6, 20], [-12, -6, 27], [16, -3, 25], [38, 7, 18], [2, 10, 24]]) {
    ctx.beginPath()
    ctx.arc(w * cloudX() + dx * size * (narrow ? 0.8 : 1.3), h * CLOUD + dy * size, r * size * (narrow ? 0.8 : 1.2), 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.textAlign = 'center'
  ctx.font = `700 ${narrow ? 11 : 15}px system-ui, sans-serif`
  const label = (words: string, x: number, y: number, color = '#123a5e') => {
    ctx.fillStyle = raw(color)
    ctx.fillText(words, w * x, h * y)
  }
  if (heat) {
    label(L('evaporation ↑', 'वाष्पीकरण ↑'), narrow ? 0.18 : 0.13, 0.56)
    label(L('condensation', 'संघनन'), cloudX(), CLOUD + (narrow ? 0.02 : 0.015))
    if (wind) label(L('rain ↓', 'वर्षा ↓'), Math.min(0.9, cloudX() + 0.17), 0.36)
    if (wind) label(L('← river', '← नदी'), 0.75, 0.66, '#ffffff')
  } else label(L('No heat: no water rises', 'गर्मी नहीं: पानी ऊपर नहीं जाता'), 0.5, 0.3)
  label(L('sea', 'समुद्र'), 0.2, 0.93, '#ffffff')
  label(L('land', 'भूमि'), 0.8, 0.93, '#ffffff')
  ctx.textAlign = 'left'

  if (challenge && target !== null) {
    ctx.fillStyle = raw('rgba(16, 24, 40, 0.85)')
    ctx.fillRect(w - 214, 6, 208, 44)
    targetBadge(ctx, L(`Rain on land: ${target}`, `भूमि पर वर्षा: ${target}`), w)
  }
}

function tick(time: number): void {
  const dt = Math.min(0.05, (time - (lastTime || time)) / 1000)
  lastTime = time
  if (playing) {
    move(dt)
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.water-cycle'),
  subtitle: t('sub.water-cycle'),
  sliders: [
    { id: 'heat', label: L('Heat of the Sun', 'सूर्य की गर्मी'), min: 0, max: 10, step: 1, value: START.heat },
    { id: 'wind', label: L('Wind towards the land', 'भूमि की ओर हवा'), min: 0, max: 10, step: 1, value: START.wind },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.water-cycle',
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      drops = []
      Object.assign(state, START)
      shell.setValue('heat', START.heat)
      shell.setValue('wind', START.wind)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        // A product of two settings, and never the amount that is falling already.
        do target = Number((((1 + Math.floor(Math.random() * 10)) * (1 + Math.floor(Math.random() * 10))) / 10).toFixed(1))
        while (target === onLand())
      }
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const land = Number(onLand().toFixed(1))
  const sea = Number((rises() - onLand()).toFixed(1))
  shell.setEquation(
    `\\begin{gathered} \\text{${L('evaporation', 'वाष्पीकरण')}} = ${rises()} \\\\ \\text{${L('rain', 'वर्षा')}} = \\underset{\\text{${L('land', 'भूमि')}}}{${land}} + \\underset{\\text{${L('sea', 'समुद्र')}}}{${sea}} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(land - target)
  shell.showScore(challenge && target !== null, off < 0.05 ? 100 : Math.max(0, Math.round(85 - off * 8)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
