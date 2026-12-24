import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { fits, mirror, mirrorLines, SHAPES, type ShapeId } from '../../lib/symmetry'

const START = { mode: 'angle', shape: 'square' as ShapeId, angle: 60, line: 30 }
const state = { ...START }
let challenge = false
let target: number | null = null
const view = { x: 0, y: 0, r: 1 }

/** Tasks in words: the size has to be worked out first. */
const TASKS: { words: [string, string]; degrees: number }[] = [
  { words: ['a quarter turn', 'चौथाई चक्कर'], degrees: 90 },
  { words: ['half of a right angle', 'समकोण का आधा'], degrees: 45 },
  { words: ['half a turn', 'आधा चक्कर'], degrees: 180 },
  { words: ['a third of a full turn', 'पूरे चक्कर का एक तिहाई'], degrees: 120 },
  { words: ['a right angle and a half', 'डेढ़ समकोण'], degrees: 135 },
  { words: ['three quarters of a turn', 'तीन चौथाई चक्कर'], degrees: 270 },
  { words: ['a third of a right angle', 'समकोण का एक तिहाई'], degrees: 30 },
  { words: ['a sixth of a full turn', 'पूरे चक्कर का छठा भाग'], degrees: 60 },
  { words: ['a tenth of a full turn', 'पूरे चक्कर का दसवाँ भाग'], degrees: 36 },
]
const PALE = 'rgba(232, 238, 247, 0.95)'
const GREEN = '#4ade80'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'

function kind(a: number): string {
  if (a === 0) return L('no turn', 'कोई घुमाव नहीं')
  if (a < 90) return L('acute angle', 'न्यून कोण')
  if (a === 90) return L('right angle', 'समकोण')
  if (a < 180) return L('obtuse angle', 'अधिक कोण')
  if (a === 180) return L('straight angle', 'ऋजु कोण')
  return a < 360 ? L('reflex angle', 'प्रतिवर्ती कोण') : L('full turn', 'पूरा चक्कर')
}

function drawAngle(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const r = Math.min(w / 2 - 34, (h - top - 92) / 2)
  Object.assign(view, { x: w / 2, y: top + r + 26, r })
  const { x, y } = view
  const at = (degrees: number, far: number): [number, number] => [x + Math.cos((degrees * Math.PI) / 180) * far, y - Math.sin((degrees * Math.PI) / 180) * far]
  // A round protractor.
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.55)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.stroke()
  for (let a = 0; a < 360; a += 10) {
    ctx.beginPath()
    ctx.moveTo(...at(a, r))
    ctx.lineTo(...at(a, r - (a % 30 ? 7 : 13)))
    ctx.stroke()
    if (a % 30 === 0) write(ctx, String(a), at(a, r + 15)[0], at(a, r + 15)[1] + 4, 'rgba(160, 190, 230, 0.9)', { size: 11, align: 'center', weight: 500 })
  }
  const { angle } = state
  ctx.fillStyle = 'rgba(247, 178, 103, 0.3)'
  ctx.strokeStyle = ORANGE
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, y)
  if (angle === 90) {
    // The usual sign for a right angle.
    const s = r * 0.26
    ctx.lineTo(x + s, y)
    ctx.lineTo(x + s, y - s)
    ctx.lineTo(x, y - s)
  } else ctx.arc(x, y, r * 0.42, 0, (-angle * Math.PI) / 180, true)
  ctx.closePath()
  if (angle) {
    ctx.fill()
    ctx.stroke()
  }
  ctx.strokeStyle = BLUE
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(...at(0, r * 0.9))
  ctx.lineTo(x, y)
  ctx.lineTo(...at(angle, r * 0.9))
  ctx.stroke()
  ctx.lineCap = 'butt'
  handle(ctx, ...at(angle, r * 0.9), GREEN)
  write(ctx, `${angle}° · ${kind(angle)}`, w / 2, h - 12, PALE, { size: 18, align: 'center', weight: 700, width: w })
}

function drawMirror(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const r = Math.min(w / 2 - 40, (h - top - 70) / 2)
  Object.assign(view, { x: w / 2, y: top + r + 12, r })
  const { x, y } = view
  const { points } = SHAPES[state.shape]
  const good = fits(points, state.line)
  const size = r * 0.8
  const outline = (corners: [number, number][]) => {
    ctx.beginPath()
    for (const [px, py] of corners) ctx.lineTo(x + px * size, y + py * size)
    ctx.closePath()
  }
  outline(points)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.4)'
  ctx.fill()
  ctx.strokeStyle = BLUE
  ctx.lineWidth = 3
  ctx.stroke()
  // The mirror image lies exactly on the shape only for a line of symmetry.
  outline(points.map((p) => mirror(p, state.line)))
  ctx.fillStyle = good ? 'rgba(74, 222, 128, 0.35)' : 'rgba(247, 178, 103, 0.3)'
  ctx.fill()
  ctx.setLineDash([7, 5])
  ctx.strokeStyle = good ? GREEN : ORANGE
  ctx.stroke()
  ctx.setLineDash([])
  const a = (state.line * Math.PI) / 180
  const [dx, dy] = [Math.cos(a) * r, -Math.sin(a) * r]
  ctx.strokeStyle = good ? GREEN : PALE
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x - dx, y - dy)
  ctx.lineTo(x + dx, y + dy)
  ctx.stroke()
  handle(ctx, x + dx, y + dy, good ? GREEN : ORANGE)
  write(ctx, good ? L('The mirror image fits: a line of symmetry', 'प्रतिबिंब ठीक बैठता है: सममित रेखा') : L('The mirror image does not fit', 'प्रतिबिंब ठीक नहीं बैठता'), w / 2, h - 12, good ? GREEN : ORANGE, { size: w < 560 ? 13 : 17, align: 'center', weight: 700, width: w })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 46 : 8
  if (state.mode === 'angle') drawAngle(ctx, w, h, top)
  else drawMirror(ctx, w, h, top)
  if (challenge && target !== null) targetBadge(ctx, `${L('Make', 'बनाएँ')}: ${L(...TASKS[target].words)}`, w)
}

const KEYS = ['mode', 'shape', 'angle', 'line'] as const
const shell = new SimShell({
  title: t('title.angles-symmetry'),
  subtitle: t('sub.angles-symmetry'),
  selects: [
    { id: 'mode', label: L('Show', 'दिखाएँ'), options: [{ value: 'angle', label: L('An angle', 'कोण') }, { value: 'mirror', label: L('A shape and a mirror', 'आकृति और दर्पण') }], value: START.mode },
    { id: 'shape', label: L('Shape for the mirror', 'दर्पण के लिए आकृति'), options: Object.entries(SHAPES).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })), value: START.shape },
  ],
  sliders: [
    { id: 'angle', label: L('Angle', 'कोण'), min: 0, max: 360, step: 1, value: START.angle, format: (v) => `${v}°` },
    { id: 'line', label: L('Direction of the mirror', 'दर्पण की दिशा'), min: 0, max: 179, step: 1, value: START.line, format: (v) => `${v}°` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.angles-symmetry',
  dragHint: L('Drag the round handle', 'गोल हैंडल को खींचें'),
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'mode' || id === 'shape' ? String(value) : Number(value) })
    if (id === 'mode' && state.mode === 'mirror') challenge = false
    update()
  },
  grab: (x, y) => {
    const mirrorMode = state.mode === 'mirror'
    const a = ((mirrorMode ? state.line : state.angle) * Math.PI) / 180
    const far = view.r * (mirrorMode ? 1 : 0.9)
    return near(x, y, view.x + Math.cos(a) * far, view.y - Math.sin(a) * far, 30) ? 'handle' : null
  },
  drag: (_, x, y) => {
    const turned = ((Math.atan2(view.y - y, x - view.x) * 180) / Math.PI + 360) % 360
    if (state.mode === 'angle') {
      // Near the whole turns stay on the side where the hand came from.
      const near360 = state.angle > 270 && turned < 40
      shell.input('angle', near360 ? 360 : state.angle < 90 && turned > 320 ? 0 : turned)
    } else shell.input('line', Math.min(179, turned % 180))
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = ((target ?? Math.floor(Math.random() * TASKS.length)) + 1 + Math.floor(Math.random() * (TASKS.length - 1))) % TASKS.length
      if (challenge) {
        state.mode = 'angle'
        shell.setValue('mode', 'angle')
      }
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  if (state.mode === 'angle') {
    const part = state.angle / 360
    shell.setEquation(`\\begin{gathered} ${state.angle}^\\circ = ${Number(part.toFixed(3))}\\ \\text{${L('of a full turn', 'पूरे चक्कर का')}} \\\\ \\text{${kind(state.angle)}} \\end{gathered}`)
  } else {
    const count = mirrorLines(SHAPES[state.shape].points).length
    shell.setEquation(`\\text{${L('lines of symmetry', 'सममित रेखाएँ')}} = ${count}`)
  }
  const off = target === null ? 0 : Math.abs(state.angle - TASKS[target].degrees)
  shell.showScore(challenge && target !== null, state.mode !== 'angle' ? 0 : off <= 1 ? 100 : Math.max(0, Math.round(88 - off * 0.6)))
  shell.requestDraw()
}

update()
