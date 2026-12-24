import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { supply: 'ac', v1: 230, n1: 460, n2: 24, load: 6, efficiency: 95 }
const state = { ...START }
let challenge = false
let target: number | null = null
let time = 0
let lastTime = 0

const working = () => state.supply === 'ac'
const v2 = () => (working() ? (state.v1 * state.n2) / state.n1 : 0)
const i2 = () => v2() / state.load
const p2 = () => v2() * i2()
const p1 = () => (p2() * 100) / state.efficiency
const i1 = () => p1() / state.v1
const tidy = (value: number) => String(Number(value.toPrecision(3)))

/** The coil has one drawn turn for every so many real ones. */
function coil(ctx: CanvasRenderingContext2D, x: number, y: number, wide: number, tall: number, turns: number, color: string): void {
  const shown = Math.max(2, Math.min(22, Math.round(turns / 40)))
  ctx.strokeStyle = color
  ctx.lineWidth = Math.min(5, (tall / shown) * 0.5)
  for (let i = 0; i < shown; i++) {
    const py = y + ((i + 0.5) / shown) * tall
    ctx.beginPath()
    ctx.moveTo(x - 7, py + 3)
    ctx.lineTo(x + wide + 7, py - 3)
    ctx.stroke()
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const size = Math.min(w * 0.46, h * 0.5)
  const x = (w - size) / 2
  const y = challenge ? h * 0.2 : h * 0.15
  const thick = size * 0.17
  const now = working() ? Math.sin(time * Math.PI * 2) : 1

  // Iron core, with the changing magnetic field going round in it.
  ctx.fillStyle = 'rgba(160, 190, 230, 0.22)'
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.rect(x, y, size, size)
  ctx.rect(x + thick, y + thick, size - 2 * thick, size - 2 * thick)
  ctx.fill('evenodd')
  ctx.stroke()
  const inner = thick / 2
  ctx.strokeStyle = `rgba(167, 139, 250, ${0.25 + Math.abs(now) * 0.7})`
  ctx.lineWidth = 2 + Math.abs(now) * 5
  ctx.strokeRect(x + inner, y + inner, size - thick, size - thick)
  const head = (px: number, py: number, dir: number) => {
    ctx.fillStyle = `rgba(167, 139, 250, ${0.25 + Math.abs(now) * 0.7})`
    ctx.beginPath()
    ctx.moveTo(px + dir * 11, py)
    ctx.lineTo(px - dir * 7, py - 9)
    ctx.lineTo(px - dir * 7, py + 9)
    ctx.closePath()
    ctx.fill()
  }
  if (Math.abs(now) > 0.1) {
    head(x + size / 2, y + inner, Math.sign(now))
    head(x + size / 2, y + size - inner, -Math.sign(now))
  }
  const tall = size - 2 * thick - 12
  coil(ctx, x, y + thick + 6, thick, tall, state.n1, '#4cc9f0')
  coil(ctx, x + size - thick, y + thick + 6, thick, tall, state.n2, '#f7b267')

  // Wires to the supply and to the load.
  const wires = (from: number, to: number, color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    ctx.beginPath()
    for (const py of [y + thick + 6, y + size - thick - 6]) {
      ctx.moveTo(from, py)
      ctx.lineTo(to, py)
      ctx.lineTo(to, y + size / 2 + (py < y + size / 2 ? -20 : 20))
    }
    ctx.stroke()
  }
  const [far, near] = [Math.max(26, x - size * 0.32), Math.min(w - 26, x + size * 1.32)]
  wires(x - 7, far, '#4cc9f0')
  wires(x + size + 7, near, '#f7b267')
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(far, y + size / 2, 20, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  if (working()) for (let i = -12; i <= 12; i++) ctx.lineTo(far + i, y + size / 2 - Math.sin((i / 12) * Math.PI) * 7)
  else {
    ctx.moveTo(far - 10, y + size / 2)
    ctx.lineTo(far + 10, y + size / 2)
  }
  ctx.stroke()
  // The lamp glows with the power it gets.
  const glow = Math.min(1, Math.sqrt(p2() / 60)) * (working() ? 0.75 + 0.25 * now * now : 0)
  ctx.fillStyle = `rgba(255, 210, 63, ${glow})`
  ctx.beginPath()
  ctx.arc(near, y + size / 2, 20, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.textAlign = 'center'
  const font = narrow ? 12 : 16
  const lines = (cx: number, color: string, words: string[]) =>
    words.forEach((line, i) => {
      ctx.fillStyle = color
      ctx.font = `${i ? 600 : 700} ${font}px system-ui, sans-serif`
      const half = ctx.measureText(line).width / 2 + 5
      ctx.fillText(line, Math.max(half, Math.min(w - half, cx)), y + size + font + 10 + i * (font + 6))
    })
  lines(x * 0.62 + size * 0.1, '#4cc9f0', [`${L('Primary', 'प्राथमिक')}: ${state.n1} ${L('turns', 'फेरे')}`, `${state.v1} V`, `${tidy(i1())} A`, `${tidy(p1())} W`])
  lines(w - (x * 0.62 + size * 0.1), '#f7b267', [`${L('Secondary', 'द्वितीयक')}: ${state.n2} ${L('turns', 'फेरे')}`, `${tidy(v2())} V`, `${tidy(i2())} A`, `${tidy(p2())} W`])
  if (!working()) {
    ctx.fillStyle = '#f87171'
    ctx.font = `700 ${font}px system-ui, sans-serif`
    ctx.fillText(L('steady field: no output', 'स्थिर क्षेत्र: आउटपुट नहीं'), w / 2, y - 12)
  }
  ctx.textAlign = 'left'
  if (challenge && target !== null) targetBadge(ctx, `${L('Output', 'आउटपुट')} ${target} V`, w)
}

function tick(stamp: number): void {
  time = (time + Math.min(0.05, (stamp - (lastTime || stamp)) / 1000) * 0.6) % 1
  lastTime = stamp
  shell.requestDraw()
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.transformer'),
  subtitle: t('sub.transformer'),
  selects: [
    {
      id: 'supply',
      label: L('Supply', 'आपूर्ति'),
      options: [
        { value: 'ac', label: L('AC (changing)', 'AC (बदलती हुई)') },
        { value: 'dc', label: L('DC (steady)', 'DC (स्थिर)') },
      ],
      value: START.supply,
    },
  ],
  sliders: [
    { id: 'v1', label: L('Supply voltage', 'आपूर्ति विभवांतर'), min: 10, max: 400, step: 10, value: START.v1, format: (v) => `${v} V` },
    { id: 'n1', label: L('Primary turns', 'प्राथमिक फेरे'), min: 20, max: 1000, step: 10, value: START.n1 },
    { id: 'n2', label: L('Secondary turns', 'द्वितीयक फेरे'), min: 4, max: 1000, step: 4, value: START.n2 },
    { id: 'load', label: L('Load', 'भार'), min: 2, max: 200, step: 2, value: START.load, format: (v) => `${v} Ω` },
    { id: 'efficiency', label: L('Efficiency', 'दक्षता'), min: 70, max: 100, step: 1, value: START.efficiency, format: (v) => `${v} %` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.transformer',
  onInput: (id, value) => {
    if (id === 'supply') state.supply = String(value)
    else state[id as 'v1' | 'n1' | 'n2' | 'load' | 'efficiency'] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['supply', 'v1', 'n1', 'n2', 'load', 'efficiency'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = [5, 9, 19, 24, 36, 48, 110, 400][Math.floor(Math.random() * 8)]
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  shell.setEquation(
    working()
      ? `\\begin{gathered} \\dfrac{V_2}{V_1} = \\dfrac{N_2}{N_1} = \\dfrac{${state.n2}}{${state.n1}} \\\\ V_2 = ${tidy(v2())}\\ \\text{V} \\qquad I_2 = ${tidy(i2())}\\ \\text{A} \\\\ I_1 = ${tidy(i1())}\\ \\text{A} \\end{gathered}`
      : `\\begin{gathered} V_2 = 0\\ \\text{V} \\\\ \\text{${L('A steady field induces nothing', 'स्थिर क्षेत्र से कुछ प्रेरित नहीं होता')}} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(v2() - target) / target
  shell.showScore(challenge && target !== null, off < 0.03 ? 100 : Math.max(0, Math.round(88 - off * 90)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
