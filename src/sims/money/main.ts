import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const CURRENCIES = {
  rupee: { sign: '₹', tex: '\\text{₹}', notes: [100, 50, 20, 10], coins: [5, 2, 1] },
  dollar: { sign: '$', tex: '\\$', notes: [100, 50, 20, 10, 5], coins: [1] },
  pound: { sign: '£', tex: '\\text{£}', notes: [50, 20, 10, 5], coins: [2, 1] },
}
type Currency = keyof typeof CURRENCIES

const START = { currency: 'rupee' as Currency, price: 37, paid: 0 }
const MAX_PAID = 200
const COLORS: Record<number, string> = { 100: '#a78bfa', 50: '#4cc9f0', 20: '#f7b267', 10: '#f472b6', 5: '#4ade80' }

const state = { ...START }
let challenge = false
let target: number | null = null
/** Where the money to tap is, from the last drawing. */
let tray: { value: number; x: number; y: number; w: number; h: number }[] = []

const money = () => CURRENCIES[state.currency]
const pieces = () => [...money().notes, ...money().coins]
const isNote = (value: number) => money().notes.includes(value)
const change = () => state.paid - state.price

/** The fewest notes and coins that make an amount. */
function split(amount: number): number[] {
  const out: number[] = []
  for (const value of pieces()) {
    for (; amount >= value; amount -= value) out.push(value)
  }
  return out
}

function drawPiece(ctx: CanvasRenderingContext2D, value: number, x: number, y: number, size: number): number {
  const wide = isNote(value) ? size * 1.7 : size
  ctx.beginPath()
  if (isNote(value)) ctx.roundRect(x, y, wide, size, 5)
  else ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2)
  ctx.fillStyle = isNote(value) ? COLORS[value] : '#c9d3e0'
  ctx.globalAlpha = 0.28
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = isNote(value) ? COLORS[value] : '#c9d3e0'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.font = `700 ${size * 0.42}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(isNote(value) ? `${money().sign}${value}` : String(value), x + wide / 2, y + size / 2 + 1)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  return wide
}

/** A row of money that wraps at the right edge. */
function drawRow(ctx: CanvasRenderingContext2D, values: number[], x: number, y: number, size: number, right: number): void {
  let [cx, cy] = [x, y]
  for (const value of values) {
    const wide = isNote(value) ? size * 1.7 : size
    if (cx + wide > right) {
      cx = x
      cy += size + 5
    }
    cx += drawPiece(ctx, value, cx, cy, size) + 6
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const { sign } = money()
  const size = narrow ? 25 : 40
  const left = narrow ? 12 : 28
  const text = (words: string, x: number, y: number, color = 'rgba(160, 190, 230, 0.9)', px = narrow ? 13 : 16) => {
    ctx.fillStyle = color
    ctx.font = `700 ${px}px system-ui, sans-serif`
    ctx.fillText(words, x, y)
  }

  // The thing to buy, with its price tag.
  const boxW = narrow ? 86 : 150
  const boxH = narrow ? 86 : 150
  const top = narrow ? 14 : 30
  ctx.font = `${boxH * 0.56}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.textAlign = 'center'
  ctx.fillText(['🍎', '🖍️', '📘', '⚽', '🎒'][Math.min(4, Math.floor(state.price / 21))], left + boxW / 2, top + boxH * 0.58)
  ctx.textAlign = 'left'
  text(`${sign}${state.price}`, left + boxW * 0.28, top + boxH * 0.92, '#f7b267', narrow ? 20 : 30)

  const px = left + boxW + (narrow ? 12 : 34)
  text(`${L('Paid', 'दिया')}: ${sign}${state.paid}`, px, top + 14)
  drawRow(ctx, split(state.paid), px, top + 24, size * 0.86, w - 12)

  const mid = top + boxH + (narrow ? 14 : 36)
  const due = change()
  if (due < 0) text(L(`${sign}${-due} more to pay`, `${sign}${-due} और देने हैं`), left, mid + 16, '#f87171', narrow ? 15 : 19)
  else {
    text(`${L('Change', 'वापसी')}: ${sign}${due}`, left, mid + 16, '#4ade80', narrow ? 15 : 19)
    drawRow(ctx, split(due), left, mid + 26, size * 0.86, w - 12)
  }

  // Tap this money to pay.
  const y = h - size - 16
  text(L('Tap to pay', 'देने के लिए छुएँ'), left, y - 12)
  tray = []
  let x = left
  for (const value of pieces()) {
    const wide = drawPiece(ctx, value, x, y, size)
    tray.push({ value, x, y, w: wide, h: size })
    x += wide + (narrow ? 5 : 12)
  }

  if (challenge && target !== null) targetBadge(ctx, L(`Make the change ${sign}${target}`, `वापसी ${sign}${target} बनाएँ`), w)
}

const shell = new SimShell({
  title: t('title.money'),
  subtitle: t('sub.money'),
  sliders: [
    { id: 'price', label: L('Price', 'दाम'), min: 1, max: 100, step: 1, value: START.price },
    { id: 'paid', label: L('Money paid', 'दिया गया पैसा'), min: 0, max: MAX_PAID, step: 1, value: START.paid },
  ],
  selects: [
    {
      id: 'currency',
      label: L('Currency', 'मुद्रा'),
      options: [
        { value: 'rupee', label: L('₹ Rupees', '₹ रुपये') },
        { value: 'dollar', label: L('$ Dollars', '$ डॉलर') },
        { value: 'pound', label: L('£ Pounds', '£ पाउंड') },
      ],
      value: START.currency,
    },
  ],
  buttons: [
    { id: 'back', label: L('Take the money back', 'पैसे वापस लें') },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.money',
  dragHint: L('Tap notes and coins to pay', 'देने के लिए नोट और सिक्के छुएँ'),
  onInput: (id, value) => {
    if (id === 'currency') state.currency = value as Currency
    else state[id as 'price' | 'paid'] = Number(value)
    update()
  },
  grab: (x, y) => String(tray.find((p) => x >= p.x - 4 && x <= p.x + p.w + 4 && y >= p.y - 6 && y <= p.y + p.h + 6)?.value ?? '') || null,
  drag: (value, _x, _y, start) => {
    if (start) shell.input('paid', Math.min(MAX_PAID, state.paid + Number(value)))
  },
  onButton: (id) => {
    if (id === 'back') setPaid(0)
    else if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      shell.setValue('currency', START.currency)
      shell.setValue('price', START.price)
      setPaid(0)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        state.price = 11 + Math.floor(Math.random() * 80)
        shell.setValue('price', state.price)
        target = 1 + Math.floor(Math.random() * 40)
        setPaid(0)
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function setPaid(amount: number): void {
  state.paid = amount
  shell.setValue('paid', amount)
}

function update(): void {
  const { price, paid } = state
  const { tex } = money()
  shell.setEquation(
    change() < 0
      ? `\\begin{gathered} ${price} - ${paid} = ${-change()} \\\\ ${tex}${-change()}\\ \\text{${L('more to pay', 'और देने हैं')}} \\end{gathered}`
      : `\\begin{gathered} ${paid} - ${price} = ${change()} \\\\ \\text{${L('change', 'वापसी')}} = ${tex}${change()} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(change() - target)
  shell.showScore(challenge && target !== null, off === 0 ? 100 : Math.max(0, 85 - off * 2))
  shell.requestDraw()
}

update()
