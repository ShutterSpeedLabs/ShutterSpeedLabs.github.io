import '../../styles/global.css'
import { solveBeam, type BeamState, type Support } from '../../lib/beam'
import { targetBadge } from '../../lib/challenge'
import { arrow, handle } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const MATERIALS = {
  steel: { en: 'Steel (200 GPa)', hi: 'स्टील (200 GPa)', modulus: 200 },
  aluminium: { en: 'Aluminium (70 GPa)', hi: 'एल्युमिनियम (70 GPa)', modulus: 70 },
  timber: { en: 'Timber (11 GPa)', hi: 'लकड़ी (11 GPa)', modulus: 11 },
}
type Material = keyof typeof MATERIALS

const WIDTH = 100
const START = { support: 'simple' as Support, material: 'steel' as Material, load: 10, at: 2, span: 4, depth: 200 }
const state = { ...START }
let challenge = false
let target: number | null = null
let beam: BeamState = solve()
const view = { x: 0, y: 0, scale: 1 }

function solve(): BeamState {
  return solveBeam({ ...state, modulus: MATERIALS[state.material].modulus, width: WIDTH })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const { span, at, load } = state
  const narrow = w < 560
  const left = narrow ? 40 : 70
  const right = w - (narrow ? 26 : 60)
  const toX = (x: number) => left + (x / span) * (right - left)
  const beamY = h * 0.25
  Object.assign(view, { x: left, y: beamY, scale: (right - left) / span })
  // The bend is drawn much larger than it is, but the same for all settings until it would leave the picture.
  const bend = Math.min(6, (h * 0.13) / Math.max(beam.maxDeflection, 0.01))
  const thick = Math.max(6, Math.min(20, state.depth / 16))
  const yAt = (x: number) => beamY + beam.deflection(x) * bend

  // Supports
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.85)'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.lineWidth = 2
  if (state.support === 'simple') {
    for (const x of [left, right]) {
      ctx.beginPath()
      ctx.moveTo(x, beamY + thick / 2)
      ctx.lineTo(x - 11, beamY + thick / 2 + 19)
      ctx.lineTo(x + 11, beamY + thick / 2 + 19)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
  } else {
    ctx.fillRect(left - 16, beamY - 42, 16, 84)
    ctx.beginPath()
    ctx.moveTo(left, beamY - 42)
    ctx.lineTo(left, beamY + 42)
    ctx.stroke()
  }

  ctx.setLineDash([5, 5])
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(left, beamY)
  ctx.lineTo(right, beamY)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = state.material === 'timber' ? '#c99a5b' : state.material === 'steel' ? '#4cc9f0' : '#c3cedd'
  ctx.lineWidth = thick
  ctx.beginPath()
  for (let i = 0; i <= 120; i++) ctx.lineTo(toX((span * i) / 120), yAt((span * i) / 120))
  ctx.stroke()

  const lx = toX(at)
  const ly = yAt(at) - thick / 2
  arrow(ctx, lx, ly - 46, lx, ly - 3, '#f7b267', 4)
  handle(ctx, lx, ly - 46, '#f7b267')
  const font = narrow ? 11 : 13
  ctx.font = `700 ${font}px system-ui, sans-serif`
  ctx.fillStyle = '#f7b267'
  ctx.textAlign = lx > w - 90 ? 'right' : 'left'
  ctx.fillText(`${load} kN`, lx + (lx > w - 90 ? -14 : 14), ly - 38)
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  const { reactions } = beam
  if (state.support === 'simple') {
    ctx.fillText(`↑ ${reactions.left.toFixed(1)} kN`, Math.max(34, left), beamY + thick / 2 + 35)
    ctx.fillText(`↑ ${reactions.right.toFixed(1)} kN`, Math.min(w - 34, right), beamY + thick / 2 + 35)
  } else {
    ctx.textAlign = 'left'
    ctx.fillText(`↑ ${reactions.left.toFixed(1)} kN`, 6, beamY + 58)
  }

  // Shear force and bending moment along the beam.
  const chart = (title: string, unit: string, value: (x: number) => number, y0: number, height: number, color: string) => {
    const values = Array.from({ length: 401 }, (_, i) => value((span * i) / 400))
    const biggest = Math.max(...values.map(Math.abs), 0.001)
    const y = (v: number) => y0 - (v / biggest) * (height / 2 - 9)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(left, y0)
    ctx.lineTo(right, y0)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(left, y0)
    values.forEach((v, i) => ctx.lineTo(left + ((right - left) * i) / 400, y(v)))
    ctx.lineTo(right, y0)
    ctx.closePath()
    ctx.globalAlpha = 0.25
    ctx.fillStyle = color
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = `600 ${font}px system-ui, sans-serif`
    ctx.textAlign = 'left'
    ctx.fillText(`${title}: ${L('largest', 'अधिकतम')} ${biggest.toFixed(1)} ${unit}`, left, y0 - height / 2 + 1)
  }
  const each = h * 0.235
  chart(L('Shear force V', 'अपरूपण बल V'), 'kN', beam.shear, h * 0.6, each, '#a78bfa')
  chart(L('Bending moment M', 'बंकन आघूर्ण M'), 'kN·m', beam.moment, h * 0.87, each, '#4ade80')

  if (challenge && target !== null) targetBadge(ctx, `${L('Bend by', 'झुकाव')} ${target} mm`, w)
}

const shell = new SimShell({
  title: t('title.beam-bending'),
  subtitle: t('sub.beam-bending'),
  selects: [
    {
      id: 'support',
      label: L('Supports', 'आधार'),
      options: [
        { value: 'simple', label: L('Resting at both ends', 'दोनों सिरों पर टिकी') },
        { value: 'cantilever', label: L('Fixed at one end (cantilever)', 'एक सिरे पर जड़ी (कैंटिलीवर)') },
      ],
      value: START.support,
    },
    {
      id: 'material',
      label: L('Material (E)', 'पदार्थ (E)'),
      options: Object.entries(MATERIALS).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })),
      value: START.material,
    },
  ],
  sliders: [
    { id: 'load', label: L('Load P', 'भार P'), min: 1, max: 50, step: 1, value: START.load, format: (v) => `${v} kN` },
    { id: 'at', label: L('Load position a', 'भार की स्थिति a'), min: 0.1, max: START.span, step: 0.1, value: START.at, format: (v) => `${v.toFixed(1)} m` },
    { id: 'span', label: L('Span', 'लंबाई'), min: 2, max: 10, step: 0.5, value: START.span, format: (v) => `${v.toFixed(1)} m` },
    { id: 'depth', label: L('Beam height', 'धरन की ऊँचाई'), min: 60, max: 400, step: 10, value: START.depth, format: (v) => `${v} mm` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.beam-bending',
  dragHint: L('Drag the load along the beam', 'भार को धरन पर खींचें'),
  onInput: (id, value) => {
    if (id === 'support') state.support = value as Support
    else if (id === 'material') state.material = value as Material
    else state[id as 'load' | 'at' | 'span' | 'depth'] = Number(value)
    if (id === 'span') limitPosition()
    update()
  },
  grab: (x, y) => (Math.abs(x - view.x - state.at * view.scale) < 24 && y < view.y + 30 ? 'load' : null),
  drag: (_, x) => shell.input('at', (x - view.x) / view.scale),
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      limitPosition()
      for (const key of ['support', 'material', 'load', 'at', 'span', 'depth'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = [2, 3, 4, 5, 6, 8, 10, 12, 15][Math.floor(Math.random() * 9)]
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

/** The load cannot stand beyond the end of the beam. */
function limitPosition(): void {
  shell.setSliderBounds('at', 0.1, state.span)
  state.at = Number(shell.values.at)
}

function update(): void {
  beam = solve()
  const { maxDeflection, maxMoment, maxStress } = beam
  const digits = maxDeflection < 0.1 ? 3 : maxDeflection < 10 ? 2 : 1
  shell.setEquation(
    `\\begin{gathered} \\text{${L('bends by', 'झुकाव')}}\\ \\delta = ${maxDeflection.toFixed(digits)}\\ \\text{mm} \\\\ M_{max} = ${maxMoment.toFixed(1)}\\ \\text{kN·m} \\\\ \\sigma_{max} = ${maxStress.toFixed(1)}\\ \\text{MPa} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(maxDeflection - target) / target
  shell.showScore(challenge && target !== null, off < 0.06 ? 100 : Math.max(0, Math.round(88 - off * 60)))
  shell.requestDraw()
}

update()
