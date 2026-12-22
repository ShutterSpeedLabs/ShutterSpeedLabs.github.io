import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const state = { acidVol: 25, baseVol: 0 }
let challenge = false
let targetBase: number | null = null

function phValue(): number {
  const { acidVol: va, baseVol: vb } = state
  if (va === vb) return 7
  if (va > vb) return -Math.log10((0.1 * (va - vb)) / (va + vb))
  return 14 + Math.log10((0.1 * (vb - va)) / (va + vb))
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const ph = phValue()
  const cx = w * 0.4
  const topY = 70
  const flaskW = Math.min(230, w * 0.3)
  const flaskH = h * 0.52
  const botY = topY + flaskH

  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx - 34, topY + 54)
  ctx.lineTo(cx - flaskW / 2, botY)
  ctx.lineTo(cx + flaskW / 2, botY)
  ctx.lineTo(cx + 34, topY + 54)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(cx - 34, topY)
  ctx.lineTo(cx - 34, topY + 54)
  ctx.moveTo(cx + 34, topY)
  ctx.lineTo(cx + 34, topY + 54)
  ctx.stroke()

  const total = state.acidVol + state.baseVol
  const level = Math.max(0.1, Math.min(0.92, total / 110)) * flaskH
  const pink = ph > 8.2
  ctx.fillStyle = pink ? 'rgba(244, 114, 182, 0.75)' : 'rgba(180, 200, 220, 0.16)'
  ctx.beginPath()
  ctx.moveTo(cx - flaskW / 2 + 4, botY - level)
  ctx.lineTo(cx + flaskW / 2 - 4, botY - level)
  ctx.lineTo(cx + flaskW / 2 - 6, botY - 4)
  ctx.lineTo(cx - flaskW / 2 + 6, botY - 4)
  ctx.closePath()
  ctx.fill()

  const eqLevel = botY - Math.max(0.1, Math.min(0.92, (state.acidVol * 2) / 110)) * flaskH
  ctx.save()
  ctx.setLineDash([5, 5])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.7)'
  ctx.beginPath()
  ctx.moveTo(cx - flaskW / 2 - 12, eqLevel)
  ctx.lineTo(cx + flaskW / 2 + 12, eqLevel)
  ctx.stroke()
  ctx.restore()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 11px system-ui, sans-serif'
  ctx.fillText(L('equivalence level', 'तुल्यता स्तर'), cx + flaskW / 2 + 16, eqLevel + 4)

  const bx = cx + 120
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.strokeRect(bx, 30, 22, 150)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.35)'
  const buretteLevel = 150 - (state.baseVol / 50) * 130
  ctx.fillRect(bx + 2, 30 + buretteLevel, 18, 150 - buretteLevel - 2)
  ctx.beginPath()
  ctx.moveTo(bx, 180)
  ctx.lineTo(bx + 22, 180)
  ctx.lineTo(bx + 11, 204)
  ctx.closePath()
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(bx + 11, 216, 4, 0, Math.PI * 2)
  ctx.fillStyle = '#4cc9f0'
  ctx.fill()

  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '700 15px system-ui, sans-serif'
  ctx.fillText(`pH = ${ph.toFixed(2)}`, w * 0.7, h * 0.34)
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
  ctx.fillText(`${L('Acid', 'अम्ल')}: ${state.acidVol} mL`, w * 0.7, h * 0.34 + 24)
  ctx.fillText(`${L('Base added', 'मिलाया क्षार')}: ${state.baseVol} mL`, w * 0.7, h * 0.34 + 44)
  ctx.fillStyle = pink ? '#f9a8d4' : '#93a4bc'
  ctx.fillText(
    pink ? L('phenolphthalein: pink', 'फीनॉफ्थैलिन: गुलाबी') : L('phenolphthalein: colourless', 'फीनॉफ्थैलिन: रंगहीन'),
    w * 0.7,
    h * 0.34 + 68,
  )

  if (challenge && targetBase !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 210, 14, 196, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target base', 'लक्ष्य क्षार')} = ${targetBase} mL`, w - 200, 33)
  }
}

const shell = new SimShell({
  title: t('title.titration-lab'),
  subtitle: t('sub.titration-lab'),
  sliders: [
    { id: 'acidVol', label: t('tit.acidVol'), min: 10, max: 50, step: 1, value: state.acidVol, format: (v) => String(Math.round(v)) },
    { id: 'baseVol', label: t('tit.baseVol'), min: 0, max: 50, step: 1, value: state.baseVol, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.titration-lab',
  onInput: (id, value) => {
    if (id === 'acidVol') state.acidVol = Number(value)
    else if (id === 'baseVol') state.baseVol = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge) startChallenge()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
      startChallenge()
    }
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { acidVol: 25, baseVol: 0 })
      shell.setValue('acidVol', 25)
      shell.setValue('baseVol', 0)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function startChallenge(): void {
  state.acidVol = 15 + Math.floor(Math.random() * 31)
  state.baseVol = 0
  targetBase = state.acidVol
  shell.setValue('acidVol', state.acidVol)
  shell.setValue('baseVol', 0)
}

function update(): void {
  const ph = phValue()
  shell.setEquation(
    `\\begin{gathered} \\text{pH} = ${ph.toFixed(2)} \\\\ V_{acid} = ${state.acidVol}\\ \\text{mL} \\qquad V_{base} = ${state.baseVol}\\ \\text{mL} \\end{gathered}`,
  )
  if (challenge && targetBase !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(state.baseVol - targetBase) * 4)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
