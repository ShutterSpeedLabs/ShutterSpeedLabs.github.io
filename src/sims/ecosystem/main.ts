import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t } from '../../lib/i18n'

const state = { a: 0.8, b: 0.05, c: 0.5, d: 0.02 }
let rabbits = 40
let foxes = 10
let time = 0
let lastTime = 0
let lastEq = 0
let playing = true
let avgRabbits = 40
let avgFoxes = 10
const history: { t: number; r: number; f: number }[] = []

let challenge = false
let target: number | null = null

function step(dt: number): void {
  // These equations trace closed loops. Plain Euler steps spiral outwards until every animal
  // dies, so take leapfrog steps on ln R and ln F, which keep the cycle the same size.
  const sub = 24
  const h = (dt * 6) / sub
  for (let i = 0; i < sub; i++) {
    foxes *= Math.exp((h / 2) * (state.d * rabbits - state.c))
    rabbits = Math.max(1e-6, rabbits * Math.exp(h * (state.a - state.b * foxes)))
    foxes = Math.max(1e-6, foxes * Math.exp((h / 2) * (state.d * rabbits - state.c)))
  }
  avgRabbits += (rabbits - avgRabbits) * 0.004
  avgFoxes += (foxes - avgFoxes) * 0.004
  history.push({ t: time, r: rabbits, f: foxes })
  if (history.length > 500) history.shift()
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const fieldH = h * 0.5
  const fw = w - 60
  const fh = fieldH - 30
  const fx = 30
  const fy = 20

  ctx.fillStyle = 'rgba(10, 18, 32, 0.7)'
  ctx.fillRect(fx, fy, fw, fh)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.25)'
  ctx.strokeRect(fx + 0.5, fy + 0.5, fw - 1, fh - 1)

  const rabbitDots = Math.min(140, Math.round(rabbits))
  for (let i = 0; i < rabbitDots; i++) {
    const px = fx + 14 + ((i * 47) % Math.max(1, fw - 28))
    const py = fy + 14 + ((i * 89) % Math.max(1, fh - 28))
    ctx.beginPath()
    ctx.arc(px, py, 4, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(74, 222, 128, 0.85)'
    ctx.fill()
  }
  const foxDots = Math.min(80, Math.round(foxes))
  for (let i = 0; i < foxDots; i++) {
    const px = fx + 14 + ((i * 73 + 20) % Math.max(1, fw - 28))
    const py = fy + 14 + ((i * 37 + 40) % Math.max(1, fh - 28))
    ctx.beginPath()
    ctx.arc(px, py, 5, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
    ctx.fill()
  }

  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(74, 222, 128, 0.95)'
  ctx.fillText(`${t('eco.rabbits')}: ${Math.round(rabbits)}`, fx + 6, fy - 6)
  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.fillText(`${t('eco.foxes')}: ${Math.round(foxes)}`, fx + 160, fy - 6)

  const gx = 46
  const gy = h * 0.56
  const gw = w - 80
  const gh = h * 0.34
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.3)'
  ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1)
  if (history.length > 1) {
    const max = Math.max(60, ...history.map((p) => Math.max(p.r, p.f)))
    const t0 = history[0].t
    const t1 = Math.max(history[history.length - 1].t, t0 + 1)
    const toX = (tt: number) => gx + ((tt - t0) / (t1 - t0)) * gw
    const toY = (v: number) => gy + gh - (v / max) * gh
    const line = (fn: (p: { t: number; r: number; f: number }) => number, color: string) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      history.forEach((p, i) => (i === 0 ? ctx.moveTo(toX(p.t), toY(fn(p))) : ctx.lineTo(toX(p.t), toY(fn(p)))))
      ctx.stroke()
    }
    line((p) => p.r, 'rgba(74, 222, 128, 0.9)')
    line((p) => p.f, 'rgba(247, 178, 103, 0.9)')
  }
  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(t('eco.populations'), gx, gy - 8)

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 250, 10, 236, 28, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('eco.target')} ${target}`, w - 240, 28)
  }
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  if (playing) {
    time += dt
    step(dt)
    shell.requestDraw()
    if (now - lastEq > 150) {
      update()
      lastEq = now
    }
  }
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.ecosystem'),
  subtitle: t('sub.ecosystem'),
  sliders: [
    { id: 'a', label: t('eco.a'), min: 0.2, max: 1.6, step: 0.1, value: state.a, format: (v) => v.toFixed(1) },
    { id: 'b', label: t('eco.b'), min: 0.01, max: 0.1, step: 0.01, value: state.b, format: (v) => v.toFixed(2) },
    { id: 'c', label: t('eco.c'), min: 0.1, max: 1.2, step: 0.1, value: state.c, format: (v) => v.toFixed(1) },
    { id: 'd', label: t('eco.d'), min: 0.005, max: 0.05, step: 0.005, value: state.d, format: (v) => v.toFixed(3) },
  ],
  buttons: [
    { id: 'play', label: t('fourier.pause'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.ecosystem',
  onInput: (id, value) => {
    if (id === 'a' || id === 'b' || id === 'c' || id === 'd') state[id] = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'play') {
      playing = !playing
      shell.setButtonLabel('play', playing ? t('fourier.pause') : t('fourier.play'))
    }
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
      target = null
      Object.assign(state, { a: 0.8, b: 0.05, c: 0.5, d: 0.02 })
      rabbits = 40
      foxes = 10
      avgRabbits = 40
      avgFoxes = 10
      history.length = 0
      time = 0
      for (const key of ['a', 'b', 'c', 'd'] as const) shell.setValue(key, state[key])
      shell.setButtonLabel('challenge', t('shell.challenge'))
      playing = true
      shell.setButtonLabel('play', t('fourier.pause'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return 20 + Math.floor(Math.random() * 61)
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} \\dot R = aR - bRF \\\\ \\dot F = -cF + dRF \\\\ R = ${rabbits.toFixed(0)} \\quad F = ${foxes.toFixed(0)} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    // The running average swings at first; c / d is where it ends up.
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(avgRabbits - target))), Math.abs(state.c / state.d - target) <= 10)
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
