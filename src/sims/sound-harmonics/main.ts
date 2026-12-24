import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

const state = { n: 3, length: 2, speed: 40, amplitude: 6 }
let time = 0
let lastTime = 0
let challenge = false
let target: number | null = null
let audio: AudioContext | null = null

const frequency = () => (state.n * state.speed) / (2 * state.length)
const wavelength = () => (2 * state.length) / state.n

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const x0 = 60
  const x1 = w - 60
  const y = h * 0.42
  const amp = state.amplitude * 4
  const phase = Math.cos(time * 3)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()

  ctx.save()
  ctx.setLineDash([4, 5])
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.3)'
  ctx.beginPath()
  for (let i = 0; i <= state.n; i++) {
    const px = x0 + ((x1 - x0) * i) / state.n
    if (i === 0) ctx.moveTo(px, y - amp)
    else ctx.lineTo(px, y - amp)
  }
  ctx.stroke()
  ctx.beginPath()
  for (let i = 0; i <= state.n; i++) {
    const px = x0 + ((x1 - x0) * i) / state.n
    if (i === 0) ctx.moveTo(px, y + amp)
    else ctx.lineTo(px, y + amp)
  }
  ctx.stroke()
  ctx.restore()

  ctx.save()
  ctx.shadowColor = 'rgba(76, 201, 240, 0.5)'
  ctx.shadowBlur = 10
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  for (let px = x0; px <= x1; px += 1) {
    const rel = (px - x0) / (x1 - x0)
    const py = y - amp * Math.sin(state.n * Math.PI * rel) * phase
    if (px === x0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  for (let i = 0; i <= state.n; i++) {
    const px = x0 + ((x1 - x0) * i) / state.n
    ctx.beginPath()
    ctx.arc(px, y, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }

  const nodeSpan = (x1 - x0) / state.n
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x0, y + amp + 26)
  ctx.lineTo(x0 + nodeSpan, y + amp + 26)
  ctx.moveTo(x0, y + amp + 20)
  ctx.lineTo(x0, y + amp + 32)
  ctx.moveTo(x0 + nodeSpan, y + amp + 20)
  ctx.lineTo(x0 + nodeSpan, y + amp + 32)
  ctx.stroke()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 11px system-ui, sans-serif'
  ctx.fillText('λ / 2', x0 + nodeSpan / 2 - 12, y + amp + 44)

  const spectrumBase = h - 40
  const maxF = (6 * state.speed) / (2 * state.length)
  for (let k = 1; k <= 6; k++) {
    const fk = (k * state.speed) / (2 * state.length)
    const barH = (fk / maxF) * 64
    const bx = w - 60 - (6 - k) * 22
    ctx.fillStyle = k === state.n ? 'rgba(76, 201, 240, 0.85)' : 'rgba(120, 160, 220, 0.3)'
    ctx.fillRect(bx, spectrumBase - barH, 12, barH)
    ctx.fillStyle = 'rgba(160, 190, 230, 0.6)'
    ctx.font = '10px system-ui, sans-serif'
    ctx.fillText(String(k), bx + 2, spectrumBase + 14)
  }
  ctx.fillStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(L('harmonics', 'हार्मोनिक'), w - 60 - 6 * 22, spectrumBase + 28)

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 216, 14, 202, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target f', 'लक्ष्य f')} = ${target.toFixed(1)} Hz`, w - 206, 33)
  }
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.04, (now - lastTime) / 1000)
  lastTime = now
  time += dt
  shell.requestDraw()
  requestAnimationFrame(tick)
}

function playTone(): void {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'sine'
  // The string's real frequency is too low to hear well, so play it ten times higher.
  osc.frequency.value = 10 * frequency()
  gain.gain.setValueAtTime(0.12, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.9)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime + 0.9)
}

const shell = new SimShell({
  title: t('title.sound-harmonics'),
  subtitle: t('sub.sound-harmonics'),
  sliders: [
    { id: 'n', label: t('sound.n'), min: 1, max: 6, step: 1, value: state.n, format: (v) => String(Math.round(v)) },
    { id: 'length', label: t('sound.length'), min: 1, max: 4, step: 0.1, value: state.length, format: (v) => `${v.toFixed(1)} m` },
    { id: 'speed', label: t('sound.speed'), min: 10, max: 60, step: 1, value: state.speed, format: (v) => `${Math.round(v)} m/s` },
    { id: 'amplitude', label: t('sound.amplitude'), min: 1, max: 10, step: 1, value: state.amplitude, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'tone', label: t('sound.tone'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.sound-harmonics',
  onInput: (id, value) => {
    if (id === 'n') state.n = Number(value)
    else if (id === 'length') state.length = Number(value)
    else if (id === 'speed') state.speed = Number(value)
    else if (id === 'amplitude') state.amplitude = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'tone') playTone()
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
      Object.assign(state, { n: 3, length: 2, speed: 40, amplitude: 6 })
      shell.setValue('n', 3)
      shell.setValue('length', 2)
      shell.setValue('speed', 40)
      shell.setValue('amplitude', 6)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((10 + Math.random() * 120) * 10) / 10
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} f_n = \\dfrac{n v}{2L} = ${frequency().toFixed(1)}\\ \\text{Hz} \\\\ \\lambda = \\dfrac{2L}{n} = ${wavelength().toFixed(2)}\\ \\text{m} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - (Math.abs(frequency() - target) / target) * 100)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
