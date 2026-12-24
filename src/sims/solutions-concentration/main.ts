import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const SOLUTES: Record<string, { name: string; hi: string; molarMass: number; color: string }> = {
  NaCl: { name: 'Sodium chloride (NaCl)', hi: 'सोडियम क्लोराइड (NaCl)', molarMass: 58.5, color: '#e8eef7' },
  glucose: { name: 'Glucose (C₆H₁₂O₆)', hi: 'ग्लूकोज़ (C₆H₁₂O₆)', molarMass: 180, color: '#f7b267' },
  sucrose: { name: 'Sucrose (C₁₂H₂₂O₁₁)', hi: 'सुक्रोज़ (C₁₂H₂₂O₁₁)', molarMass: 342, color: '#4cc9f0' },
  urea: { name: 'Urea (CH₄N₂O)', hi: 'यूरिया (CH₄N₂O)', molarMass: 60, color: '#4ade80' },
}

const state = { solute: 'NaCl', mass: 59, volume: 1 }
let challenge = false
let target: number | null = null

const moles = () => state.mass / SOLUTES[state.solute].molarMass
const molarity = () => moles() / state.volume

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.36
  const topY = h * 0.16
  const botY = h * 0.84
  const bw = Math.min(240, w * 0.34)
  const level = botY - ((state.volume - 0.25) / 1.75) * (botY - topY) * 0.9 - 8

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.strokeRect(cx - bw / 2, topY, bw, botY - topY)

  ctx.fillStyle = 'rgba(76, 201, 240, 0.16)'
  ctx.fillRect(cx - bw / 2 + 3, level, bw - 6, botY - level - 3)

  const count = Math.min(120, Math.round(moles() * 60))
  const color = SOLUTES[state.solute].color
  for (let i = 0; i < count; i++) {
    const px = cx - bw / 2 + 14 + ((i * 37) % Math.max(20, bw - 28))
    const py = level + 12 + ((i * 53) % Math.max(20, botY - level - 24))
    ctx.beginPath()
    ctx.arc(px, py, 3.5, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`${state.volume.toFixed(2)} L`, cx - bw / 2, topY - 10)
  ctx.fillText(`${state.mass} g · ${SOLUTES[state.solute].name}`, cx - bw / 2, botY + 22)

  const bx = w * 0.68
  const m = molarity()
  const rows: [string, string][] = [
    [L('Moles', 'मोल'), moles().toFixed(2)],
    [`${L('Molarity', 'मोलरता')} (M)`, m.toFixed(2)],
  ]
  rows.forEach(([label, value], i) => {
    const y = h * 0.3 + i * 36
    ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(label, bx, y)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
    ctx.font = '700 16px system-ui, sans-serif'
    ctx.fillText(value, bx + 120, y)
  })

  const barW = Math.min(280, w * 0.3)
  ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
  ctx.fillRect(bx, h * 0.3 + 66, barW, 14)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillRect(bx, h * 0.3 + 66, barW * Math.min(1, m / 6), 14)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.strokeRect(bx + 0.5, h * 0.3 + 66.5, barW - 1, 13)

  if (m > 5) {
    ctx.fillStyle = '#f87171'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(L('very concentrated', 'अत्यधिक सांद्र'), bx, h * 0.3 + 100)
  }

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 210, 14, 196, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target', 'लक्ष्य')} = ${target.toFixed(1)} M`, w - 200, 33)
  }
}

const shell = new SimShell({
  title: t('title.solutions-concentration'),
  subtitle: t('sub.solutions-concentration'),
  sliders: [
    { id: 'mass', label: t('sol.mass'), min: 1, max: 200, step: 1, value: state.mass, format: (v) => String(Math.round(v)) },
    { id: 'volume', label: t('sol.volume'), min: 0.25, max: 2, step: 0.25, value: state.volume, format: (v) => v.toFixed(2) },
  ],
  selects: [
    {
      id: 'solute',
      label: t('sol.solute'),
      options: Object.entries(SOLUTES).map(([value, s]) => ({ value, label: L(s.name, s.hi) })),
      value: state.solute,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.solutions-concentration',
  onInput: (id, value) => {
    if (id === 'solute') state.solute = value as string
    else if (id === 'mass') state.mass = Number(value)
    else if (id === 'volume') state.volume = Number(value)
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
      Object.assign(state, { solute: 'NaCl', mass: 59, volume: 1 })
      shell.setValue('solute', 'NaCl')
      shell.setValue('mass', 59)
      shell.setValue('volume', 1)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.5 + Math.random() * 3.5) * 2) / 2
}

function update(): void {
  const solute = SOLUTES[state.solute]
  shell.setEquation(
    `\\begin{gathered} n = \\dfrac{m}{M} = \\dfrac{${state.mass}}{${solute.molarMass}} = ${moles().toFixed(2)}\\ \\text{mol} \\\\ \\text{${L('molarity', 'मोलरता')}} = \\dfrac{n}{V} = ${molarity().toFixed(2)}\\ \\text{mol/L} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(molarity() - target) * 20)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
