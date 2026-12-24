import '../../styles/global.css'
import { elementName } from '../../lib/elements'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

interface El {
  symbol: string
  name: string
  radius: number
  col: number
  row: number
}

// Calculated atomic radii (Clementi et al., 1967), one consistent set so trends compare fairly.
const ELEMENTS: El[] = [
  { symbol: 'H', name: 'Hydrogen', radius: 53, col: 0, row: 0 },
  { symbol: 'He', name: 'Helium', radius: 31, col: 7, row: 0 },
  { symbol: 'Li', name: 'Lithium', radius: 167, col: 0, row: 1 },
  { symbol: 'Be', name: 'Beryllium', radius: 112, col: 1, row: 1 },
  { symbol: 'B', name: 'Boron', radius: 87, col: 2, row: 1 },
  { symbol: 'C', name: 'Carbon', radius: 67, col: 3, row: 1 },
  { symbol: 'N', name: 'Nitrogen', radius: 56, col: 4, row: 1 },
  { symbol: 'O', name: 'Oxygen', radius: 48, col: 5, row: 1 },
  { symbol: 'F', name: 'Fluorine', radius: 42, col: 6, row: 1 },
  { symbol: 'Ne', name: 'Neon', radius: 38, col: 7, row: 1 },
  { symbol: 'Na', name: 'Sodium', radius: 190, col: 0, row: 2 },
  { symbol: 'Mg', name: 'Magnesium', radius: 145, col: 1, row: 2 },
  { symbol: 'Al', name: 'Aluminium', radius: 118, col: 2, row: 2 },
  { symbol: 'Si', name: 'Silicon', radius: 111, col: 3, row: 2 },
  { symbol: 'P', name: 'Phosphorus', radius: 98, col: 4, row: 2 },
  { symbol: 'S', name: 'Sulfur', radius: 88, col: 5, row: 2 },
  { symbol: 'Cl', name: 'Chlorine', radius: 79, col: 6, row: 2 },
  { symbol: 'Ar', name: 'Argon', radius: 71, col: 7, row: 2 },
  { symbol: 'K', name: 'Potassium', radius: 243, col: 0, row: 3 },
  { symbol: 'Ca', name: 'Calcium', radius: 194, col: 1, row: 3 },
]

/** Modern groups run 1–18. UK courses still use 1–7 and 0, so show both where they differ. */
function groupLatex({ col }: El): string {
  const group = col < 2 ? col + 1 : col + 11
  const uk = col === 7 ? 0 : col + 1
  return group === uk ? String(group) : `${group}\\ (\\text{${L('UK', 'ब्रिटेन')}: } ${uk})`
}

const state = { z: 6 }
let challenge = false
let target: El | null = null
const view = { ox: 0, oy: 0, cell: 1 }

const el = () => ELEMENTS[state.z - 1]

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const cell = Math.min((w - 80) / 8, (h * 0.52) / 4)
  const narrow = w < 560
  const ox = narrow ? 14 : 40
  const oy = narrow ? 12 : 36
  Object.assign(view, { ox, oy, cell })
  ELEMENTS.forEach((e, i) => {
    const x = ox + e.col * cell
    const y = oy + e.row * cell
    const selected = i + 1 === state.z
    ctx.beginPath()
    ctx.roundRect(x + 3, y + 3, cell - 6, cell - 6, 8)
    ctx.fillStyle = selected ? 'rgba(76, 201, 240, 0.9)' : 'rgba(19, 27, 39, 0.9)'
    ctx.fill()
    ctx.strokeStyle = selected ? '#fff' : 'rgba(160, 190, 230, 0.25)'
    ctx.lineWidth = selected ? 2 : 1
    ctx.stroke()
    ctx.fillStyle = selected ? '#04121a' : 'rgba(232, 238, 247, 0.8)'
    ctx.font = `700 ${Math.max(11, cell * 0.32)}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText(e.symbol, x + cell / 2, y + cell / 2 + 5)
    ctx.font = '10px system-ui, sans-serif'
    ctx.fillStyle = selected ? 'rgba(4, 18, 26, 0.75)' : 'rgba(147, 164, 188, 0.7)'
    ctx.fillText(String(i + 1), x + cell / 2, y + cell - 8)
    ctx.textAlign = 'left'
  })

  const infoY = oy + 4 * cell + (narrow ? 24 : 34)
  const cur = el()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
  ctx.font = '700 16px system-ui, sans-serif'
  ctx.fillText(`${cur.symbol} · ${elementName(cur)} · Z = ${state.z}`, ox, infoY)

  const barW = Math.min(420, w - 120)
  ctx.fillStyle = 'rgba(10, 18, 32, 0.9)'
  ctx.fillRect(ox, infoY + 14, barW, 14)
  ctx.fillStyle = '#4cc9f0'
  ctx.fillRect(ox, infoY + 14, (barW * cur.radius) / 250, 14)
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.35)'
  ctx.strokeRect(ox + 0.5, infoY + 14.5, barW - 1, 13)
  ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`${L('atomic radius', 'परमाणु त्रिज्या')} ≈ ${cur.radius} pm`, ox, infoY + 48)

  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillText(L('radius falls across a period →', 'आवर्त में त्रिज्या घटती है →'), ox, infoY + 70)

  if (challenge && target) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 210, 14, 196, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target', 'लक्ष्य')}: Z = ${ELEMENTS.indexOf(target) + 1} (${target.symbol})`, w - 200, 33)
  }
}

const shell = new SimShell({
  title: t('title.periodic-trends'),
  subtitle: t('sub.periodic-trends'),
  sliders: [
    { id: 'z', label: t('per.z'), min: 1, max: 20, step: 1, value: state.z, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.periodic-trends',
  onInput: (id, value) => {
    if (id === 'z') state.z = Number(value)
    update()
  },
  dragHint: L('Tap an element', 'किसी तत्व पर टैप करें'),
  grab: (x, y) => {
    const col = Math.floor((x - view.ox) / view.cell)
    const row = Math.floor((y - view.oy) / view.cell)
    const i = ELEMENTS.findIndex((e) => e.col === col && e.row === row)
    return i < 0 ? null : String(i + 1)
  },
  drag: (z, _x, _y, start) => {
    if (start) shell.input('z', Number(z))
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
      state.z = 6
      shell.setValue('z', 6)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): El {
  return ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)]
}

function update(): void {
  const cur = el()
  shell.setEquation(
    `\\begin{gathered} {}_{${state.z}}\\mathrm{${cur.symbol}} \\qquad r \\approx ${cur.radius}\\ \\text{pm} \\\\ \\text{${L('period', 'आवर्त')}} = ${cur.row + 1} \\qquad \\text{${L('group', 'समूह')}} = ${groupLatex(cur)} \\end{gathered}`,
  )
  if (challenge && target) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(state.z - (ELEMENTS.indexOf(target) + 1)) * 8)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
