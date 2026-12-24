import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { raw } from '../../lib/theme'
import { L, t } from '../../lib/i18n'

const state = { ph: 7 }
let challenge = false
let target: number | null = null
const view = { x0: 0, x1: 1, barY: 0 }

const SUBSTANCES: Record<string, { label: string; hi: string; ph: number }> = {
  lemon: { label: 'Lemon juice', hi: 'नींबू का रस', ph: 2 },
  vinegar: { label: 'Vinegar', hi: 'सिरका', ph: 3 },
  tomato: { label: 'Tomato juice', hi: 'टमाटर का रस', ph: 4 },
  water: { label: 'Pure water', hi: 'शुद्ध जल', ph: 7 },
  soda: { label: 'Baking soda solution', hi: 'बेकिंग सोडा घोल', ph: 9 },
  soap: { label: 'Soap solution', hi: 'साबुन घोल', ph: 10 },
  caustic: { label: 'Caustic soda solution', hi: 'कास्टिक सोडा घोल', ph: 13 },
}

const COLORS = ['#d32f2f', '#e53935', '#fb6a1b', '#ff8f00', '#fdd835', '#c0ca33', '#7cb342', '#43a047', '#00acc1', '#1e88e5', '#3949ab', '#5e35b1', '#8e24aa', '#6a1b9a', '#4a148c']

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const x0 = 30
  const x1 = w - 30
  const barY = h * 0.42
  const barH = 34
  Object.assign(view, { x0, x1, barY })
  // Fifteen colour blocks, 0 to 14: a whole-number pH points at the middle of its block.
  const at = (ph: number) => x0 + ((ph + 0.5) / 15) * (x1 - x0)

  for (let i = 0; i < 15; i++) {
    ctx.fillStyle = raw(COLORS[i])
    ctx.fillRect(x0 + (i / 15) * (x1 - x0), barY, (x1 - x0) / 15 + 1, barH)
  }
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(x0 + 0.5, barY + 0.5, x1 - x0 - 1, barH - 1)

  ctx.font = '11px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.65)'
  ctx.textAlign = 'center'
  for (let ph = 0; ph <= 14; ph += 2) {
    ctx.fillText(String(ph), at(ph), barY + barH + 18)
  }
  ctx.textAlign = 'left'

  const mx = at(state.ph)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(mx, barY - 16)
  ctx.lineTo(mx - 8, barY - 30)
  ctx.lineTo(mx + 8, barY - 30)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '700 13px system-ui, sans-serif'
  ctx.fillText(String(state.ph), mx - 8, barY - 36)

  const kind = state.ph < 7 ? 0 : state.ph > 7 ? 2 : 1
  ctx.font = '700 16px system-ui, sans-serif'
  ctx.fillStyle = kind === 0 ? '#f87171' : kind === 2 ? '#60a5fa' : '#4ade80'
  const word = kind === 0 ? L('Acidic', 'अम्लीय') : kind === 2 ? L('Basic', 'क्षारीय') : L('Neutral', 'उदासीन')
  ctx.fillText(word, x0, barY - 44)

  const indicators: { name: string; color: string; en: string; hi: string }[] = [
    {
      name: L('Litmus', 'लिटमस'),
      color: kind === 0 ? '#f25f5c' : kind === 2 ? '#5b8def' : '#9b7ede',
      en: kind === 0 ? 'red' : kind === 2 ? 'blue' : 'purple',
      hi: kind === 0 ? 'लाल' : kind === 2 ? 'नीला' : 'बैंगनी',
    },
    {
      name: L('Phenolphthalein', 'फीनॉफ्थैलिन'),
      color: state.ph > 8.2 ? '#f472b6' : '#39424f',
      en: state.ph > 8.2 ? 'pink' : 'colourless',
      hi: state.ph > 8.2 ? 'गुलाबी' : 'रंगहीन',
    },
    {
      name: L('Turmeric', 'हल्दी'),
      color: state.ph > 8 ? '#b45309' : '#f7b267',
      en: state.ph > 8 ? 'reddish' : 'yellow',
      hi: state.ph > 8 ? 'लालिमा लिए' : 'पीला',
    },
  ]
  indicators.forEach((ind, i) => {
    const y = Math.max(h * 0.66, barY + barH + 36) + i * 30
    ctx.beginPath()
    ctx.arc(x0 + 10, y - 4, 9, 0, Math.PI * 2)
    ctx.fillStyle = raw(ind.color)
    ctx.fill()
    ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
    ctx.font = '600 13px system-ui, sans-serif'
    ctx.fillText(`${ind.name}: ${L(ind.en, ind.hi)}`, x0 + 28, y)
  })

  if (challenge && target !== null) {
    const tx = at(target)
    ctx.save()
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(tx, barY - 20)
    ctx.lineTo(tx, barY + barH + 6)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.fillText(L('target', 'लक्ष्य'), tx + 6, barY - 24)
  }
}

const shell = new SimShell({
  title: t('title.ph-scale'),
  subtitle: t('sub.ph-scale'),
  sliders: [
    { id: 'ph', label: t('ph.value'), min: 0, max: 14, step: 0.5, value: state.ph, format: (v) => v.toFixed(1) },
  ],
  selects: [
    {
      id: 'substance',
      label: t('ph.substance'),
      options: Object.entries(SUBSTANCES).map(([value, s]) => ({ value, label: L(s.label, s.hi) })),
      value: 'water',
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.ph-scale',
  onInput: (id, value) => {
    if (id === 'ph') {
      state.ph = Number(value)
    } else if (id === 'substance') {
      state.ph = SUBSTANCES[value as string].ph
      shell.setValue('ph', state.ph)
    }
    update()
  },
  dragHint: L('Drag along the colour scale', 'रंग पैमाने पर खींचें'),
  grab: (x, y) => (x > view.x0 - 10 && x < view.x1 + 10 && y > view.barY - 50 && y < view.barY + 40 ? 'ph' : null),
  drag: (id, x) => shell.input(id, ((x - view.x0) / (view.x1 - view.x0)) * 15 - 0.5),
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
      state.ph = 7
      shell.setValue('ph', 7)
      shell.setValue('substance', 'water')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return 1 + Math.floor(Math.random() * 13)
}

function update(): void {
  const exp = state.ph % 1 === 0 ? `${-state.ph}` : `${-state.ph.toFixed(1)}`
  shell.setEquation(
    `\\begin{gathered} \\text{pH} = ${state.ph.toFixed(1)} \\\\ [H^+] = 10^{${exp}}\\ \\text{mol/L} \\end{gathered}`,
  )
  if (challenge && target !== null) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(state.ph - target) * 10)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
