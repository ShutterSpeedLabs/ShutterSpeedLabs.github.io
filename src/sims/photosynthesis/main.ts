import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const state = { light: 60, co2: 60 }
const RESPIRATION = 0.35
let challenge = false
let target: number | null = null

const photosynthesis = () =>
  (state.light / (state.light + 30)) * (state.co2 / (state.co2 + 30)) * 1.6
const net = () => photosynthesis() - RESPIRATION

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.28
  const cy = h * 0.42

  const rays = Math.round(state.light / 8)
  for (let i = 0; i < rays; i++) {
    const angle = -2.6 + i * 0.12
    ctx.strokeStyle = `rgba(247, 178, 103, ${0.25 + (i / Math.max(1, rays)) * 0.5})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(angle) * 190, cy + Math.sin(angle) * 190)
    ctx.lineTo(cx + Math.cos(angle) * 120, cy + Math.sin(angle) * 120)
    ctx.stroke()
  }

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-0.25)
  ctx.beginPath()
  ctx.ellipse(0, 0, 130, 66, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(74, 222, 128, 0.18)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)'
  ctx.lineWidth = 2.5
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-120, 0)
  ctx.lineTo(120, 0)
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.5)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath()
    ctx.moveTo(i * 30, 0)
    ctx.lineTo(i * 30 + 18, -20)
    ctx.moveTo(i * 30, 0)
    ctx.lineTo(i * 30 + 18, 20)
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.3)'
    ctx.stroke()
  }
  ctx.restore()

  const rate = net()
  const outCount = Math.min(18, Math.round(Math.abs(rate) * 16))
  for (let i = 0; i < outCount; i++) {
    const px = cx + 140 + ((i * 37) % 130)
    const py = cy - 80 + ((i * 53) % 160)
    ctx.beginPath()
    ctx.arc(px, py, 4 + (i % 3), 0, Math.PI * 2)
    ctx.strokeStyle = rate >= 0 ? 'rgba(76, 201, 240, 0.8)' : 'rgba(247, 178, 103, 0.8)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = rate >= 0 ? 'rgba(76, 201, 240, 0.25)' : 'rgba(247, 178, 103, 0.25)'
    ctx.fill()
  }
  ctx.fillStyle = rate >= 0 ? 'rgba(76, 201, 240, 0.95)' : 'rgba(247, 178, 103, 0.95)'
  ctx.font = '700 14px system-ui, sans-serif'
  ctx.fillText(rate >= 0 ? 'O₂' : 'CO₂', cx + 146, cy - 90)

  for (let i = 0; i < Math.min(12, Math.round(state.co2 / 9)); i++) {
    const px = 40 + ((i * 43) % 60)
    const py = cy - 60 + ((i * 61) % 140)
    ctx.beginPath()
    ctx.arc(px, py, 5, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.8)'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(167, 139, 250, 0.95)'
  ctx.font = '700 14px system-ui, sans-serif'
  ctx.fillText('CO₂', 46, cy - 74)

  const gx0 = w * 0.56
  const gx1 = w - 36
  const gy0 = h * 0.18
  const gy1 = h * 0.7
  const toX = (v: number) => gx0 + (v / 100) * (gx1 - gx0)
  const toY = (v: number) => gy1 - ((v + 0.4) / 2) * (gy1 - gy0)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.beginPath()
  ctx.moveTo(gx0, toY(0))
  ctx.lineTo(gx1, toY(0))
  ctx.moveTo(gx0, gy0)
  ctx.lineTo(gx0, gy1)
  ctx.stroke()

  ctx.beginPath()
  for (let lv = 0; lv <= 100; lv += 2) {
    const v = (lv / (lv + 30)) * (state.co2 / (state.co2 + 30)) * 1.6 - RESPIRATION
    const px = toX(lv)
    const py = toY(v)
    if (lv === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(toX(state.light), toY(rate), 6, 0, Math.PI * 2)
  ctx.fillStyle = '#f7b267'
  ctx.fill()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(L('net O₂ rate vs light', 'प्रकाश के साथ शुद्ध O₂ दर'), gx0, gy0 - 10)
  ctx.fillText(L('light →', 'प्रकाश →'), gx1 - 46, toY(0) + 18)

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 230, 14, 216, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('photo.target')} ${target.toFixed(2)}`, w - 220, 33)
  }
}

const shell = new SimShell({
  title: t('title.photosynthesis'),
  subtitle: t('sub.photosynthesis'),
  sliders: [
    { id: 'light', label: t('photo.light'), min: 0, max: 100, step: 5, value: state.light, format: (v) => String(Math.round(v)) },
    { id: 'co2', label: t('photo.co2'), min: 0, max: 100, step: 5, value: state.co2, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.photosynthesis',
  onInput: (id, value) => {
    if (id === 'light') state.light = Number(value)
    else if (id === 'co2') state.co2 = Number(value)
    update()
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
      target = null
      Object.assign(state, { light: 60, co2: 60 })
      shell.setValue('light', 60)
      shell.setValue('co2', 60)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  // Full light and CO₂ give a net rate of about 0.6, so stay below that.
  return Math.round((-0.2 + Math.random() * 0.75) * 100) / 100
}

function update(): void {
  const rate = net()
  shell.setEquation(
    `\\begin{gathered} 6CO_2 + 6H_2O \\xrightarrow{\\text{${L('light', 'प्रकाश')}}} C_6H_{12}O_6 + 6O_2 \\\\ \\text{${L('net', 'शुद्ध')} } O_2 = ${rate.toFixed(2)} \\quad \\text{${rate >= 0 ? L('photosynthesis', 'प्रकाश संश्लेषण') : L('respiration', 'श्वसन')}} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(rate - target) * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
