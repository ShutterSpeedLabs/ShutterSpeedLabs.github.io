import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const state = { voltage: 6 }
let h2 = 0
let playing = false
let lastTime = 0
let lastEq = 0
let time = 0
let challenge = false
let target: number | null = null

const rate = () => Math.max(0, state.voltage - 1.23) * 2
const o2 = () => h2 / 2

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.4
  const topY = h * 0.16
  const botY = h * 0.86
  const bw = Math.min(260, w * 0.36)

  ctx.fillStyle = 'rgba(76, 201, 240, 0.08)'
  ctx.fillRect(cx - bw / 2, topY + 90, bw, botY - topY - 90)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.strokeRect(cx - bw / 2, topY + 90, bw, botY - topY - 90)

  const electrode = (ex: number, sign: string, vol: number, label: string, color: string) => {
    ctx.fillStyle = '#9fb3c8'
    ctx.fillRect(ex - 5, topY + 60, 10, botY - topY - 60)
    ctx.fillStyle = color
    ctx.font = '700 14px system-ui, sans-serif'
    ctx.fillText(sign, ex - 5, topY + 48)
    const tubeH = Math.min(110, topY + 14)
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
    ctx.strokeRect(ex - 17, topY - tubeH + 40, 34, tubeH)
    const fill = Math.min(1, vol / 100) * (tubeH - 6)
    ctx.fillStyle = color
    ctx.globalAlpha = 0.55
    ctx.fillRect(ex - 15, topY - tubeH + 40 + (tubeH - fill), 30, fill)
    ctx.globalAlpha = 1
    ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
    ctx.font = '700 13px system-ui, sans-serif'
    ctx.fillText(label, ex - 22, topY - tubeH + 26)
    ctx.font = '11px system-ui, sans-serif'
    ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
    ctx.fillText(`${vol.toFixed(1)} mL`, ex - 20, botY + 20)
  }

  const leftX = cx - bw * 0.28
  const rightX = cx + bw * 0.28
  electrode(leftX, '−', h2, 'H₂', '#4cc9f0')
  electrode(rightX, '+', o2(), 'O₂', '#f7b267')

  if (playing && rate() > 0) {
    for (let i = 0; i < 14; i++) {
      const onLeft = i % 2 === 0
      const ex = onLeft ? leftX : rightX
      const phase = (time * (0.6 + (i % 4) * 0.18) + i * 0.77) % 1
      const by = botY - 10 - phase * (botY - topY - 110)
      ctx.beginPath()
      ctx.arc(ex + Math.sin(i * 7.3) * 14, by, 3, 0, Math.PI * 2)
      ctx.fillStyle = onLeft ? 'rgba(76, 201, 240, 0.8)' : 'rgba(247, 178, 103, 0.8)'
      ctx.fill()
    }
  }

  const bx = Math.min(w * 0.72, w - 125)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
  ctx.font = '700 15px system-ui, sans-serif'
  ctx.fillText(`${L('Voltage', 'विभवांतर')} = ${state.voltage.toFixed(1)} V`, bx, h * 0.3)
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.fillText(`H₂ = ${h2.toFixed(1)} mL`, bx, h * 0.3 + 26)
  ctx.fillText(`O₂ = ${o2().toFixed(1)} mL`, bx, h * 0.3 + 48)
  if (state.voltage <= 1.23) {
    ctx.fillStyle = '#f87171'
    ctx.fillText(L('no reaction below 1.23 V', '1.23 V से नीचे अभिक्रिया नहीं'), Math.min(bx, w - 172), h * 0.3 + 74)
  }

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 206, 14, 192, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target H₂', 'लक्ष्य H₂')} = ${target.toFixed(0)} mL`, w - 196, 33)
  }
}

function tick(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  time += dt
  if (playing) {
    h2 += rate() * dt
    shell.requestDraw()
    if (now - lastEq > 150) {
      update()
      lastEq = now
    }
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.electrolysis-water'),
  subtitle: t('sub.electrolysis-water'),
  sliders: [
    { id: 'voltage', label: t('circuit.voltage'), min: 0, max: 12, step: 0.5, value: state.voltage, format: (v) => `${v.toFixed(1)}` },
  ],
  buttons: [
    { id: 'run', label: t('wave.play'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.electrolysis-water',
  onInput: (id, value) => {
    if (id === 'voltage') state.voltage = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') {
      playing = !playing
      shell.setButtonLabel('run', playing ? t('wave.pause') : t('wave.play'))
      update()
    }
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge && target === null) target = makeTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      target = makeTarget()
      h2 = 0
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      h2 = 0
      playing = false
      state.voltage = 6
      shell.setValue('voltage', 6)
      shell.setButtonLabel('run', t('wave.play'))
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round(20 + Math.random() * 60)
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} 2H_2O \\to 2H_2 + O_2 \\\\ V(H_2) = ${h2.toFixed(1)}\\ \\text{mL} \\qquad V(O_2) = ${o2().toFixed(1)}\\ \\text{mL} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(h2 - target) * 2)), !playing)
  else shell.showScore(false)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
