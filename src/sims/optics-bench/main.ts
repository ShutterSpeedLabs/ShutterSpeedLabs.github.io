import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { handle, near, textInside } from '../../lib/draw'
import { t, L } from '../../lib/i18n'

const state = { f: 15, d0: 30, h0: 4 }
let challenge = false
let target: number | null = null
// The bench rescales to fit the image. Hold the scale still while something is being dragged.
const bench = { cx: 0, cy: 0, scale: 1, held: false }

const di = () => (state.d0 === state.f ? Infinity : (state.f * state.d0) / (state.d0 - state.f))
const mag = () => (Number.isFinite(di()) ? -di() / state.d0 : Infinity)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w / 2
  const cy = h * 0.55
  const d = di()
  const maxDist = Math.max(state.d0, Math.min(Math.abs(d), 120), state.f) * 1.2
  const scale = bench.held ? bench.scale : (w / 2 - 50) / maxDist
  Object.assign(bench, { cx, cy, scale })
  const toX = (x: number) => cx + x * scale
  const toY = (y: number) => cy - y * scale

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(30, cy + 0.5)
  ctx.lineTo(w - 30, cy + 0.5)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(76, 201, 240, 0.8)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(cx, cy - 90)
  ctx.lineTo(cx, cy + 90)
  ctx.stroke()
  ctx.fillStyle = 'rgba(76, 201, 240, 0.9)'
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(cx, cy + dir * 90)
    ctx.lineTo(cx - 7, cy + dir * 76)
    ctx.lineTo(cx + 7, cy + dir * 76)
    ctx.closePath()
    ctx.fill()
  }

  const fPx = state.f * scale
  for (const x of [-fPx, fPx]) {
    handle(ctx, cx + x, cy, '#f7b267', 11)
    ctx.beginPath()
    ctx.arc(cx + x, cy, 4, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
    ctx.fill()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.fillText(x < 0 ? 'F' : "F'", cx + x - 3, cy + 18)
  }

  const objX = toX(-state.d0)
  const objTop = toY(state.h0)
  handle(ctx, objX, objTop, '#f7b267')
  ctx.strokeStyle = '#f7b267'
  ctx.fillStyle = '#f7b267'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(objX, cy)
  ctx.lineTo(objX, objTop)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(objX, objTop)
  ctx.lineTo(objX - 6, objTop + 10)
  ctx.lineTo(objX + 6, objTop + 10)
  ctx.closePath()
  ctx.fill()
  ctx.font = '600 11px system-ui, sans-serif'
  ctx.fillText(L('object', 'वस्तु'), objX - 18, cy + 24)

  const finite = Number.isFinite(d)
  if (finite) {
    const imgX = toX(d)
    const imgTop = toY(mag() * state.h0)
    const real = d > 0
    ctx.save()
    ctx.setLineDash(real ? [] : [5, 5])
    ctx.strokeStyle = '#4cc9f0'
    ctx.fillStyle = '#4cc9f0'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(imgX, cy)
    ctx.lineTo(imgX, imgTop)
    ctx.stroke()
    ctx.beginPath()
    const dir = imgTop < cy ? -1 : 1
    ctx.moveTo(imgX, imgTop)
    ctx.lineTo(imgX - 6, imgTop - dir * 10)
    ctx.lineTo(imgX + 6, imgTop - dir * 10)
    ctx.closePath()
    ctx.fill()
    ctx.font = '600 11px system-ui, sans-serif'
    if (imgX > -20 && imgX < w + 20) textInside(ctx, real ? L('image', 'प्रतिबिंब') : L('virtual image', 'आभासी प्रतिबिंब'), imgX - 16, cy + 24, w)
    ctx.restore()
  }

  const ray = (points: [number, number][], color: string, dash: number[] = []) => {
    ctx.save()
    ctx.setLineDash(dash)
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(toX(x), toY(y)) : ctx.moveTo(toX(x), toY(y))))
    ctx.stroke()
    ctx.restore()
  }

  const hImg = mag() * state.h0
  // Follow each ray to the edge of the bench. The parallel ray bends through F' and the
  // central ray goes straight on; real rays cross exactly at the image.
  const edge = (w / 2 - 20) / scale
  ray([[-state.d0, state.h0], [0, state.h0], [edge, state.h0 * (1 - edge / state.f)]], 'rgba(76, 201, 240, 0.6)')
  ray([[-state.d0, state.h0], [edge, (-state.h0 * edge) / state.d0]], 'rgba(247, 178, 103, 0.6)')
  if (d < 0) {
    ray([[0, state.h0], [d, hImg]], 'rgba(76, 201, 240, 0.35)', [4, 4])
    ray([[0, 0], [d, hImg]], 'rgba(247, 178, 103, 0.35)', [4, 4])
  }

  if (challenge && target !== null) {
    const tx = toX(target)
    ctx.save()
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.8)'
    ctx.beginPath()
    ctx.moveTo(tx, cy - 70)
    ctx.lineTo(tx, cy + 40)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.font = '600 11px system-ui, sans-serif'
    textInside(ctx, L('target image', 'लक्ष्य प्रतिबिंब'), tx + 5, cy - 74, w)
  }
}

const shell = new SimShell({
  title: t('title.optics-bench'),
  subtitle: t('sub.optics-bench'),
  sliders: [
    { id: 'f', label: t('optics.f'), min: 5, max: 30, step: 1, value: state.f, format: (v) => `${Math.round(v)} cm` },
    { id: 'd0', label: t('optics.d0'), min: 5, max: 45, step: 1, value: state.d0, format: (v) => `${Math.round(v)} cm` },
    { id: 'h0', label: t('optics.h0'), min: 1, max: 6, step: 1, value: state.h0, format: (v) => `${Math.round(v)} cm` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.optics-bench',
  onInput: (id, value) => {
    if (id === 'f') state.f = Number(value)
    else if (id === 'd0') state.d0 = Number(value)
    else if (id === 'h0') state.h0 = Number(value)
    update()
  },
  dragHint: L('Drag the object or a focal point', 'वस्तु या फोकस बिंदु को खींचें'),
  grab: (x, y) => {
    const { cx, cy, scale } = bench
    if (near(x, y, cx - state.d0 * scale, cy - state.h0 * scale)) return 'object'
    return near(Math.abs(x - cx), y, state.f * scale, cy, 18) ? 'focus' : null
  },
  drag: (what, x, y) => {
    bench.held = true
    if (what === 'focus') shell.input('f', Math.abs(x - bench.cx) / bench.scale)
    else {
      shell.input('d0', (bench.cx - x) / bench.scale)
      shell.input('h0', (bench.cy - y) / bench.scale)
    }
  },
  drop: () => {
    bench.held = false
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && target === null) target = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      target = makeTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { f: 15, d0: 30, h0: 4 })
      shell.setValue('f', 15)
      shell.setValue('d0', 30)
      shell.setValue('h0', 4)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  // Start from a real lens setup, so the sliders can always reach the target.
  for (let i = 0; i < 100; i++) {
    const f = 5 + Math.floor(Math.random() * 26)
    const d0 = 5 + Math.floor(Math.random() * 41)
    const d = (f * d0) / (d0 - f)
    if (d >= -30 && d <= 60) return Math.round(d * 2) / 2
  }
  return 30
}

function update(): void {
  const d = di()
  if (!Number.isFinite(d)) {
    shell.setEquation(`\\begin{gathered} \\dfrac{1}{f} = \\dfrac{1}{d_o} + \\dfrac{1}{d_i} \\\\ \\text{${L('object at the focal point:', 'वस्तु फोकस पर है:')}} \\\\ \\text{${L('rays emerge parallel', 'किरणें समांतर निकलती हैं')}} \\end{gathered}`)
  } else {
    const m = mag()
    const size = Math.abs(m) > 1.01 ? L('magnified', 'बड़ा') : Math.abs(m) < 0.99 ? L('reduced', 'छोटा') : L('same size', 'समान आकार')
    const type = `${d > 0 ? L('real', 'वास्तविक') : L('virtual', 'आभासी')}, ${m < 0 ? L('inverted', 'उल्टा') : L('upright', 'सीधा')}, ${size}`
    shell.setEquation(
      `\\begin{gathered} \\dfrac{1}{f} = \\dfrac{1}{d_o} + \\dfrac{1}{d_i} \\\\ d_i = ${d.toFixed(1)}\\ \\text{cm} \\qquad m = ${m.toFixed(2)} \\\\ \\text{${type}} \\end{gathered}`,
    )
  }
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(d - target) * 2)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
