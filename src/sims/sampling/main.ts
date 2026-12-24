import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { Chart } from '../../lib/chart'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { alias, quantise } from '../../lib/signals'

const START = { signal: 2, rate: 16, bits: 4 }
const state = { ...START }
let challenge = false
let target: number | null = null

/** Exactly two samples for each wave always hit the same height, so nothing is left to hear. */
const heard = () => ((2 * state.signal) % state.rate ? alias(state.signal, state.rate) : 0)
const enough = () => state.rate > 2 * state.signal
const wave = (ms: number, kHz: number) => Math.sin(Math.PI * 2 * kHz * ms)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 66 : 34
  const gap = 52
  const each = (h - top - gap - 34) / 2
  const box = { x: 34, w: w - 48, h: each }
  const axis = { x: [0, 1] as [number, number], xTicks: [0, 0.25, 0.5, 0.75, 1], y: [-1.15, 1.15] as [number, number], yTicks: [-1, 0, 1] }
  const upper = new Chart(ctx, { ...box, y: top }, axis)
  const lower = new Chart(ctx, { ...box, y: top + each + gap }, { ...axis, xLabel: L('time (ms)', 'समय (ms)') })
  const samples = Array.from({ length: Math.floor(state.rate + 1e-9) + 1 }, (_, i) => i / state.rate).map((ms) => [ms, quantise(wave(ms, state.signal), state.bits)] as const)
  const points = Array.from({ length: 1201 }, (_, i) => i / 1200)

  upper.frame()
  upper.curve(points.map((ms) => [ms, wave(ms, state.signal)]), '#4cc9f0', 2.5)
  lower.frame()
  if (state.bits <= 4) for (let i = 0; i < 2 ** state.bits; i++) lower.plot(() => (i / (2 ** state.bits - 1)) * 2 - 1, 'rgba(167, 139, 250, 0.28)', 1)
  lower.curve(points.map((ms) => [ms, wave(ms, state.signal)]), 'rgba(76, 201, 240, 0.35)', 1.5)
  lower.curve(points.map((ms) => [ms, wave(ms, heard())]), enough() ? '#4ade80' : '#f87171', 3)
  for (const [ms, value] of samples) {
    for (const chart of [upper, lower]) {
      ctx.strokeStyle = 'rgba(247, 178, 103, 0.55)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(chart.toX(ms), chart.toY(0))
      ctx.lineTo(chart.toX(ms), chart.toY(value))
      ctx.stroke()
      chart.dot(ms, value, '#f7b267', state.rate > 30 && narrow ? 3 : 4.5)
    }
  }
  ctx.font = `600 ${narrow ? 12 : 14}px system-ui, sans-serif`
  ctx.fillStyle = '#4cc9f0'
  ctx.fillText(L(`Real wave: ${state.signal} kHz`, `असली तरंग: ${state.signal} kHz`), box.x + 4, top - 11)
  ctx.fillStyle = enough() ? '#4ade80' : '#f87171'
  const low = Number(Math.abs(heard()).toFixed(1))
  ctx.fillText(enough() ? L(`Rebuilt from the samples: ${low} kHz`, `नमूनों से दोबारा बनी: ${low} kHz`) : L(`Rebuilt wrongly: ${low} kHz`, `ग़लत बनी: ${low} kHz`), box.x + 4, top + each + gap - 11)
  if (challenge && target !== null) targetBadge(ctx, `${L('Make a false wave of', 'झूठी तरंग बनाएँ')} ${target} kHz`, w)
}

const shell = new SimShell({
  title: t('title.sampling'),
  subtitle: t('sub.sampling'),
  sliders: [
    { id: 'signal', label: L('Frequency of the wave', 'तरंग की आवृत्ति'), min: 1, max: 20, step: 1, value: START.signal, format: (v) => `${v} kHz` },
    { id: 'rate', label: L('Samples each millisecond', 'हर मिलीसेकंड में नमूने'), min: 3, max: 48, step: 1, value: START.rate, format: (v) => `${v} (${v} kHz)` },
    { id: 'bits', label: L('Bits for each sample', 'हर नमूने के लिए बिट'), min: 1, max: 8, step: 1, value: START.bits },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.sampling',
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['signal', 'rate', 'bits'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = 1 + Math.floor(Math.random() * 7)
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { signal, rate, bits } = state
  const low = Number(Math.abs(heard()).toFixed(1))
  shell.setEquation(
    `\\begin{gathered} f_s = ${rate} ${enough() ? '>' : '\\le'} 2f = ${2 * signal}\\ \\text{kHz} \\\\ \\text{${enough() ? L('rebuilt', 'दोबारा बनी') : L('false wave', 'झूठी तरंग')}} = ${low}\\ \\text{kHz} \\\\ 2^{${bits}} = ${2 ** bits}\\ \\text{${L('levels', 'स्तर')}} \\\\ ${rate} \\times ${bits} = ${rate * bits}\\ \\text{kbit/s} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(low - target)
  shell.showScore(challenge && target !== null, enough() ? 0 : off === 0 ? 100 : Math.max(5, 88 - off * 10))
  shell.requestDraw()
}

update()
