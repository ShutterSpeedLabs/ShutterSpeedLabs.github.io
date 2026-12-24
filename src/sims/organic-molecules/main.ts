import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { write } from '../../lib/draw'
import { getLocale, L, t } from '../../lib/i18n'
import { atoms, BOILING, LONGEST, mass, name, place, type Family } from '../../lib/organic'
import { SimShell } from '../../lib/shell'

const START = { family: 'alkane' as Family, carbons: 3, position: 1 }
const FAMILIES: Record<Family, [string, string]> = { alkane: ['Alkane', 'ऐल्केन'], alkene: ['Alkene', 'ऐल्कीन'], alcohol: ['Alcohol', 'ऐल्कोहॉल'], acid: ['Carboxylic acid', 'कार्बोक्सिलिक अम्ल'] }
const state = { ...START }
let challenge = false
let target: { family: Family; carbons: number; position: number } | null = null

const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const GREEN = '#4ade80'
const RED = '#f87171'
const BLUE = '#4cc9f0'
const ORANGE = '#f7b267'

const called = (molecule: typeof START) => name(molecule.family, molecule.carbons, molecule.position, getLocale() === 'hi')
/** A double bond needs two carbon atoms and starts at the last but one at most. */
const at = () => Math.min(state.position, state.family === 'alkene' ? state.carbons - 1 : state.carbons)
const boiling = () => BOILING[state.family][state.carbons - 1]

function drawMolecule(ctx: CanvasRenderingContext2D, w: number, top: number, tall: number): void {
  const n = state.carbons
  const acid = state.family === 'acid'
  const gap = Math.min(86, (w - 60) / (n + (acid ? 1.6 : 1.4)))
  const y = top + tall / 2
  const left = w / 2 - ((n - 1 + (acid ? 0.5 : 0)) * gap) / 2
  const size = Math.max(11, Math.min(24, gap * 0.34))
  const up = gap * 0.78
  const bond = (x1: number, y1: number, x2: number, y2: number, lines = 1, color = PALE) => {
    const long = Math.hypot(x2 - x1, y2 - y1)
    const [ux, uy] = [(x2 - x1) / long, (y2 - y1) / long]
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    for (let i = 0; i < lines; i++) {
      const off = (i - (lines - 1) / 2) * size * 0.36
      ctx.beginPath()
      ctx.moveTo(x1 + ux * size * 0.72 - uy * off, y1 + uy * size * 0.72 + ux * off)
      ctx.lineTo(x2 - ux * size * 0.72 - uy * off, y2 - uy * size * 0.72 + ux * off)
      ctx.stroke()
    }
  }
  const atom = (symbol: string, x: number, py: number, color: string) => write(ctx, symbol, x, py + size * 0.36, color, { size, align: 'center', weight: 800 })
  const X = (i: number) => left + (i - 1) * gap
  const double = state.family === 'alkene' ? at() : 0
  for (let i = 1; i <= n; i++) {
    const x = X(i)
    atom('C', x, y, PALE)
    if (i < n) bond(x, y, X(i + 1), y, i === double ? 2 : 1, i === double ? GREEN : PALE)
    if (acid && i === n) {
      // The acid group: one oxygen with a double bond, and OH.
      bond(x, y, x + gap * 0.55, y - up * 0.8, 2, RED)
      atom('O', x + gap * 0.55, y - up * 0.8, RED)
      bond(x, y, x + gap * 0.55, y + up * 0.8, 1, RED)
      atom('OH', x + gap * 0.55 + size * 0.3, y + up * 0.8, RED)
      if (n === 1) {
        bond(x, y, x - gap * 0.8, y)
        atom('H', x - gap * 0.8, y, BLUE)
      }
      continue
    }
    // Every carbon atom has four bonds; what is left over goes to hydrogen.
    const chain = (i > 1 ? 1 : 0) + (i < n ? 1 : 0) + (double && (i === double || i === double + 1) ? 1 : 0)
    const spots: [number, number][] = [[0, -up], [0, up], [-gap * 0.8, 0], [gap * 0.8, 0]]
    const open = spots.filter(([dx]) => !(dx < 0 && i > 1) && !(dx > 0 && i < n)).slice(0, 4 - chain)
    open.forEach(([dx, dy], k) => {
      const oxygen = state.family === 'alcohol' && i === at() && k === 0
      bond(x, y, x + dx, y + dy, 1, oxygen ? RED : PALE)
      atom(oxygen ? 'OH' : 'H', x + dx + (oxygen ? size * 0.3 : 0), y + dy, oxygen ? RED : BLUE)
    })
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 48 : 8
  const half = (h - top) * 0.52
  drawMolecule(ctx, w, top + 6, half - 40)
  write(ctx, called(state), w / 2, top + half - 4, GREEN, { size: narrow ? 19 : 27, align: 'center', weight: 700, width: w })

  // Boiling points: they climb with the length of the chain.
  const list = BOILING[state.family]
  const box = { x: narrow ? 38 : 54, y: top + half + 26, w: w - (narrow ? 50 : 70), h: h - top - half - 58 }
  const Y = (value: number) => box.y + ((300 - value) / 480) * box.h
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.25)'
  ctx.lineWidth = 1
  for (const value of [-100, 0, 100, 200]) {
    ctx.beginPath()
    ctx.moveTo(box.x, Y(value))
    ctx.lineTo(box.x + box.w, Y(value))
    ctx.stroke()
    write(ctx, String(value).replace('-', '−'), box.x - 6, Y(value) + 4, MUTED, { size: 11, align: 'right', weight: 500 })
  }
  ctx.strokeStyle = ORANGE
  ctx.setLineDash([6, 5])
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(box.x, Y(25))
  ctx.lineTo(box.x + box.w, Y(25))
  ctx.stroke()
  ctx.setLineDash([])
  const each = box.w / LONGEST
  list.forEach((value, i) => {
    const x = box.x + (i + 0.5) * each
    const chosen = i + 1 === state.carbons
    if (value !== null) {
      ctx.fillStyle = chosen ? GREEN : value < 25 ? 'rgba(167, 139, 250, 0.7)' : 'rgba(76, 201, 240, 0.7)'
      const zero = Y(-180)
      ctx.fillRect(x - each * 0.3, Y(value), each * 0.6, zero - Y(value))
      if (chosen || !narrow) write(ctx, `${value} °C`.replace('-', '−'), x, Y(value) - 5, chosen ? GREEN : PALE, { size: narrow ? 12 : 13, align: 'center', weight: chosen ? 700 : 500, width: w })
    }
    write(ctx, `C${'₁₂₃₄₅₆₇₈'[i]}`, x, box.y + box.h + 18, chosen ? GREEN : MUTED, { size: 13, align: 'center', weight: 700 })
  })
  write(ctx, L('boiling point (°C)', 'क्वथनांक (°C)'), box.x, box.y - 9, MUTED, { size: 12 })
  write(ctx, L('dashed: room temperature', 'टूटी रेखा: कमरे का तापमान'), w - 12, box.y - 9, ORANGE, { size: 12, align: 'right' })
  if (challenge && target) targetBadge(ctx, `${L('Build', 'बनाएँ')}: ${called(target)}`, w)
}

const shell = new SimShell({
  title: t('title.organic-molecules'),
  subtitle: t('sub.organic-molecules'),
  selects: [{ id: 'family', label: L('Family', 'कुल'), options: (Object.keys(FAMILIES) as Family[]).map((value) => ({ value, label: L(...FAMILIES[value]) })), value: START.family }],
  sliders: [
    { id: 'carbons', label: L('Carbon atoms in the chain', 'श्रृंखला में कार्बन परमाणु'), min: 1, max: LONGEST, step: 1, value: START.carbons },
    { id: 'position', label: L('Place of the OH group or double bond', 'OH समूह या द्विआबंध का स्थान'), min: 1, max: LONGEST, step: 1, value: START.position },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.organic-molecules',
  onInput: (id, value) => {
    Object.assign(state, { [id]: id === 'family' ? String(value) : Number(value) })
    limits()
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      limits()
      Object.assign(state, START)
      for (const key of ['family', 'carbons', 'position'] as const) shell.setValue(key, START[key])
      limits()
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) {
        const pick = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1))
        const before = target && called(target)
        do {
          const family = (Object.keys(FAMILIES) as Family[])[pick(0, 3)]
          const carbons = pick(2, LONGEST)
          target = { family, carbons, position: family === 'alcohol' || family === 'alkene' ? pick(1, Math.max(1, Math.floor(carbons / 2))) : 1 }
        } while (called(target) === before || called(target) === called(state))
      }
    }
    update()
  },
  draw,
})

/** There is no alkene with one carbon atom, and no place beyond the end of the chain. */
function limits(): void {
  shell.setSliderBounds('carbons', state.family === 'alkene' ? 2 : 1, LONGEST)
  state.carbons = Number(shell.values.carbons)
  const last = state.family === 'alcohol' ? state.carbons : state.family === 'alkene' ? state.carbons - 1 : 1
  shell.setSliderBounds('position', 1, Math.max(1, last))
  state.position = Number(shell.values.position)
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { C, H, O } = atoms(state.family, state.carbons)
  const sub = (symbol: string, count: number) => (count ? `\\text{${symbol}}${count > 1 ? `_{${count}}` : ''}` : '')
  const point = boiling()
  const group = place(state.family, state.carbons, state.position)
  // The table holds boiling points for the group at the end of the chain only.
  const known = point !== null && group === 1
  shell.setEquation(
    `\\begin{gathered} ${sub('C', C)}${sub('H', H)}${sub('O', O)} \\\\ M = ${mass(state.family, state.carbons).toFixed(1)}\\ \\text{g/mol} \\\\ \\text{${known ? (point < 25 ? L('a gas at room temperature', 'कमरे के ताप पर गैस') : L('a liquid at room temperature', 'कमरे के ताप पर द्रव')) : L('the chart shows the form with place 1', 'आलेख स्थान 1 वाला रूप दिखाता है')}} \\end{gathered}`,
  )
  let points = 0
  if (target) {
    if (state.family === target.family) points += 45
    points += Math.max(0, 40 - 10 * Math.abs(state.carbons - target.carbons))
    if (called(state) === called(target)) points = 100
  }
  shell.showScore(challenge && target !== null, Math.min(points, 100))
  shell.requestDraw()
}

limits()
update()
