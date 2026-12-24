import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, handle } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { thing: 'south', distance: 5 }
const MIN = 1
const MAX = 10

interface Thing {
  name: () => string
  /** Strength at 1 cm: above zero pulls, below zero pushes. */
  force: number
  color: string
}
const thing = (en: string, hi: string, force: number, color: string): Thing => ({ name: () => L(en, hi), force, color })
const THINGS: Record<string, Thing> = {
  south: thing('Magnet, S end facing', 'चुंबक, S सिरा सामने', 100, ''),
  north: thing('Magnet, N end facing', 'चुंबक, N सिरा सामने', -100, ''),
  iron: thing('Iron nail', 'लोहे की कील', 50, '#9aa7b8'),
  steel: thing('Steel paper clip', 'स्टील की क्लिप', 50, '#c3cedd'),
  copper: thing('Copper wire', 'ताँबे का तार', 0, '#d98046'),
  aluminium: thing('Aluminium foil', 'एल्युमिनियम की पन्नी', 0, '#dfe7f1'),
  wood: thing('Wooden pencil', 'लकड़ी की पेंसिल', 0, '#c99a5b'),
  plastic: thing('Plastic ruler', 'प्लास्टिक का पैमाना', 0, '#4ade80'),
}

const state = { ...START }
let challenge = false
let target: { pull: boolean; strength: number } | null = null
let free = false
let speed = 0
let lastTime = 0
const view = { x: 0, y: 0, scale: 1, wide: 1 }

const force = () => THINGS[state.thing].force / state.distance ** 2
const strength = () => Math.round(Math.abs(force()))
const isMagnet = () => state.thing === 'south' || state.thing === 'north'
const word = () => (force() > 0 ? L('pull', 'खिंचाव') : force() < 0 ? L('push', 'धक्का') : L('no force', 'कोई बल नहीं'))

function drawMagnet(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number, leftEnd: 'N' | 'S'): void {
  for (const [i, end] of (leftEnd === 'N' ? ['N', 'S'] : ['S', 'N']).entries()) {
    ctx.fillStyle = end === 'N' ? 'rgba(242, 95, 92, 0.85)' : 'rgba(76, 140, 240, 0.85)'
    ctx.fillRect(x + (i * wide) / 2, y - tall / 2, wide / 2, tall)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.98)'
    ctx.font = `700 ${tall * 0.5}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(end, x + (i + 0.5) * (wide / 2), y + 1)
  }
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.7)'
  ctx.lineWidth = 2
  ctx.strokeRect(x, y - tall / 2, wide, tall)
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const wide = Math.min(150, w * 0.24)
  const tall = wide * 0.38
  const y = h * 0.42
  const x0 = 16 + wide
  const scale = (w - 2 * wide - 32) / MAX
  const x = x0 + state.distance * scale
  Object.assign(view, { x: x0, y, scale, wide })

  drawMagnet(ctx, x0 - wide, y, wide, tall, 'S')
  if (isMagnet()) drawMagnet(ctx, x, y, wide, tall, state.thing === 'south' ? 'S' : 'N')
  else {
    ctx.fillStyle = THINGS[state.thing].color
    ctx.beginPath()
    ctx.roundRect(x, y - tall * 0.2, wide * 0.8, tall * 0.4, 6)
    ctx.fill()
  }
  handle(ctx, x + 14, y, '#4ade80')

  // Longer arrows for a stronger force, always equal on both sides.
  const pull = force()
  const length = Math.min(70, 14 + Math.sqrt(Math.abs(pull)) * 7)
  if (strength() > 0) {
    const ay = y - tall / 2 - 22
    const sign = Math.sign(pull)
    arrow(ctx, x0 - wide / 2, ay, x0 - wide / 2 + sign * length, ay, '#f7b267', 4)
    arrow(ctx, x + wide / 2, ay, x + wide / 2 - sign * length, ay, '#f7b267', 4)
  }

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.lineWidth = 1.5
  const ry = y + tall / 2 + 26
  ctx.beginPath()
  ctx.moveTo(x0, ry - 6)
  ctx.lineTo(x0, ry + 6)
  ctx.moveTo(x0, ry)
  ctx.lineTo(x, ry)
  ctx.moveTo(x, ry - 6)
  ctx.lineTo(x, ry + 6)
  ctx.stroke()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.textAlign = 'center'
  ctx.font = '600 14px system-ui, sans-serif'
  ctx.fillText(`${Number(state.distance.toFixed(1))} cm`, (x0 + x) / 2, ry + 22)
  ctx.font = `700 ${w < 480 ? 18 : 24}px system-ui, sans-serif`
  ctx.fillStyle = pull > 0 ? '#4ade80' : pull < 0 ? '#f87171' : 'rgba(160, 190, 230, 0.9)'
  ctx.fillText(word(), w / 2, h - 52)
  ctx.font = `${w < 480 ? 12 : 15}px system-ui, sans-serif`
  ctx.fillStyle = 'rgba(160, 190, 230, 0.95)'
  ctx.fillText(
    isMagnet()
      ? pull > 0
        ? L('Different ends pull each other', 'अलग सिरे एक-दूसरे को खींचते हैं')
        : L('Equal ends push each other away', 'समान सिरे एक-दूसरे को दूर धकेलते हैं')
      : pull
        ? L('Magnets pull iron and steel', 'चुंबक लोहे और स्टील को खींचता है')
        : L('Magnets do not pull this material', 'चुंबक इस पदार्थ को नहीं खींचता'),
    w / 2,
    h - 26,
  )
  ctx.textAlign = 'left'

  if (challenge && target) {
    const { pull: wanted, strength: size } = target
    targetBadge(ctx, wanted ? L(`Make a pull of ${size}`, `खिंचाव ${size} बनाएँ`) : L(`Make a push of ${size}`, `धक्का ${size} बनाएँ`), w)
  }
}

function tick(time: number): void {
  const dt = Math.min(0.04, (time - (lastTime || time)) / 1000)
  lastTime = time
  if (free && strength() > 0) {
    speed -= force() * dt * 2.2
    const next = state.distance + speed * dt
    state.distance = Math.max(MIN, Math.min(MAX, next))
    if (next !== state.distance) free = false
    shell.setValue('distance', Number(state.distance.toFixed(2)))
    update()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.magnets'),
  subtitle: t('sub.magnets'),
  sliders: [{ id: 'distance', label: L('Distance', 'दूरी'), min: MIN, max: MAX, step: 0.5, value: START.distance, format: (v) => `${Number(v.toFixed(1))} cm` }],
  selects: [
    {
      id: 'thing',
      label: L('What is near the magnet?', 'चुंबक के पास क्या है?'),
      options: Object.entries(THINGS).map(([value, { name }]) => ({ value, label: name() })),
      value: START.thing,
    },
  ],
  buttons: [
    { id: 'go', label: L('Let it go', 'छोड़ें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.magnets',
  dragHint: L('Drag the thing on the right', 'दाईं ओर की वस्तु को खींचें'),
  onInput: (id, value) => {
    free = false
    if (id === 'thing') state.thing = String(value)
    else state.distance = Number(value)
    update()
  },
  grab: (x, y) => {
    const at = view.x + state.distance * view.scale
    return x > at - 14 && x < at + view.wide && Math.abs(y - view.y) < 34 ? 'thing' : null
  },
  drag: (_, x) => shell.input('distance', (x - view.x - 14) / view.scale),
  onButton: (id) => {
    free = false
    speed = 0
    if (id === 'go') free = true
    else if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      shell.setValue('thing', START.thing)
      shell.setValue('distance', START.distance)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || !target)) {
        const distance = 1.5 + 0.5 * Math.floor(Math.random() * 8)
        target = { pull: Math.random() < 0.5, strength: Math.round(100 / distance ** 2) }
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  shell.setEquation(
    `\\begin{gathered} \\text{${word()}} \\\\ \\text{${L('strength', 'प्रबलता')}} = ${strength()} \\end{gathered}`,
  )
  let points = 0
  if (target && force() !== 0 && force() > 0 === target.pull) {
    const off = Math.abs(strength() - target.strength) / target.strength
    points = off < 0.08 ? 100 : Math.max(20, Math.round(85 - off * 60))
  }
  shell.showScore(challenge && target !== null, points, !free)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
