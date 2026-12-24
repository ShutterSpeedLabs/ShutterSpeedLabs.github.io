import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'

/** Distance from the torch to the wall, in cm. */
const WALL = 100
const START = { distance: 50, height: 15, material: 'wood' }
const MATERIALS: Record<string, { en: string; hi: string; dark: number; word: () => string }> = {
  wood: { en: 'Wood', hi: 'लकड़ी', dark: 0.92, word: () => L('dark shadow', 'गहरी छाया') },
  paper: { en: 'Thin paper', hi: 'पतला काग़ज़', dark: 0.45, word: () => L('faint shadow', 'हल्की छाया') },
  glass: { en: 'Clear glass', hi: 'साफ़ काँच', dark: 0.07, word: () => L('almost no shadow', 'लगभग कोई छाया नहीं') },
}

const state = { ...START }
let challenge = false
let target: number | null = null
const view = { x: 0, y: 0, scale: 1 }

/** The torch is small, so light leaves it in straight lines and the shadow grows like the triangle does. */
const shadow = () => (state.height * WALL) / state.distance

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = 46
  const right = w - 60
  const floor = h - 40
  const middle = (24 + floor) / 2
  const across = (right - left) / WALL
  // The largest shadow, 100 cm, just fits the wall.
  const up = (floor - 24) / 104
  Object.assign(view, { x: left, y: middle, scale: across })
  const objectX = left + state.distance * across
  const half = (state.height / 2) * up
  const shadowHalf = (shadow() / 2) * up

  ctx.fillStyle = raw('#141b2b')
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = raw('#2a3347')
  ctx.fillRect(0, floor, w, h - floor)

  // The cone of light, then the dark part behind the object.
  ctx.fillStyle = raw('rgba(255, 224, 130, 0.3)')
  ctx.beginPath()
  ctx.moveTo(left, middle)
  ctx.lineTo(right, 24)
  ctx.lineTo(right, floor)
  ctx.closePath()
  ctx.fill()
  const { dark, word } = MATERIALS[state.material]
  ctx.fillStyle = raw(`rgba(14, 19, 32, ${dark * 0.85})`)
  ctx.beginPath()
  ctx.moveTo(objectX, middle - half)
  ctx.lineTo(right, middle - shadowHalf)
  ctx.lineTo(right, middle + shadowHalf)
  ctx.lineTo(objectX, middle + half)
  ctx.closePath()
  ctx.fill()

  // The wall: lit, with the shadow on it.
  ctx.fillStyle = raw('#f6e7b4')
  ctx.fillRect(right, 24, 16, floor - 24)
  ctx.fillStyle = raw(`rgba(20, 24, 36, ${dark})`)
  ctx.fillRect(right, middle - shadowHalf, 16, shadowHalf * 2)

  ctx.setLineDash([6, 5])
  ctx.strokeStyle = raw('rgba(255, 236, 170, 0.9)')
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (const side of [-1, 1]) {
    ctx.moveTo(left, middle)
    ctx.lineTo(right, middle + side * shadowHalf)
  }
  ctx.stroke()
  ctx.setLineDash([])

  // Torch
  ctx.fillStyle = raw('#9fb0c8')
  ctx.beginPath()
  ctx.roundRect(left - 38, middle - 9, 26, 18, 4)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(left - 14, middle - 9)
  ctx.lineTo(left - 2, middle - 15)
  ctx.lineTo(left - 2, middle + 15)
  ctx.lineTo(left - 14, middle + 9)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = raw('#ffe082')
  ctx.beginPath()
  ctx.arc(left, middle, 5, 0, Math.PI * 2)
  ctx.fill()

  // Object
  ctx.fillStyle = raw(state.material === 'wood' ? '#b5793f' : state.material === 'paper' ? '#efe9dc' : 'rgba(170, 220, 255, 0.45)')
  ctx.strokeStyle = raw('#ffffff')
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(objectX - 6, middle - half, 12, half * 2, 3)
  ctx.fill()
  ctx.stroke()
  handle(ctx, objectX, middle, raw('#4ade80'))

  ctx.fillStyle = raw('#ffffff')
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(`${state.distance} cm`, (left + objectX) / 2, floor + 18)
  ctx.strokeStyle = raw('rgba(255, 255, 255, 0.6)')
  ctx.beginPath()
  ctx.moveTo(left, floor + 4)
  ctx.lineTo(objectX, floor + 4)
  ctx.stroke()
  ctx.textAlign = 'right'
  ctx.fillText(`${L('Shadow', 'छाया')} = ${Math.round(shadow())} cm, ${word()}`, w - 8, floor + 34)
  ctx.textAlign = 'left'

  if (challenge && target !== null) {
    ctx.fillStyle = raw('rgba(20, 27, 43, 0.88)')
    ctx.fillRect(w - 232, 6, 226, 44)
    targetBadge(ctx, L(`Make a ${target} cm shadow`, `${target} cm की छाया बनाएँ`), w)
  }
}

const shell = new SimShell({
  title: t('title.light-shadow'),
  subtitle: t('sub.light-shadow'),
  sliders: [
    { id: 'distance', label: L('Distance from the torch', 'टॉर्च से दूरी'), min: 20, max: 95, step: 5, value: START.distance, format: (v) => `${v} cm` },
    { id: 'height', label: L('Height of the object', 'वस्तु की ऊँचाई'), min: 5, max: 20, step: 1, value: START.height, format: (v) => `${v} cm` },
  ],
  selects: [
    {
      id: 'material',
      label: L('Object made of', 'वस्तु किससे बनी है'),
      options: Object.entries(MATERIALS).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })),
      value: START.material,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.light-shadow',
  dragHint: L('Drag the object', 'वस्तु को खींचें'),
  onInput: (id, value) => {
    if (id === 'material') state.material = String(value)
    else state[id as 'distance' | 'height'] = Number(value)
    update()
  },
  grab: (x, y) => (near(x, y, view.x + state.distance * view.scale, view.y, 28) ? 'object' : null),
  drag: (_, x) => shell.input('distance', (x - view.x) / view.scale),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['distance', 'height', 'material'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        // Taken from real settings, so it can always be reached.
        const distance = 20 + 5 * Math.floor(Math.random() * 16)
        target = Math.round(((6 + Math.floor(Math.random() * 15)) * WALL) / distance)
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { distance, height } = state
  shell.setEquation(
    `\\begin{gathered} \\text{${L('shadow', 'छाया')}} = ${height} \\times \\dfrac{100}{${distance}} = ${Number(shadow().toFixed(1))}\\ \\text{cm} \\\\ \\text{${MATERIALS[state.material].word()}} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(Math.round(shadow()) - target)
  shell.showScore(challenge && target !== null, off <= 1 ? 100 : Math.max(0, 85 - off * 2))
  shell.requestDraw()
}

update()
