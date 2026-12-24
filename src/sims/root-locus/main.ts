import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { limit, poles, response, ZERO, type Complex, type Plant } from '../../lib/locus'
import { SimShell } from '../../lib/shell'

const START = { plant: 'third' as Plant, gain: 4, a: 1, b: 4 }
const TOP_GAIN = 100
const SECONDS = 12
const state = { ...START }
let challenge = false
let target: number | null = null
let wave: number[] = []
let overshoot = 0
/** The poles for every gain on the slider: the paths they follow. */
let paths: { gain: number; roots: Complex[] }[] = []
let plane: Chart | null = null

const main = (roots: Complex[]) => roots.reduce((a, b) => (b.re > a.re + 1e-9 || (Math.abs(b.re - a.re) < 1e-9 && b.im > a.im) ? b : a))
const verdict = (): 'stable' | 'edge' | 'unstable' => {
  const { re } = main(poles(state))
  return Math.abs(re) < 0.004 ? 'edge' : re < 0 ? 'stable' : 'unstable'
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 62 : 32
  const [bw, bh] = narrow ? [w - 48, h * 0.42] : [w * 0.5 - 44, h - top - 44]
  plane = new Chart(ctx, { x: 34, y: top, w: bw, h: bh }, { x: [-13, 5], y: [-9, 9], xTicks: [-12, -8, -4, 0, 4], yTicks: [-8, -4, 0, 4, 8], xLabel: L('real part', 'वास्तविक भाग'), yLabel: L('imaginary part', 'काल्पनिक भाग') })
  // On the right of the upright line everything grows without end.
  ctx.fillStyle = 'rgba(248, 113, 113, 0.13)'
  ctx.fillRect(plane.toX(0), top, plane.toX(5) - plane.toX(0), bh)
  ctx.fillStyle = 'rgba(74, 222, 128, 0.07)'
  ctx.fillRect(plane.toX(-13), top, plane.toX(0) - plane.toX(-13), bh)
  plane.frame()
  const inside = ({ re, im }: Complex) => re >= -13 && re <= 5 && Math.abs(im) <= 9
  for (const { roots } of paths) for (const root of roots) if (inside(root)) plane.dot(root.re, root.im, 'rgba(76, 201, 240, 0.6)', 1.7)
  // Crosses: where the paths start when the gain is nothing.
  ctx.lineWidth = 2.5
  ctx.strokeStyle = '#f7b267'
  for (const re of [0, -state.a, ...(state.plant === 'second' ? [] : [-state.b])]) {
    const [x, y] = [plane.toX(re), plane.toY(0)]
    ctx.beginPath()
    ctx.moveTo(x - 6, y - 6)
    ctx.lineTo(x + 6, y + 6)
    ctx.moveTo(x + 6, y - 6)
    ctx.lineTo(x - 6, y + 6)
    ctx.stroke()
  }
  if (state.plant === 'zero') {
    ctx.beginPath()
    ctx.arc(plane.toX(-ZERO), plane.toY(0), 7, 0, Math.PI * 2)
    ctx.stroke()
  }
  const now = poles(state)
  const color = { stable: '#4ade80', edge: '#f7b267', unstable: '#f87171' }[verdict()]
  for (const root of now) if (inside(root)) plane.dot(root.re, root.im, color, 7)
  const held = main(now)
  if (inside(held)) handle(ctx, plane.toX(held.re), plane.toY(held.im), color)
  ctx.font = `600 ${narrow ? 11 : 13}px system-ui, sans-serif`
  ctx.fillStyle = 'rgba(74, 222, 128, 0.95)'
  ctx.fillText(L('dies out', 'शांत होता है'), plane.toX(-12.5), top + 17)
  ctx.fillStyle = 'rgba(248, 113, 113, 0.95)'
  ctx.textAlign = 'right'
  ctx.fillText(L('grows', 'बढ़ता है'), plane.toX(5) - 6, top + 17)
  ctx.textAlign = 'left'

  const x = narrow ? 34 : w * 0.5 + 40
  const y = narrow ? top + bh + 52 : top
  const chart = new Chart(ctx, { x, y, w: w - x - 14, h: h - y - (narrow ? 20 : 44) }, { x: [0, SECONDS], y: [-0.4, 2.4], xTicks: [0, 3, 6, 9, 12], yTicks: [0, 1, 2], xLabel: narrow ? undefined : L('time (s)', 'समय (s)') })
  chart.frame()
  chart.plot(() => 1, 'rgba(232, 238, 247, 0.6)', 1.5, [6, 5])
  chart.curve(wave.map((value, i) => [i / 100, value]), color, 3)
  ctx.fillStyle = color
  ctx.fillText({ stable: L('Output: settles at 1', 'आउटपुट: 1 पर ठहरता है'), edge: L('Output: swings for ever', 'आउटपुट: सदा झूलता है'), unstable: L('Output: runs away', 'आउटपुट: बेकाबू') }[verdict()], x, y - 9)
  if (challenge && target !== null) targetBadge(ctx, `${L('Overshoot', 'अतिलंघन')} ${target}%`, w)
}

const shell = new SimShell({
  title: t('title.root-locus'),
  subtitle: t('sub.root-locus'),
  selects: [
    {
      id: 'plant',
      label: L('System', 'तंत्र'),
      options: [
        { value: 'second', label: L('Two poles: 0 and −a', 'दो ध्रुव: 0 और −a') },
        { value: 'third', label: L('Three poles: 0, −a and −b', 'तीन ध्रुव: 0, −a और −b') },
        { value: 'zero', label: L('Three poles and a zero at −3', 'तीन ध्रुव और −3 पर एक शून्यक') },
      ],
      value: START.plant,
    },
  ],
  sliders: [
    { id: 'gain', label: L('Gain K', 'लब्धि K'), min: 0.5, max: TOP_GAIN, step: 0.5, value: START.gain },
    { id: 'a', label: L('Pole a', 'ध्रुव a'), min: 1, max: 4, step: 0.5, value: START.a },
    { id: 'b', label: L('Pole b', 'ध्रुव b'), min: 3, max: 10, step: 0.5, value: START.b },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.root-locus',
  dragHint: L('Drag the round pole along the blue path', 'गोल ध्रुव को नीले पथ पर खींचें'),
  onInput: (id, value) => {
    if (id === 'plant') state.plant = value as Plant
    else state[id as 'gain' | 'a' | 'b'] = Number(value)
    if (id !== 'gain') trace()
    update()
  },
  grab: (x, y) => {
    if (!plane) return null
    return poles(state).some(({ re, im }) => near(x, y, plane!.toX(re), plane!.toY(im), 24)) ? 'pole' : null
  },
  drag: (_, x, y) => {
    const away = ({ re, im }: Complex) => Math.hypot(plane!.toX(re) - x, plane!.toY(im) - y)
    let best = { gain: state.gain, far: Infinity }
    for (const { gain, roots } of paths) {
      const far = Math.min(...roots.map(away))
      if (far < best.far) best = { gain, far }
    }
    shell.input('gain', best.gain)
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['plant', 'gain', 'a', 'b'] as const) shell.setValue(key, START[key])
      trace()
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 5 * (1 + Math.floor(Math.random() * 9))
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function trace(): void {
  paths = Array.from({ length: TOP_GAIN * 2 }, (_, i) => (i + 1) / 2).map((gain) => ({ gain, roots: poles({ ...state, gain }) }))
}

function update(): void {
  wave = response(state, SECONDS)
  const which = verdict()
  overshoot = which === 'stable' ? Math.max(0, (Math.max(...response(state, 40, 0.02)) - 1) * 100) : 0
  const { re, im } = main(poles(state))
  const top = limit(state)
  const tidy = (value: number) => value.toFixed(2).replace(/^-0\.00$/, '0.00')
  shell.setEquation(
    `\\begin{gathered} s = ${tidy(re)}${im ? ` \\pm ${tidy(Math.abs(im))}j` : ''} \\\\ \\text{${{ stable: L('stable', 'स्थायी'), edge: L('on the edge', 'ठीक सीमा पर'), unstable: L('unstable', 'अस्थायी') }[which]}}${which === 'stable' ? `,\\ \\text{${L('overshoot', 'अतिलंघन')}} = ${overshoot.toFixed(0)}\\%` : ''} \\\\ ${Number.isFinite(top) ? `K_{max} = ab(a+b) = ${top}` : `\\text{${L('stable for every', 'हर मान पर स्थायी:')}}\\ K`} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(overshoot - target)
  shell.showScore(challenge && target !== null, which !== 'stable' ? 0 : off <= 1.5 ? 100 : Math.max(5, Math.round(88 - off * 2)))
  shell.requestDraw()
}

trace()
update()
