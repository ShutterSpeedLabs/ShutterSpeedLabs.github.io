import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const SUBSTANCES: Record<string, { name: string; hi: string; molarMass: number }> = {
  water: { name: 'Water (H₂O)', hi: 'जल (H₂O)', molarMass: 18 },
  oxygen: { name: 'Oxygen (O₂)', hi: 'ऑक्सीजन (O₂)', molarMass: 32 },
  carbondioxide: { name: 'Carbon dioxide (CO₂)', hi: 'कार्बन डाइऑक्साइड (CO₂)', molarMass: 44 },
  sodiumchloride: { name: 'Sodium chloride (NaCl)', hi: 'सोडियम क्लोराइड (NaCl)', molarMass: 58.5 },
  glucose: { name: 'Glucose (C₆H₁₂O₆)', hi: 'ग्लूकोज़ (C₆H₁₂O₆)', molarMass: 180 },
}

const state = { substance: 'water', mass: 18 }
let challenge = false
let target: number | null = null

const moles = () => state.mass / SUBSTANCES[state.substance].molarMass

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.36
  const topY = h * 0.16
  const botY = h * 0.84
  const bw = Math.min(240, w * 0.34)

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.strokeRect(cx - bw / 2, topY, bw, botY - topY)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.14)'
  ctx.fillRect(cx - bw / 2 + 3, topY + 40, bw - 6, botY - topY - 43)

  const count = Math.min(110, Math.max(2, Math.round(moles() * 36)))
  for (let i = 0; i < count; i++) {
    const px = cx - bw / 2 + 14 + ((i * 41) % Math.max(20, bw - 28))
    const py = topY + 56 + ((i * 67) % Math.max(20, botY - topY - 80))
    ctx.beginPath()
    ctx.arc(px, py, 4, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
    ctx.fill()
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`${state.mass} g · ${SUBSTANCES[state.substance].name}`, cx - bw / 2, botY + 22)

  const bx = w * 0.66
  const rows: [string, string][] = [
    [`${L('Moles', 'मोल')} (n)`, moles().toFixed(2)],
    [`${L('Particles', 'कण')}`, `${(moles() * 6.022).toFixed(2)}×10²³`],
    [`${L('Molar mass', 'आण्विक द्रव्यमान')}`, `${SUBSTANCES[state.substance].molarMass} g/mol`],
  ]
  rows.forEach(([label, value], i) => {
    const y = h * 0.32 + i * 36
    ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(label, bx, y)
    ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
    ctx.font = '700 15px system-ui, sans-serif'
    ctx.fillText(value, bx + 140, y)
  })

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 200, 14, 186, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target n', 'लक्ष्य n')} = ${target.toFixed(1)} mol`, w - 190, 33)
  }
}

const shell = new SimShell({
  title: t('title.mole-concept'),
  subtitle: t('sub.mole-concept'),
  sliders: [
    { id: 'mass', label: t('mol.mass'), min: 1, max: 200, step: 1, value: state.mass, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'substance',
      label: t('mol.substance'),
      options: Object.entries(SUBSTANCES).map(([value, s]) => ({ value, label: L(s.name, s.hi) })),
      value: state.substance,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.mole-concept',
  onInput: (id, value) => {
    if (id === 'substance') state.substance = value as string
    else if (id === 'mass') state.mass = Number(value)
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
      Object.assign(state, { substance: 'water', mass: 18 })
      shell.setValue('substance', 'water')
      shell.setValue('mass', 18)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.5 + Math.random() * 4.5) * 2) / 2
}

function update(): void {
  const M = SUBSTANCES[state.substance].molarMass
  shell.setEquation(
    `\\begin{gathered} n = \\dfrac{m}{M} = \\dfrac{${state.mass}}{${M}} = ${moles().toFixed(2)}\\ \\text{mol} \\\\ N = n \\times 6.022 \\times 10^{23} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(moles() - target) * 15)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
