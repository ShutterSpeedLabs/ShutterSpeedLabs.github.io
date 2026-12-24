import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

type Mode = 'reflex' | 'thought' | 'test'
const START = { mode: 'reflex' as Mode, distance: 0.8, speed: 60 }
/** Milliseconds that do not depend on the length of the nerve: gaps between nerve cells, sensing and muscle, thinking. */
const GAPS = 3
const ENDS = 25
const THINKING = 130
/** From the spinal cord up to the brain, in metres. */
const NECK = 0.3
/** The picture runs this many times slower than life. */
const SLOW = 25
const TRIES = 3
const state = { ...START }
let challenge = false
let playing = true
let clock = 0
let lastTime = 0
/** The reaction test: waiting for the start, waiting for green, or green. */
let step: 'idle' | 'wait' | 'go' | 'early' | 'done' = 'idle'
let since = 0
let delay = 0
let results: number[] = []

const path = () => state.distance + (state.mode === 'thought' ? NECK : 0)
const travel = () => ((2 * path()) / state.speed) * 1000
const total = () => travel() + GAPS + ENDS + (state.mode === 'thought' ? THINKING : 0)
const recent = () => results.slice(-TRIES)
const mean = () => (results.length ? recent().reduce((a, b) => a + b, 0) / recent().length : 0)
/** A ruler falls this far, in cm, while you react. */
const ruler = (ms: number) => 0.5 * 981 * (ms / 1000) ** 2

const PALE = 'rgba(232, 238, 247, 0.95)'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'
const GREEN = '#4ade80'
type Point = [number, number]

function drawPath(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const narrow = w < 560
  const thinking = state.mode === 'thought'
  const hand: Point = [w * 0.15, h * 0.62]
  const cord: Point = [w * 0.74, h * 0.52]
  const brain: Point = [w * 0.74, h * 0.17]
  const muscle: Point = [w * 0.38, h * 0.76]
  const size = narrow ? 11 : 14

  // Arm, spine and brain.
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.2)'
  ctx.lineCap = 'round'
  ctx.lineWidth = h * 0.13
  ctx.beginPath()
  ctx.moveTo(hand[0] + 14, hand[1] + 14)
  ctx.lineTo(w * 0.42, h * 0.72)
  ctx.lineTo(cord[0] - 40, cord[1] + 12)
  ctx.stroke()
  ctx.lineCap = 'butt'
  ctx.fillStyle = 'rgba(167, 139, 250, 0.28)'
  ctx.beginPath()
  ctx.roundRect(cord[0] - 26, h * 0.26, 52, h * 0.52, 22)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(brain[0], brain[1], w * 0.105, h * 0.115, 0, 0, Math.PI * 2)
  ctx.fillStyle = thinking ? 'rgba(244, 114, 182, 0.45)' : 'rgba(244, 114, 182, 0.18)'
  ctx.fill()
  ctx.fillStyle = 'rgba(248, 113, 113, 0.45)'
  ctx.beginPath()
  ctx.ellipse(muscle[0], muscle[1] - 4, w * 0.075, h * 0.035, -0.12, 0, Math.PI * 2)
  ctx.fill()
  // A candle under the hand.
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.fillRect(hand[0] - 26, hand[1] + 38, 13, h * 0.16)
  ctx.fillStyle = ORANGE
  ctx.beginPath()
  ctx.ellipse(hand[0] - 19.5, hand[1] + 24, 6, 14 + Math.sin(clock * 12) * 1.5, 0, 0, Math.PI * 2)
  ctx.fill()

  const inwards: Point[] = [hand, [w * 0.44, h * 0.6], [cord[0], cord[1] - 12]]
  const outwards: Point[] = [[cord[0], cord[1] + 14], [w * 0.52, h * 0.72], muscle]
  const up: Point[] = [[cord[0] - 8, cord[1] - 12], [brain[0] - 8, brain[1] + 12]]
  const down: Point[] = [[brain[0] + 8, brain[1] + 12], [cord[0] + 8, cord[1] + 14]]
  const line = (points: Point[], color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.stroke()
  }
  line(inwards, BLUE)
  line(outwards, ORANGE)
  if (thinking) {
    line(up, BLUE)
    line(down, ORANGE)
  } else line([[cord[0], cord[1] - 12], [cord[0], cord[1] + 14]], GREEN)

  // The signal, slowed down. Each part gets the time it really takes.
  const share = (metres: number) => (metres / state.speed) * 1000
  const legs: [Point[], number][] = thinking
    ? [[[hand], ENDS / 2], [inwards, share(state.distance)], [up, share(NECK)], [[brain], THINKING + GAPS], [down, share(NECK)], [outwards, share(state.distance)], [[muscle], ENDS / 2]]
    : [[[hand], ENDS / 2], [inwards, share(state.distance)], [[cord], GAPS], [outwards, share(state.distance)], [[muscle], ENDS / 2]]
  let left = ((clock * 1000) / SLOW) % (total() + 40)
  const passed = Math.min(total(), left)
  let at: Point | null = null
  for (const [points, ms] of legs) {
    if (left > ms) {
      left -= ms
      continue
    }
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
    let far = (left / ms) * lengths.reduce((a, b) => a + b, 0)
    at = points[0]
    for (let i = 0; i < lengths.length; i++) {
      if (far <= lengths[i] || i === lengths.length - 1) {
        const s = far / lengths[i]
        at = [points[i][0] + (points[i + 1][0] - points[i][0]) * s, points[i][1] + (points[i + 1][1] - points[i][1]) * s]
        break
      }
      far -= lengths[i]
    }
    break
  }
  for (const [x, y] of [hand, muscle]) {
    ctx.fillStyle = PALE
    ctx.beginPath()
    ctx.arc(x, y, 6, 0, Math.PI * 2)
    ctx.fill()
  }
  if (at) {
    ctx.fillStyle = 'rgba(255, 230, 120, 0.35)'
    ctx.beginPath()
    ctx.arc(at[0], at[1], 17, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffe678'
    ctx.beginPath()
    ctx.arc(at[0], at[1], 8, 0, Math.PI * 2)
    ctx.fill()
  } else write(ctx, L('the hand pulls back!', 'हाथ पीछे हटता है!'), hand[0] + 26, hand[1] - h * 0.13, GREEN, { size: size + 2, width: w })

  write(ctx, L('receptor', 'ग्राही'), hand[0], hand[1] - 14, PALE, { size, align: 'center', width: w })
  write(ctx, L('sensory nerve', 'संवेदी तंत्रिका'), w * 0.45, h * 0.55, BLUE, { size, align: 'center' })
  write(ctx, L('motor nerve', 'प्रेरक तंत्रिका'), w * 0.6, h * 0.76, ORANGE, { size, align: 'center' })
  write(ctx, L('muscle', 'पेशी'), muscle[0], muscle[1] + h * 0.09, PALE, { size, align: 'center' })
  write(ctx, L('spinal cord', 'मेरुरज्जु'), cord[0] + 34, cord[1] + 6, 'rgba(167, 139, 250, 0.95)', { size, width: w })
  write(ctx, L('brain', 'मस्तिष्क'), brain[0], brain[1] - h * 0.02, PALE, { size, align: 'center' })
  write(ctx, `${passed.toFixed(0)} ms`, 14, 34, '#ffe678', { size: narrow ? 20 : 28, weight: 700 })
  write(ctx, L(`${SLOW} times slower than life`, `असली से ${SLOW} गुना धीमा`), 14, 54, 'rgba(160, 190, 230, 0.9)', { size: 12 })
}

function drawTest(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const color = { idle: 'rgba(160, 190, 230, 0.14)', wait: 'rgba(248, 113, 113, 0.32)', go: 'rgba(74, 222, 128, 0.75)', early: 'rgba(247, 178, 103, 0.35)', done: 'rgba(76, 201, 240, 0.22)' }[step]
  const box = { x: 14, y: challenge ? 54 : 14, w: w - 28, h: h * 0.56 - (challenge ? 40 : 0) }
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(box.x, box.y, box.w, box.h, 16)
  ctx.fill()
  const words = {
    idle: L('Tap here to start', 'आरंभ के लिए यहाँ छुएँ'),
    wait: L('Wait for green…', 'हरे रंग की प्रतीक्षा करें…'),
    go: L('NOW! Tap!', 'अब! छुएँ!'),
    early: L('Too early! Tap to try again', 'बहुत जल्दी! फिर छुएँ'),
    done: `${results.at(-1)?.toFixed(0)} ms`,
  }[step]
  const middle = box.y + box.h / 2
  write(ctx, words, w / 2, middle + 8, step === 'go' ? '#07111f' : PALE, { size: step === 'done' ? 44 : w < 560 ? 19 : 26, align: 'center', weight: 700, width: w })
  if (step === 'done') write(ctx, L('Tap for the next try', 'अगली कोशिश के लिए छुएँ'), w / 2, middle + 44, PALE, { size: 14, align: 'center' })
  // The latest tries as bars.
  const list = results.slice(-6)
  const [top, tall] = [box.y + box.h + 34, h - box.y - box.h - 62]
  list.forEach((ms, i) => {
    const x = 24 + (i * (w - 48)) / 6
    const high = Math.min(1, ms / 600) * tall
    ctx.fillStyle = i >= list.length - TRIES ? BLUE : 'rgba(76, 201, 240, 0.35)'
    ctx.fillRect(x, top + tall - high, (w - 48) / 6 - 10, high)
    write(ctx, `${ms.toFixed(0)}`, x + ((w - 48) / 6 - 10) / 2, top + tall - high - 6, PALE, { size: 12, align: 'center' })
  })
  if (results.length) write(ctx, L(`mean of the last ${recent().length}: ${mean().toFixed(0)} ms`, `पिछले ${recent().length} का औसत: ${mean().toFixed(0)} ms`), w / 2, h - 10, GREEN, { size: 14, align: 'center' })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  if (state.mode === 'test') drawTest(ctx, w, h)
  else drawPath(ctx, w, h)
  if (challenge) targetBadge(ctx, L(`${TRIES} tries with a mean under 350 ms`, `${TRIES} कोशिशें, औसत 350 ms से कम`), w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (state.mode !== 'test') {
    if (playing) clock += dt
    shell.requestDraw()
  } else if (step === 'wait' && performance.now() - since > delay) {
    step = 'go'
    since = performance.now()
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

/** One tap in the reaction test. */
function tap(): void {
  shell.countAsTry()
  if (step === 'go') {
    results.push(performance.now() - since)
    step = 'done'
  } else if (step === 'wait') step = 'early'
  else {
    step = 'wait'
    since = performance.now()
    delay = 1200 + Math.random() * 2600
  }
  update()
}

const shell = new SimShell({
  title: t('title.reflex'),
  subtitle: t('sub.reflex'),
  selects: [
    {
      id: 'mode',
      label: L('What to look at', 'क्या देखना है'),
      options: [
        { value: 'reflex', label: L('Reflex: through the spinal cord', 'प्रतिवर्त: मेरुरज्जु से') },
        { value: 'thought', label: L('Decision: through the brain', 'निर्णय: मस्तिष्क से') },
        { value: 'test', label: L('Test my own reaction time', 'मेरा अपना प्रतिक्रिया समय मापें') },
      ],
      value: START.mode,
    },
  ],
  sliders: [
    { id: 'distance', label: L('From the hand to the spine', 'हाथ से रीढ़ तक'), min: 0.2, max: 1.2, step: 0.1, value: START.distance, format: (v) => `${v.toFixed(1)} m` },
    { id: 'speed', label: L('Speed of the nerve signal', 'तंत्रिका संकेत की चाल'), min: 10, max: 120, step: 5, value: START.speed, format: (v) => `${v} m/s` },
  ],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.reflex',
  dragHint: L('In the test: tap the picture, or press the space bar', 'परीक्षण में: चित्र को छुएँ या स्पेस बार दबाएँ'),
  onInput: (id, value) => {
    if (id === 'mode') {
      state.mode = value as Mode
      step = 'idle'
      clock = 0
      // The challenge is the reaction test.
      if (state.mode !== 'test') challenge = false
    } else state[id as 'distance' | 'speed'] = Number(value)
    update()
  },
  grab: () => (state.mode === 'test' ? 'panel' : null),
  drag: (_, _x, _y, start) => {
    if (start) tap()
  },
  onButton: (id) => {
    if (id === 'run') {
      if (state.mode === 'test') return tap()
      playing = !playing
    } else {
      challenge = id === 'challenge' && !challenge
      results = []
      step = 'idle'
      if (id === 'reset') {
        playing = true
        clock = 0
        Object.assign(state, START)
        for (const key of ['mode', 'distance', 'speed'] as const) shell.setValue(key, START[key])
      } else if (challenge) {
        state.mode = 'test'
        shell.setValue('mode', 'test')
      }
    }
    update()
  },
  draw,
})

addEventListener('keydown', (event) => {
  const elsewhere = event.target instanceof HTMLElement && event.target.closest('input, select, textarea, button, a, summary')
  if (state.mode !== 'test' || event.key !== ' ' || event.repeat || elsewhere) return
  event.preventDefault()
  tap()
})

function update(): void {
  const testing = state.mode === 'test'
  shell.setButtonLabel('run', testing ? L('Tap', 'छुएँ') : playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const latest = results.at(-1)
  const word = (en: string, hi: string) => `\\text{${L(en, hi)}}`
  if (testing) {
    shell.setEquation(
      latest === undefined
        ? `\\begin{gathered} d = \\tfrac12 g t^2 \\\\ ${word('how far a ruler falls meanwhile', 'इतने में पैमाना कितना गिरता है')} \\end{gathered}`
        : `\\begin{gathered} t = ${latest.toFixed(0)}\\ \\text{ms} \\\\ ${word('a ruler falls', 'पैमाना गिरता है')}\\ d = \\tfrac12 g t^2 = ${ruler(latest).toFixed(1)}\\ \\text{cm} \\end{gathered}`,
    )
  } else {
    shell.setEquation(
      `\\begin{gathered} ${word('in the nerves', 'तंत्रिकाओं में')}: \\dfrac{2 \\times ${path().toFixed(1)}}{${state.speed}} = ${travel().toFixed(1)}\\ \\text{ms} \\\\ ${word('everything else', 'बाकी सब')}: ${(total() - travel()).toFixed(0)}\\ \\text{ms} \\\\ ${word('together', 'कुल')}: ${total().toFixed(0)}\\ \\text{ms} \\end{gathered}`,
    )
  }
  const enough = results.length >= TRIES
  // 300 ms and less is full marks, 350 ms still passes.
  const points = results.length ? 100 - Math.max(0, mean() - 300) / 5 : 0
  shell.showScore(challenge, enough ? Math.max(0, Math.round(points)) : Math.min(60, results.length * 30))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
