import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { pick } from '../../lib/theme'
import { L, t } from '../../lib/i18n'

const state = { acidVol: 25, baseVol: 0 }
let challenge = false
let targetBase: number | null = null

/** pH after adding vb mL of 0.1 M strong base to va mL of 0.1 M strong acid. */
function phAt(va: number, vb: number): number {
  if (va === vb) return 7
  if (va > vb) return -Math.log10((0.1 * (va - vb)) / (va + vb))
  return 14 + Math.log10((0.1 * (vb - va)) / (va + vb))
}

const phValue = () => phAt(state.acidVol, state.baseVol)

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const ph = phValue()
  const pink = ph > 8.2

  // Flask, with the liquid clipped to its outline.
  const cx = w * (narrow ? 0.28 : 0.34)
  const flaskTop = h * 0.4
  const botY = h * (narrow ? 0.86 : 0.92)
  const neckH = (botY - flaskTop) * 0.26
  const neck = narrow ? 14 : 30
  const halfW = Math.min(115, w * (narrow ? 0.2 : 0.15))
  const flask = () => {
    ctx.beginPath()
    ctx.moveTo(cx - neck, flaskTop)
    ctx.lineTo(cx - neck, flaskTop + neckH)
    ctx.lineTo(cx - halfW, botY)
    ctx.lineTo(cx + halfW, botY)
    ctx.lineTo(cx + neck, flaskTop + neckH)
    ctx.lineTo(cx + neck, flaskTop)
  }
  const levelY = (volume: number) =>
    botY - Math.max(0.1, Math.min(0.92, volume / 110)) * (botY - flaskTop - neckH)
  const surface = levelY(state.acidVol + state.baseVol)
  ctx.save()
  flask()
  ctx.clip()
  ctx.fillStyle = pink ? pick('rgba(244, 114, 182, 0.75)', 'rgba(236, 72, 153, 0.5)') : 'rgba(180, 200, 220, 0.16)'
  ctx.fillRect(cx - halfW, surface, halfW * 2, botY - surface)
  ctx.restore()
  flask()
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 2
  ctx.stroke()

  const eqLevel = levelY(state.acidVol * 2)
  ctx.save()
  ctx.setLineDash([5, 5])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.7)'
  ctx.beginPath()
  ctx.moveTo(cx - halfW - 12, eqLevel)
  ctx.lineTo(cx + halfW + 12, eqLevel)
  ctx.stroke()
  ctx.restore()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 11px system-ui, sans-serif'
  if (narrow) ctx.fillText(L('- - equivalence level', '- - तुल्यता स्तर'), 12, h - 12)
  else ctx.fillText(L('equivalence level', 'तुल्यता स्तर'), cx + halfW + 16, eqLevel + 4)

  // Burette above the neck; it empties from the top as base runs out.
  const buretteTop = 14
  const buretteLen = flaskTop - 52
  const used = (state.baseVol / 50) * (buretteLen - 8)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.35)'
  ctx.fillRect(cx - 8, buretteTop + 4 + used, 16, buretteLen - 4 - used)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.strokeRect(cx - 9, buretteTop, 18, buretteLen)
  ctx.beginPath()
  ctx.moveTo(cx - 9, buretteTop + buretteLen)
  ctx.lineTo(cx, buretteTop + buretteLen + 16)
  ctx.lineTo(cx + 9, buretteTop + buretteLen)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(cx, buretteTop + buretteLen + 27, 3.5, 0, Math.PI * 2)
  ctx.fillStyle = '#4cc9f0'
  ctx.fill()

  const tx = w * (narrow ? 0.56 : 0.6)
  const ty = Math.max(62, h * 0.14)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '700 15px system-ui, sans-serif'
  ctx.fillText(`pH = ${ph.toFixed(2)}`, tx, ty)
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
  ctx.fillText(`${L('Acid', 'अम्ल')}: ${state.acidVol} mL`, tx, ty + 18)
  ctx.fillText(`${L('Base added', 'मिलाया क्षार')}: ${state.baseVol} mL`, tx, ty + 34)
  ctx.fillStyle = pink ? '#f9a8d4' : '#93a4bc'
  ctx.fillText(L('phenolphthalein:', 'फीनॉफ्थैलिन:'), tx, ty + 52)
  ctx.fillText(pink ? L('pink', 'गुलाबी') : L('colourless', 'रंगहीन'), tx, ty + 67)

  // Titration curve: slow, then a sharp jump at the equivalence volume.
  const gx0 = tx + 18
  const gx1 = w - 20
  const gy0 = Math.max(ty + 88, h * 0.4)
  const gy1 = h * 0.87
  const toX = (volume: number) => gx0 + (volume / 50) * (gx1 - gx0)
  const toY = (value: number) => gy1 - (value / 14) * (gy1 - gy0)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(gx0, gy0)
  ctx.lineTo(gx0, gy1)
  ctx.lineTo(gx1, gy1)
  ctx.stroke()
  ctx.save()
  ctx.setLineDash([4, 4])
  ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
  ctx.beginPath()
  ctx.moveTo(toX(state.acidVol), gy0)
  ctx.lineTo(toX(state.acidVol), gy1)
  ctx.stroke()
  ctx.restore()
  ctx.strokeStyle = '#4cc9f0'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let volume = 0; volume <= 50; volume += 0.25) ctx.lineTo(toX(volume), toY(phAt(state.acidVol, volume)))
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(toX(state.baseVol), toY(ph), 5, 0, Math.PI * 2)
  ctx.fillStyle = '#f7b267'
  ctx.fill()
  ctx.fillStyle = 'rgba(160, 190, 230, 0.7)'
  ctx.font = '10px system-ui, sans-serif'
  ctx.textAlign = 'right'
  for (const value of [0, 7, 14]) ctx.fillText(String(value), gx0 - 5, toY(value) + 4)
  ctx.textAlign = 'center'
  for (const volume of [0, 25, 50]) ctx.fillText(String(volume), toX(volume), gy1 + 13)
  ctx.fillText(L('base added (mL)', 'मिलाया क्षार (mL)'), (gx0 + gx1) / 2, gy1 + 26)
  ctx.textAlign = 'left'
  ctx.fillText('pH', gx0 + 5, gy0 + 6)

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
