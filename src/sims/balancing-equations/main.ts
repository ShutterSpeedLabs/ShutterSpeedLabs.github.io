import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

type Formula = { display: string; latex: string; atoms: Record<string, number> }

interface Reaction {
  id: string
  reactants: Formula[]
  products: Formula[]
  answer: number[]
}

const REACTIONS: Reaction[] = [
  {
    id: 'methane',
    reactants: [
      { display: 'CH₄', latex: 'CH_4', atoms: { C: 1, H: 4 } },
      { display: 'O₂', latex: 'O_2', atoms: { O: 2 } },
    ],
    products: [
      { display: 'CO₂', latex: 'CO_2', atoms: { C: 1, O: 2 } },
      { display: 'H₂O', latex: 'H_2O', atoms: { H: 2, O: 1 } },
    ],
    answer: [1, 2, 1, 2],
  },
  {
    id: 'propane',
    reactants: [
      { display: 'C₃H₈', latex: 'C_3H_8', atoms: { C: 3, H: 8 } },
      { display: 'O₂', latex: 'O_2', atoms: { O: 2 } },
    ],
    products: [
      { display: 'CO₂', latex: 'CO_2', atoms: { C: 1, O: 2 } },
      { display: 'H₂O', latex: 'H_2O', atoms: { H: 2, O: 1 } },
    ],
    answer: [1, 5, 3, 4],
  },
  {
    id: 'ethane',
    reactants: [
      { display: 'C₂H₆', latex: 'C_2H_6', atoms: { C: 2, H: 6 } },
      { display: 'O₂', latex: 'O_2', atoms: { O: 2 } },
    ],
    products: [
      { display: 'CO₂', latex: 'CO_2', atoms: { C: 1, O: 2 } },
      { display: 'H₂O', latex: 'H_2O', atoms: { H: 2, O: 1 } },
    ],
    answer: [2, 7, 4, 6],
  },
  {
    id: 'photosynthesis',
    reactants: [
      { display: 'CO₂', latex: 'CO_2', atoms: { C: 1, O: 2 } },
      { display: 'H₂O', latex: 'H_2O', atoms: { H: 2, O: 1 } },
    ],
    products: [
      { display: 'C₆H₁₂O₆', latex: 'C_6H_{12}O_6', atoms: { C: 6, H: 12, O: 6 } },
      { display: 'O₂', latex: 'O_2', atoms: { O: 2 } },
    ],
    answer: [6, 6, 1, 6],
  },
]

const ELEMENT_COLORS: Record<string, string> = {
  C: '#5b6b82',
  H: '#e8eef7',
  O: '#f25f5c',
}

const state = { coeffs: [1, 1, 1, 1], reaction: REACTIONS[0] }
let challenge = false

function totals(side: Formula[], coeffs: number[]): Record<string, number> {
  const sum: Record<string, number> = {}
  side.forEach((formula, i) => {
    for (const [el, n] of Object.entries(formula.atoms)) sum[el] = (sum[el] ?? 0) + n * coeffs[i]
  })
  return sum
}

function imbalance(): number {
  const left = totals(state.reaction.reactants, state.coeffs.slice(0, 2))
  const right = totals(state.reaction.products, state.coeffs.slice(2, 4))
  let diff = 0
  for (const el of new Set([...Object.keys(left), ...Object.keys(right)])) {
    diff += Math.abs((left[el] ?? 0) - (right[el] ?? 0))
  }
  return diff
}

/** All zeros also "match", but a reaction with no molecules is not balanced. */
const isBalanced = () => state.coeffs.every((c) => c > 0) && imbalance() === 0

function drawSpecies(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  formula: Formula,
  coeff: number,
): void {
  ctx.font = '700 17px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
  ctx.fillText(`${coeff || 0} × ${formula.display}`, x, y)
  let px = x
  const py = y + 22
  for (const [el, n] of Object.entries(formula.atoms)) {
    for (let i = 0; i < n * Math.min(coeff, 3); i++) {
      ctx.beginPath()
      ctx.arc(px + 6, py + 8, 5, 0, Math.PI * 2)
      ctx.fillStyle = ELEMENT_COLORS[el] ?? '#93a4bc'
      ctx.fill()
      ctx.strokeStyle = 'rgba(11, 15, 20, 0.6)'
      ctx.lineWidth = 1
      ctx.stroke()
      px += 13
    }
    px += 8
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const r = state.reaction
  const midX = w / 2
  const top = h * 0.22

  drawSpecies(ctx, 30, top, r.reactants[0], state.coeffs[0])
  drawSpecies(ctx, 30, top + 84, r.reactants[1], state.coeffs[1])
  drawSpecies(ctx, midX + 40, top, r.products[0], state.coeffs[2])
  drawSpecies(ctx, midX + 40, top + 84, r.products[1], state.coeffs[3])

  ctx.strokeStyle = 'rgba(76, 201, 240, 0.7)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(midX - 14, h * 0.34)
  ctx.lineTo(midX + 14, h * 0.34)
  ctx.lineTo(midX + 6, h * 0.34 - 7)
  ctx.moveTo(midX + 14, h * 0.34)
  ctx.lineTo(midX + 6, h * 0.34 + 7)
  ctx.stroke()

  const left = totals(r.reactants, state.coeffs.slice(0, 2))
  const right = totals(r.products, state.coeffs.slice(2, 4))
  const elements = [...new Set([...Object.keys(left), ...Object.keys(right)])].sort()
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
  ctx.fillText(L('Atoms', 'परमाणु'), 30, h * 0.62)
  elements.forEach((el, i) => {
    const lx = left[el] ?? 0
    const rx = right[el] ?? 0
    ctx.fillStyle = lx === rx ? '#4ade80' : '#f87171'
    ctx.fillText(`${el}: ${lx} = ${rx}`, 30, h * 0.62 + 24 + i * 20)
  })

  if (isBalanced()) {
    ctx.fillStyle = '#4ade80'
    ctx.font = '700 17px system-ui, sans-serif'
    ctx.fillText(L('Balanced!', 'संतुलित!'), midX - 42, 34)
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.55)'
  ctx.font = '11px system-ui, sans-serif'
  ctx.fillText(`${L('dots show the first molecules', 'बिंदु पहले अणु दिखाते हैं')} · ${L('colours = elements', 'रंग = तत्व')}`, 30, h - 24)
}

const shell = new SimShell({
  title: t('title.balancing-equations'),
  subtitle: t('sub.balancing-equations'),
  sliders: [1, 2, 3, 4].map((i) => ({
    id: `c${i}`,
    label: t(`bal.c${i}`),
    min: 0,
    max: 8,
    step: 1,
    value: 1,
    format: (v: number) => String(Math.round(v)),
  })),
  selects: [
    {
      id: 'reaction',
      label: t('bal.reaction'),
      options: REACTIONS.map((r) => ({
        value: r.id,
        label: `${r.reactants.map((f) => f.display).join(' + ')} → ${r.products.map((f) => f.display).join(' + ')}`,
      })),
      value: REACTIONS[0].id,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.balancing-equations',
  onInput: (id, value) => {
    if (id === 'reaction') {
      state.reaction = REACTIONS.find((r) => r.id === value) ?? REACTIONS[0]
      state.coeffs = [1, 1, 1, 1]
      for (let i = 0; i < 4; i++) shell.setValue(`c${i + 1}`, 1)
    } else {
      state.coeffs[Number(id.slice(1)) - 1] = Number(value)
    }
    update()
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
      if (challenge) startChallenge()
    }
    if (id === 'new') {
      challenge = true
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
      startChallenge()
    }
    if (id === 'reset') {
      challenge = false
      state.reaction = REACTIONS[0]
      state.coeffs = [1, 1, 1, 1]
      shell.setValue('reaction', REACTIONS[0].id)
      for (let i = 0; i < 4; i++) shell.setValue(`c${i + 1}`, 1)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function startChallenge(): void {
  state.reaction = REACTIONS[Math.floor(Math.random() * REACTIONS.length)]
  state.coeffs = [1, 1, 1, 1]
  shell.setValue('reaction', state.reaction.id)
  for (let i = 0; i < 4; i++) shell.setValue(`c${i + 1}`, 1)
}

function sideLatex(formulas: Formula[], coeffs: number[]): string {
  return formulas
    .map((f, i) => `${coeffs[i] === 1 ? '' : coeffs[i]}${f.latex}`)
    .join(' + ')
}

function update(): void {
  const r = state.reaction
  const eq = `${sideLatex(r.reactants, state.coeffs.slice(0, 2))} \\to ${sideLatex(r.products, state.coeffs.slice(2, 4))}`
  const missing = state.coeffs.some((c) => c === 0)
  const status = isBalanced()
    ? '\\checkmark'
    : missing
      ? `\\text{${L('every coefficient must be at least 1', 'हर गुणांक कम से कम 1 होना चाहिए')}}`
      : `\\text{Δ} = ${imbalance()}`
  shell.setEquation(`\\begin{gathered} ${eq} \\\\ ${status} \\end{gathered}`)
  // Almost balanced is not balanced, so it never counts as a win.
  const points = imbalance() === 0 ? 100 : Math.max(0, Math.min(85, 100 - imbalance() * 6))
  if (challenge) shell.showScore(true, missing ? 0 : points)
  else shell.showScore(false)
  shell.requestDraw()
}

update()
