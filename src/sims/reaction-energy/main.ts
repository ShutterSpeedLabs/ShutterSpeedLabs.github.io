import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow, write } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

/** Heat of reaction in kJ for one mole. Negative: heat is given out. */
const REACTIONS = {
  neutral: { en: 'Acid and alkali', hi: 'अम्ल और क्षार', formula: '\\text{HCl} + \\text{NaOH}', energy: -57.1 },
  calcium: { en: 'Calcium chloride dissolves', hi: 'कैल्सियम क्लोराइड घुलता है', formula: '\\text{CaCl}_2\\ (s \\to aq)', energy: -81.3 },
  ammonium: { en: 'Ammonium nitrate dissolves', hi: 'अमोनियम नाइट्रेट घुलता है', formula: '\\text{NH}_4\\text{NO}_3\\ (s \\to aq)', energy: 25.7 },
  ethanol: { en: 'Alcohol burns under the water', hi: 'पानी के नीचे ऐल्कोहॉल जलता है', formula: '\\text{C}_2\\text{H}_5\\text{OH} + 3\\,\\text{O}_2', energy: -1367 },
}
type Reaction = keyof typeof REACTIONS
const START = { reaction: 'neutral' as Reaction, catalyst: 'no', amount: 0.1, water: 200 }
const ROOM = 25
const HEAT = 4.18
const state = { ...START }
let challenge = false
let target: number | null = null

const reaction = () => REACTIONS[state.reaction]
/** kJ given to the water, and the temperature it reaches if nothing is lost. */
const heat = () => -reaction().energy * state.amount
const rise = () => (heat() * 1000) / (state.water * HEAT)
const end = () => Math.max(0, Math.min(100, ROOM + rise()))
const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const WARM = '#f87171'
const COLD = '#4cc9f0'

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 54 : 20
  const gives = reaction().energy < 0
  const color = gives ? WARM : COLD

  // Energy profile. The heights are drawn for comparing, not to scale.
  const chart = narrow ? { x: 16, y: top, w: w - 32, h: h * 0.46 } : { x: 30, y: top + 10, w: w * 0.56, h: h - top - 62 }
  const step = 0.16 + 0.24 * Math.min(1, Math.log10(Math.abs(reaction().energy)) / 3.2)
  const before = gives ? 0.42 : 0.66
  const after = before + (gives ? step : -step)
  const peak = Math.min(before, after) - (state.catalyst === 'yes' ? 0.12 : 0.27)
  const Y = (part: number) => chart.y + part * chart.h
  const X = (part: number) => chart.x + part * chart.w
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(chart.x, chart.y)
  ctx.lineTo(chart.x, chart.y + chart.h)
  ctx.lineTo(chart.x + chart.w, chart.y + chart.h)
  ctx.stroke()
  write(ctx, L('energy', 'ऊर्जा'), chart.x + 6, chart.y + 10, MUTED, { size: 12 })
  write(ctx, L('course of the reaction →', 'अभिक्रिया की प्रगति →'), chart.x + chart.w, chart.y + chart.h + 17, MUTED, { size: 12, align: 'right' })
  const path = (high: number) => {
    ctx.beginPath()
    ctx.moveTo(X(0.04), Y(before))
    ctx.lineTo(X(0.26), Y(before))
    ctx.bezierCurveTo(X(0.38), Y(before), X(0.4), Y(high), X(0.5), Y(high))
    ctx.bezierCurveTo(X(0.6), Y(high), X(0.62), Y(after), X(0.74), Y(after))
    ctx.lineTo(X(0.97), Y(after))
    ctx.stroke()
  }
  if (state.catalyst === 'yes') {
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
    ctx.setLineDash([6, 6])
    path(Math.min(before, after) - 0.27)
    ctx.setLineDash([])
  }
  ctx.strokeStyle = '#f7b267'
  ctx.lineWidth = 4
  path(peak)
  const size = narrow ? 12 : 14
  write(ctx, L('start', 'आरंभ'), X(0.05), Y(before) - 9, PALE, { size })
  write(ctx, L('end', 'अंत'), X(0.96), Y(after) + (gives ? 20 : -10), PALE, { size, align: 'right' })
  arrow(ctx, X(0.5), Y(before), X(0.5), Y(peak) + 6, '#a78bfa', 2.5)
  write(ctx, L('push needed to start', 'आरंभ के लिए ऊर्जा'), X(0.5), Y(Math.min(before, after) - 0.27) - 9, '#a78bfa', { size, align: 'center', width: w })
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.4)'
  ctx.lineWidth = 1.2
  ctx.setLineDash([4, 5])
  ctx.beginPath()
  ctx.moveTo(X(0.26), Y(before))
  ctx.lineTo(X(0.86), Y(before))
  ctx.stroke()
  ctx.setLineDash([])
  arrow(ctx, X(0.84), Y(before), X(0.84), Y(after), color, 4)
  write(ctx, `${reaction().energy > 0 ? '+' : '−'}${Math.abs(reaction().energy)} kJ/mol`, X(gives ? 1 : 0.82), gives ? Y(before) - 9 : Y((before + after) / 2) + 5, color, { size, align: 'right', weight: 700 })

  // Calorimeter: a cup of water that takes the heat, or gives it.
  const cup = narrow ? { x: w * 0.12, y: h * 0.46 + top + 40, w: w * 0.3, h: h * 0.54 - top - 74 } : { x: w * 0.69, y: h * 0.4, w: w * 0.18, h: h * 0.42 }
  const level = 0.35 + (state.water / 500) * 0.55
  const warmth = (end() - ROOM) / 75
  ctx.fillStyle = `rgba(76, 201, 240, ${0.45 - Math.max(0, warmth) * 0.3})`
  ctx.fillRect(cup.x, cup.y + cup.h * (1 - level), cup.w, cup.h * level)
  ctx.fillStyle = warmth > 0 ? `rgba(248, 113, 113, ${Math.min(0.7, warmth)})` : `rgba(120, 140, 255, ${Math.min(0.6, -warmth * 2)})`
  ctx.fillRect(cup.x, cup.y + cup.h * (1 - level), cup.w, cup.h * level)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(cup.x, cup.y)
  ctx.lineTo(cup.x, cup.y + cup.h)
  ctx.lineTo(cup.x + cup.w, cup.y + cup.h)
  ctx.lineTo(cup.x + cup.w, cup.y)
  ctx.stroke()
  const [tx, bulb] = [cup.x + cup.w * 0.62, cup.y + cup.h - 16]
  const tube = cup.h * (narrow ? 1.0 : 1.15)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.beginPath()
  ctx.roundRect(tx - 6, bulb - tube, 12, tube, 6)
  ctx.fill()
  ctx.fillStyle = WARM
  ctx.beginPath()
  ctx.arc(tx, bulb, 9, 0, Math.PI * 2)
  ctx.fill()
  const long = (tube - 8) * (0.06 + 0.92 * (end() / 100))
  ctx.fillRect(tx - 2.5, bulb - long, 5, long)
  const side = narrow ? { x: w * 0.48, y: cup.y + 16, align: 'left' as const } : { x: w * 0.78, y: h * 0.4 - cup.h * 0.15 - 30, align: 'center' as const }
  write(ctx, `${ROOM} °C → ${end().toFixed(1)} °C`, side.x, side.y, color, { size: narrow ? 16 : 20, align: side.align, weight: 700, width: w })
  const words = ROOM + rise() > 100 ? L('the water boils', 'पानी उबलने लगता है') : ROOM + rise() < 0 ? L('the water begins to freeze', 'पानी जमने लगता है') : gives ? L('gives out heat', 'ऊष्मा देती है') : L('takes in heat', 'ऊष्मा लेती है')
  write(ctx, words, side.x, narrow ? side.y + 24 : h - 26, PALE, { size: narrow ? 13 : 15, align: side.align, width: w })
  if (challenge && target !== null) targetBadge(ctx, `${L('Bring the water to', 'पानी को पहुँचाएँ')} ${target} °C`, w)
}

const shell = new SimShell({
  title: t('title.reaction-energy'),
  subtitle: t('sub.reaction-energy'),
  selects: [
    { id: 'reaction', label: L('Reaction', 'अभिक्रिया'), options: Object.entries(REACTIONS).map(([value, { en, hi }]) => ({ value, label: L(en, hi) })), value: START.reaction },
    { id: 'catalyst', label: L('Catalyst', 'उत्प्रेरक'), options: [{ value: 'no', label: L('Without', 'बिना') }, { value: 'yes', label: L('With', 'के साथ') }], value: START.catalyst },
  ],
  sliders: [
    { id: 'amount', label: L('Amount that reacts', 'अभिक्रिया करने वाली मात्रा'), min: 0.01, max: 0.3, step: 0.01, value: START.amount, format: (v) => `${v.toFixed(2)} mol` },
    { id: 'water', label: L('Water in the cup', 'कप में पानी'), min: 100, max: 500, step: 10, value: START.water, format: (v) => `${v} g` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.reaction-energy',
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'reaction' || id === 'catalyst' ? String(value) : Number(value) })
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['reaction', 'catalyst', 'amount', 'water'] as const) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = [12, 15, 18, 35, 40, 45, 50, 55, 60, 70][Math.floor(Math.random() * 10)]
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { energy, formula } = reaction()
  const change = `${rise() < 0 ? '-' : '+'}${Math.abs(rise()).toFixed(1)}`
  shell.setEquation(
    `\\begin{gathered} ${formula}: \\quad \\Delta H = ${energy > 0 ? '+' : ''}${energy} \\\\ q = ${state.amount.toFixed(2)} \\times ${Math.abs(energy)} = ${Math.abs(heat()).toFixed(2)}\\ \\text{kJ} \\\\ \\Delta T = \\dfrac{q}{m c} = ${change}\\ ^\\circ\\text{C} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(end() - target)
  shell.showScore(challenge && target !== null, off <= 0.7 ? 100 : Math.max(0, Math.round(88 - off * 1.5)))
  shell.requestDraw()
}

update()
