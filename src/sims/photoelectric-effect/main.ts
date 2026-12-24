import '../../styles/global.css'
import { arrow } from '../../lib/draw'
import { SimShell } from '../../lib/shell'
import { pick } from '../../lib/theme'
import { L, t } from '../../lib/i18n'

const METALS: Record<string, { name: string; hi: string; work: number }> = {
  sodium: { name: 'Sodium', hi: 'सोडियम', work: 2.28 },
  zinc: { name: 'Zinc', hi: 'जिंक', work: 4.3 },
  copper: { name: 'Copper', hi: 'कॉपर', work: 4.7 },
}

// Planck's constant in eV per 10¹⁴ Hz, the unit of the frequency slider.
const H_EV = 0.41357
const state = { frequency: 10, intensity: 60, metal: 'sodium' }
let challenge = false
let target: number | null = null

const photon = () => H_EV * state.frequency
const work = () => METALS[state.metal].work
const maxKE = () => Math.max(0, photon() - work())
const threshold = () => work() / H_EV

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const plateX = w * 0.4
  const cy = h * 0.45
  const plateH = h * 0.4

  ctx.fillStyle = 'rgba(147, 164, 188, 0.5)'
  ctx.fillRect(plateX, cy - plateH / 2, 14, plateH)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.8)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(L(METALS[state.metal].name, METALS[state.metal].hi), plateX - 4, cy + plateH / 2 + 20)

  // 4 × 10¹⁴ Hz is red light and 7.5 × 10¹⁴ Hz is violet; anything above is ultraviolet.
  const hue = Math.min(275, Math.max(0, ((state.frequency - 4) / 3.5) * 270))
  const color = pick(`hsl(${hue}, 90%, 65%)`, `hsl(${hue}, 85%, 42%)`)
  const photonCount = state.intensity === 0 ? 0 : Math.max(1, Math.round(state.intensity / 14))
  for (let i = 0; i < photonCount; i++) {
    const y = cy - plateH / 2 + 18 + ((i * 37) % (plateH - 36))
    const startX = 50 + (i % 4) * 30
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let x = 0; x < plateX - startX - 8; x += 6) {
      const px = startX + x
      ctx.lineTo(px, y + Math.sin(x / 9 + i) * 5)
    }
    ctx.stroke()
    arrow(ctx, plateX - 20, y, plateX - 4, y, color, 2)
  }

  const ke = maxKE()
  if (ke > 0 && state.intensity > 0) {
    const electronCount = Math.max(1, Math.round(state.intensity / 18))
    for (let i = 0; i < electronCount; i++) {
      const px = plateX + 60 + ((i * 47 + 20) % (w * 0.3))
      const py = cy - plateH / 3 + ((i * 31) % (plateH * 0.6))
      ctx.beginPath()
      ctx.arc(px, py, 5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(76, 201, 240, 0.85)'
      ctx.fill()
      arrow(ctx, px - 14, py, px - 5, py, 'rgba(76, 201, 240, 0.6)', 1.5)
    }
    ctx.fillStyle = 'rgba(76, 201, 240, 0.95)'
    ctx.font = '700 13px system-ui, sans-serif'
    ctx.fillText('e⁻', plateX + 36, cy - plateH / 2 - 8)
  } else {
    ctx.fillStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.font = '700 14px system-ui, sans-serif'
    ctx.fillText(L('no emission', 'कोई उत्सर्जन नहीं'), plateX + 30, cy - plateH / 2 + 20)
  }

  const gx0 = w * 0.62
  const gx1 = w - 30
  const gy0 = h * 0.16
  const gy1 = h * 0.62
  const fMax = 15
  const keMax = 6
  const toX = (f: number) => gx0 + (f / fMax) * (gx1 - gx0)
  const toY = (v: number) => gy1 - (v / keMax) * (gy1 - gy0)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(gx0, gy1 + 0.5)
  ctx.lineTo(gx1, gy1 + 0.5)
  ctx.moveTo(gx0 + 0.5, gy0)
  ctx.lineTo(gx0 + 0.5, gy1)
  ctx.stroke()

  const x0 = threshold()
  ctx.beginPath()
  ctx.moveTo(toX(x0), toY(0))
  ctx.lineTo(toX(fMax), toY(Math.min(keMax, H_EV * (fMax - x0))))
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.75)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(toX(state.frequency), toY(Math.min(keMax, ke)), 6, 0, Math.PI * 2)
  ctx.fillStyle = '#f7b267'
  ctx.fill()

  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(`KE_max (eV)`, gx0 + 4, gy0 - 8)
  ctx.fillText(L('frequency →', 'आवृत्ति →'), gx1 - 66, gy1 + 18)
  ctx.fillStyle = 'rgba(242, 95, 92, 0.9)'
  ctx.fillText(`f₀ = ${x0.toFixed(1)}`, toX(x0) + 4, gy1 - 4)

  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(`E = ${photon().toFixed(2)} eV`, gx0, h * 0.74)
  ctx.fillStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.fillText(`φ = ${work().toFixed(2)} eV`, gx0, h * 0.74 + 20)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.95)'
  ctx.fillText(`KE = ${ke.toFixed(2)} eV`, gx0, h * 0.74 + 40)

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
    ctx.fillText(`${t('pe.target')} ${target.toFixed(2)} eV`, w - 220, 33)
  }
}

const shell = new SimShell({
  title: t('title.photoelectric-effect'),
  subtitle: t('sub.photoelectric-effect'),
  sliders: [
    { id: 'frequency', label: t('pe.frequency'), min: 4, max: 15, step: 0.1, value: state.frequency, format: (v) => v.toFixed(1) },
    { id: 'intensity', label: t('pe.intensity'), min: 0, max: 100, step: 5, value: state.intensity, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'metal',
      label: t('pe.metal'),
      options: Object.entries(METALS).map(([value, m]) => ({ value, label: `${L(m.name, m.hi)} (φ = ${m.work} eV)` })),
      value: state.metal,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.photoelectric',
  onInput: (id, value) => {
    if (id === 'frequency') state.frequency = Number(value)
    else if (id === 'intensity') state.intensity = Number(value)
    else if (id === 'metal') state.metal = value as string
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
      Object.assign(state, { frequency: 10, intensity: 60, metal: 'sodium' })
      shell.setValue('frequency', 10)
      shell.setValue('intensity', 60)
      shell.setValue('metal', 'sodium')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  // Sodium at the top of the slider gives 3.92 eV, so 3.5 eV is always reachable.
  return Math.round((0.5 + Math.random() * 3) * 100) / 100
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} E = hf = ${photon().toFixed(2)}\\ \\text{eV} \\\\ KE_{max} = hf - \\varphi = ${maxKE().toFixed(2)}\\ \\text{eV} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - (Math.abs(maxKE() - target) / Math.max(0.1, target)) * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
