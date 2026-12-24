import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const SHAPES: Record<number, { en: string; hi: string; example: string; exampleHi: string }> = {
  3: { en: 'Triangle', hi: 'त्रिभुज', example: 'yield sign', exampleHi: 'यील्ड संकेत' },
  4: { en: 'Square', hi: 'वर्ग', example: 'window', exampleHi: 'खिड़की' },
  5: { en: 'Pentagon', hi: 'पंचभुज', example: 'home plate', exampleHi: 'होम प्लेट' },
  6: { en: 'Hexagon', hi: 'षट्भुज', example: 'honeycomb cell', exampleHi: 'मधुमक्खी का छत्ता' },
  7: { en: 'Heptagon', hi: 'सप्तभुज', example: '50p coin edge', exampleHi: 'सिक्के का किनारा' },
  8: { en: 'Octagon', hi: 'अष्टभुज', example: 'stop sign', exampleHi: 'रुकने का संकेत' },
}

const state = { sides: 5, size: 3 }
let challenge = false
let target: number | null = null

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const n = state.sides
  const cx = w * 0.4
  const cy = h * 0.48
  const R = 40 + (state.size / 5) * Math.min(w * 0.18, h * 0.28)
  const hue = (n * 47) % 360

  ctx.beginPath()
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n
    const px = cx + Math.cos(ang) * R
    const py = cy + Math.sin(ang) * R
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fillStyle = `hsla(${hue}, 75%, 60%, 0.22)`
  ctx.fill()
  ctx.strokeStyle = `hsla(${hue}, 80%, 65%, 0.95)`
  ctx.lineWidth = 3
  ctx.stroke()

  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n
    const px = cx + Math.cos(ang) * R
    const py = cy + Math.sin(ang) * R
    ctx.beginPath()
    ctx.arc(px, py, 10, 0, Math.PI * 2)
    ctx.fillStyle = '#0b0f14'
    ctx.fill()
    ctx.strokeStyle = `hsla(${hue}, 80%, 65%, 0.95)`
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.font = '700 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(i + 1), px, py + 0.5)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }

  const info = SHAPES[n]
  const bx = w * 0.68
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.font = `700 ${w < 560 ? 19 : 26}px system-ui, sans-serif`
  ctx.fillText(L(info.en, info.hi), bx, h * 0.34)
  ctx.font = '600 15px system-ui, sans-serif'
  ctx.fillStyle = `hsla(${hue}, 80%, 65%, 0.95)`
  ctx.fillText(`${L('sides', 'भुजाएँ')} = ${n}`, bx, h * 0.34 + 34)
  ctx.fillText(`${L('corners', 'कोने')} = ${n}`, bx, h * 0.34 + 58)
  ctx.fillStyle = 'rgba(160, 190, 230, 0.8)'
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillText(`${L('like a', 'जैसे')} ${L(info.example, info.exampleHi)}`, bx, h * 0.34 + 88)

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
    ctx.fillText(`${t('shape.target')} ${target}`, w - 200, 33)
  }
}

const shell = new SimShell({
  title: t('title.shapes'),
  subtitle: t('sub.shapes'),
  sliders: [
    { id: 'sides', label: t('shape.sides'), min: 3, max: 8, step: 1, value: state.sides, format: (v) => String(Math.round(v)) },
    { id: 'size', label: t('shape.size'), min: 1, max: 5, step: 1, value: state.size, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.shapes',
  onInput: (id, value) => {
    if (id === 'sides') state.sides = Number(value)
    else if (id === 'size') state.size = Number(value)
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
      Object.assign(state, { sides: 5, size: 3 })
      shell.setValue('sides', 5)
      shell.setValue('size', 3)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return 3 + Math.floor(Math.random() * 6)
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} \\text{${L('sides', 'भुजाएँ')}} = ${state.sides} \\\\ \\text{${L('corners', 'कोने')}} = ${state.sides} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(state.sides - target) * 30)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
