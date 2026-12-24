import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

type WaveKey = 'square' | 'saw' | 'triangle'

const state = { wave: 'square' as WaveKey, n: 5 }
let time = 0
let lastTime = 0
let playing = true
let challenge = false

function harmonics(wave: WaveKey, n: number): { k: number; amp: number }[] {
  const out: { k: number; amp: number }[] = []
  for (let k = 1; k <= n; k++) {
    if ((wave === 'square' || wave === 'triangle') && k % 2 === 0) continue
    let amp: number
    if (wave === 'square') amp = 4 / (Math.PI * k)
    else if (wave === 'saw') amp = (2 / (Math.PI * k)) * (k % 2 === 1 ? 1 : -1)
    else amp = (8 / (Math.PI * Math.PI * k * k)) * (Math.floor((k - 1) / 2) % 2 === 0 ? 1 : -1)
    out.push({ k, amp })
  }
  return out
}

function target(t: number): number {
  if (state.wave === 'square') return Math.sign(Math.sin(t))
  if (state.wave === 'saw') return ((t + Math.PI) % (2 * Math.PI)) / Math.PI - 1
  return (2 / Math.PI) * Math.asin(Math.sin(t))
}

function partial(t: number): number {
  return harmonics(state.wave, state.n).reduce((sum, hm) => sum + hm.amp * Math.sin(hm.k * t), 0)
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cy = h * 0.52
  const pivotX = w * 0.24
  const scale = Math.min(h * 0.11, w * 0.045)
  const chain = harmonics(state.wave, state.n)
  const phase = time

  let cx = pivotX
  let cyy = cy
  chain.forEach((hm, i) => {
    const angle = -hm.k * phase
    const r = hm.amp * scale
    const nx = cx + r * Math.cos(angle)
    const ny = cyy + r * Math.sin(angle)
    ctx.beginPath()
    // Sawtooth and triangle waves have negative amplitudes; a circle's radius cannot be.
    ctx.arc(cx, cyy, Math.abs(r), 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(76, 201, 240, ${Math.max(0.15, 0.55 - i * 0.025)})`
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx, cyy)
    ctx.lineTo(nx, ny)
    ctx.strokeStyle = 'rgba(232, 238, 247, 0.35)'
    ctx.stroke()
    cx = nx
    cyy = ny
  })

  ctx.beginPath()
  ctx.arc(cx, cyy, 4, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 2
  ctx.stroke()

  const wx0 = w * 0.5
  const wx1 = w - 30
  const toX = (tt: number) => wx0 + (tt / (2 * Math.PI)) * (wx1 - wx0)
  const toY = (v: number) => cy - v * scale

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(wx0, cy + 0.5)
  ctx.lineTo(wx1, cy + 0.5)
  ctx.stroke()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText('0', wx0, cy + 16)
  ctx.fillText('π', toX(Math.PI), cy + 16)
  ctx.fillText('2π', wx1 - 12, cy + 16)

  const curve = (fn: (t: number) => number, color: string, dash: number[] = []) => {
    ctx.save()
    ctx.setLineDash(dash)
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= 240; i++) {
      const tt = (i / 240) * 2 * Math.PI
      const px = toX(tt)
      const py = toY(fn(tt))
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
    ctx.restore()
  }

  curve(target, 'rgba(247, 178, 103, 0.55)', [6, 5])
  curve(partial, '#4cc9f0')

  const phaseWrapped = ((phase % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  const dotX = toX(phaseWrapped)
  const dotY = toY(partial(phaseWrapped))

  ctx.save()
  ctx.setLineDash([3, 5])
  ctx.strokeStyle = 'rgba(76, 201, 240, 0.4)'
  ctx.beginPath()
  ctx.moveTo(cx, cyy)
  ctx.lineTo(dotX, dotY)
  ctx.stroke()
  ctx.restore()

  ctx.beginPath()
  ctx.arc(dotX, dotY, 5, 0, Math.PI * 2)
  ctx.fillStyle = '#4cc9f0'
  ctx.fill()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(
    `${harmonics(state.wave, state.n).length} ${t('fourier.terms')}`,
    pivotX - 20,
    h - 20,
  )
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  if (playing) {
    time += dt * 1.2
    shell.requestDraw()
  }
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.fourier-series'),
  subtitle: t('sub.fourier-series'),
  sliders: [
    { id: 'n', label: t('fourier.n'), min: 1, max: 20, step: 1, value: state.n, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'wave',
      label: t('fourier.wave'),
      options: [
        { value: 'square', label: t('fourier.square') },
        { value: 'saw', label: t('fourier.saw') },
        { value: 'triangle', label: t('fourier.triangle') },
      ],
      value: state.wave,
    },
  ],
  buttons: [
    { id: 'play', label: t('fourier.pause'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.fourier-series',
  onInput: (id, value) => {
    if (id === 'n') state.n = Number(value)
    else if (id === 'wave') state.wave = value as WaveKey
    update()
  },
  onButton: (id) => {
    if (id === 'play') {
      playing = !playing
      shell.setButtonLabel('play', playing ? t('fourier.pause') : t('fourier.play'))
    }
    if (id === 'challenge') {
      challenge = !challenge
      shell.setSliderBounds('n', 1, challenge ? 10 : 20)
      state.n = Number(shell.values.n)
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      shell.setSliderBounds('n', 1, 10)
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
      const waves: WaveKey[] = ['square', 'saw', 'triangle']
      state.wave = waves[Math.floor(Math.random() * waves.length)]
      state.n = 1
      shell.setValue('wave', state.wave)
      shell.setValue('n', 1)
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { wave: 'square', n: 5 })
      shell.setValue('wave', 'square')
      shell.setSliderBounds('n', 1, 20)
      shell.setValue('n', 5)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function error(): number {
  let sum = 0
  const samples = 80
  for (let i = 0; i < samples; i++) {
    const tt = (i / samples) * 2 * Math.PI
    sum += Math.abs(partial(tt) - target(tt))
  }
  return sum / samples
}

function update(): void {
  const err = error()
  shell.setEquation(
    `\\begin{gathered} f(t) \\approx \\sum a_k \\sin(kt) \\\\ n = ${state.n} \\qquad \\text{${L('error', 'त्रुटि')}} = ${err.toFixed(2)} \\end{gathered}`,
  )
  if (challenge) shell.showScore(true, Math.max(0, Math.round(100 - err * 120)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
