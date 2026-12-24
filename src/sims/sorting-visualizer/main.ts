import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

type Algo = 'bubble' | 'selection' | 'insertion'

interface Frame {
  a: number[]
  hi: number[]
  comparisons: number
  swaps: number
  done: boolean
}

const state = { algo: 'bubble' as Algo, size: 10, speed: 2 }
let base: number[] = []
let frames: Frame[] = []
let index = 0
let playing = true
let acc = 0
let lastTime = 0
let challenge = false

function randomArray(size: number): number[] {
  return Array.from({ length: size }, () => 5 + Math.floor(Math.random() * 95))
}

function buildFrames(algo: Algo, input: number[]): Frame[] {
  const a = [...input]
  const out: Frame[] = [{ a: [...a], hi: [], comparisons: 0, swaps: 0, done: false }]
  let comparisons = 0
  let swaps = 0
  const push = (hi: number[]) =>
    out.push({ a: [...a], hi, comparisons, swaps, done: false })

  if (algo === 'bubble') {
    for (let i = 0; i < a.length - 1; i++) {
      for (let j = 0; j < a.length - 1 - i; j++) {
        comparisons++
        push([j, j + 1])
        if (a[j] > a[j + 1]) {
          ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
          swaps++
          push([j, j + 1])
        }
      }
    }
  } else if (algo === 'selection') {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i
      for (let j = i + 1; j < a.length; j++) {
        comparisons++
        push([min, j])
        if (a[j] < a[min]) min = j
      }
      if (min !== i) {
        ;[a[i], a[min]] = [a[min], a[i]]
        swaps++
        push([i, min])
      }
    }
  } else {
    for (let i = 1; i < a.length; i++) {
      let j = i
      while (j > 0) {
        comparisons++
        push([j - 1, j])
        if (a[j - 1] > a[j]) {
          ;[a[j - 1], a[j]] = [a[j], a[j - 1]]
          swaps++
          push([j - 1, j])
          j--
        } else break
      }
    }
  }
  out.push({ a: [...a], hi: [], comparisons, swaps, done: true })
  return out
}

function rebuild(): void {
  frames = buildFrames(state.algo, base)
  index = 0
  acc = 0
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const frame = frames[Math.min(index, frames.length - 1)]
  if (!frame) return
  const n = frame.a.length
  const gap = 6
  const barW = Math.max(4, (w - 80 - gap * (n - 1)) / n)
  const x0 = 40
  const maxH = h * 0.62
  const y0 = h * 0.7
  const max = Math.max(...frame.a, 1)

  frame.a.forEach((value, i) => {
    const bh = (value / max) * maxH
    const x = x0 + i * (barW + gap)
    const y = y0 - bh
    const highlighted = frame.hi.includes(i)
    ctx.fillStyle = frame.done
      ? 'rgba(74, 222, 128, 0.8)'
      : highlighted
        ? '#4cc9f0'
        : 'rgba(124, 92, 255, 0.55)'
    ctx.beginPath()
    ctx.roundRect(x, y, barW, bh, Math.min(6, barW / 2))
    ctx.fill()
  })

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`${L('comparisons', 'तुलनाएँ')} = ${frame.comparisons}    ${L('swaps', 'अदला-बदली')} = ${frame.swaps}    n = ${n}`, x0, h - 18)

  if (challenge) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 260, 14, 246, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(t('sort.goal'), w - 250, 33)
  }
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  if (playing && index < frames.length - 1) {
    acc += dt
    const step = 0.35 / state.speed
    const before = index
    while (acc >= step && index < frames.length - 1) {
      acc -= step
      index++
    }
    if (index !== before) update()
  }
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.sorting-visualizer'),
  subtitle: t('sub.sorting-visualizer'),
  sliders: [
    { id: 'size', label: t('sort.size'), min: 5, max: 20, step: 1, value: state.size, format: (v) => String(Math.round(v)) },
    { id: 'speed', label: t('sort.speed'), min: 0.5, max: 4, step: 0.5, value: state.speed, format: (v) => v.toFixed(1) },
  ],
  selects: [
    {
      id: 'algo',
      label: t('sort.algo'),
      options: [
        { value: 'bubble', label: t('sort.bubble') },
        { value: 'selection', label: t('sort.selection') },
        { value: 'insertion', label: t('sort.insertion') },
      ],
      value: state.algo,
    },
  ],
  buttons: [
    { id: 'play', label: t('sort.pause'), primary: true },
    { id: 'shuffle', label: t('sort.shuffle') },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.sorting',
  onInput: (id, value) => {
    if (id === 'algo') state.algo = value as Algo
    else if (id === 'size') {
      state.size = Number(value)
      base = randomArray(state.size)
    } else if (id === 'speed') {
      // A new speed applies to the sort in progress; only a new list or algorithm restarts it.
      state.speed = Number(value)
      return
    }
    rebuild()
    update()
  },
  onButton: (id) => {
    if (id === 'play') {
      playing = !playing
      shell.setButtonLabel('play', playing ? t('sort.pause') : t('sort.play'))
    }
    if (id === 'shuffle') {
      base = randomArray(state.size)
      rebuild()
    }
    if (id === 'challenge') {
      challenge = !challenge
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      base = randomArray(state.size)
      rebuild()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { algo: 'bubble', size: 10, speed: 2 })
      base = randomArray(10)
      rebuild()
      shell.setValue('algo', 'bubble')
      shell.setValue('size', 10)
      shell.setValue('speed', 2)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

base = randomArray(state.size)
rebuild()

function comparisonsFor(algo: Algo): number {
  const list = buildFrames(algo, base)
  return list[list.length - 1].comparisons
}

function update(): void {
  const frame = frames[Math.min(index, frames.length - 1)]
  shell.setEquation(
    `\\begin{gathered} \\text{${t(`sort.${state.algo}`)}} \\\\ \\text{${L('comparisons', 'तुलनाएँ')}} = ${frame?.comparisons ?? 0} \\qquad \\text{${L('swaps', 'अदला-बदली')}} = ${frame?.swaps ?? 0} \\end{gathered}`,
  )
  if (challenge) {
    const chosen = comparisonsFor(state.algo)
    const best = Math.min(comparisonsFor('bubble'), comparisonsFor('selection'), comparisonsFor('insertion'))
    shell.showScore(true, Math.max(0, Math.round((best / Math.max(1, chosen)) * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
