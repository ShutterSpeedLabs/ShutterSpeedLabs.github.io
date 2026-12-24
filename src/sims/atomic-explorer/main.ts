import '../../styles/global.css'
import { elementName } from '../../lib/elements'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

interface ElementInfo {
  symbol: string
  name: string
  z: number
  neutrons: number
}

const ELEMENTS: ElementInfo[] = [
  { symbol: 'H', name: 'Hydrogen', z: 1, neutrons: 0 },
  { symbol: 'He', name: 'Helium', z: 2, neutrons: 2 },
  { symbol: 'Li', name: 'Lithium', z: 3, neutrons: 4 },
  { symbol: 'Be', name: 'Beryllium', z: 4, neutrons: 5 },
  { symbol: 'B', name: 'Boron', z: 5, neutrons: 6 },
  { symbol: 'C', name: 'Carbon', z: 6, neutrons: 6 },
  { symbol: 'N', name: 'Nitrogen', z: 7, neutrons: 7 },
  { symbol: 'O', name: 'Oxygen', z: 8, neutrons: 8 },
  { symbol: 'F', name: 'Fluorine', z: 9, neutrons: 10 },
  { symbol: 'Ne', name: 'Neon', z: 10, neutrons: 10 },
  { symbol: 'Na', name: 'Sodium', z: 11, neutrons: 12 },
  { symbol: 'Cl', name: 'Chlorine', z: 17, neutrons: 18 },
]

const state = { element: ELEMENTS[5], neutrons: 6 }
let challenge = false
let target: ElementInfo | null = null

function shells(electrons: number): number[] {
  const caps = [2, 8, 8, 18]
  const out: number[] = []
  let left = electrons
  for (const cap of caps) {
    if (left <= 0) break
    const take = Math.min(cap, left)
    out.push(take)
    left -= take
  }
  return out
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const cx = narrow ? w / 2 : w * 0.38
  const cy = narrow ? h * 0.36 : h * 0.52
  const el = state.element
  const protonDots = Math.min(el.z, 18)

  const nucleusR = 34 + Math.min(18, (el.z + state.neutrons) * 0.7)
  const shellCount = el.z <= 2 ? 1 : el.z <= 10 ? 2 : 3
  const maxR = nucleusR + 26 + (shellCount - 1) * 34
  const fit = narrow ? Math.min(1, (w * 0.44) / maxR, (h * 0.64) / (2 * maxR)) : 1
  ctx.beginPath()
  ctx.arc(cx, cy, nucleusR * fit, 0, Math.PI * 2)
  ctx.fillStyle = '#111722'
  ctx.fill()
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.4)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  const dot = (px: number, py: number, color: string, label: string) => {
    ctx.beginPath()
    ctx.arc(cx + px, cy + py, 7, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.fillStyle = '#04121a'
    ctx.font = '700 9px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, cx + px, cy + py + 0.5)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }

  let placed = 0
  const place = (count: number, color: string, label: string) => {
    for (let i = 0; i < count; i++) {
      const ang = (placed / Math.max(1, el.z + state.neutrons)) * Math.PI * 2 * 2.4
      const rad = (placed % 3) * 9 * fit
      dot(Math.cos(ang) * rad * 1.6, Math.sin(ang) * rad * 1.6, color, label)
      placed++
    }
  }
  place(protonDots, '#f25f5c', 'p')
  place(state.neutrons, '#9fb3c8', 'n')

  const counts = shells(el.z)
  counts.forEach((count, shellIndex) => {
    const radius = (nucleusR + 26 + shellIndex * 34) * fit
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.45)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 - Math.PI / 2
      const px = cx + Math.cos(ang) * radius
      const py = cy + Math.sin(ang) * radius
      ctx.beginPath()
      ctx.arc(px, py, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#4cc9f0'
      ctx.fill()
      ctx.strokeStyle = '#04121a'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  })

  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '700 26px system-ui, sans-serif'
  ctx.fillText(el.symbol, cx - 14, cy + 9)

  const rows: [string, string][] = [
    [L('Element', 'तत्व'), `${elementName(el)} (${el.symbol})`],
    [`${L('Protons', 'प्रोटॉन')}`, String(el.z)],
    [`${L('Neutrons', 'न्यूट्रॉन')}`, String(state.neutrons)],
    [`${L('Electrons', 'इलेक्ट्रॉन')}`, String(el.z)],
    [`${L('Mass number', 'द्रव्यमान संख्या')}`, String(el.z + state.neutrons)],
    [`${L('Shells', 'कोश')}`, counts.join(', ')],
  ]
  if (narrow) {
    rows.forEach(([label, value], i) => {
      const x = i % 2 === 0 ? 16 : w / 2 + 8
      const y = h * 0.7 + Math.floor(i / 2) * 30
      ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
      ctx.font = '600 10px system-ui, sans-serif'
      ctx.fillText(label, x, y)
      ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
      ctx.font = '700 13px system-ui, sans-serif'
      ctx.fillText(value, x, y + 16)
    })
  } else {
    const bx = w * 0.72
    rows.forEach(([label, value], i) => {
      const y = h * 0.24 + i * 30
      ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
      ctx.font = '600 12px system-ui, sans-serif'
      ctx.fillText(label, bx, y)
      ctx.fillStyle = 'rgba(232, 238, 247, 0.92)'
      ctx.font = '700 15px system-ui, sans-serif'
      ctx.fillText(value, bx + Math.min(150, w * 0.14), y)
    })
  }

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
    ctx.fillText(`${L('Target', 'लक्ष्य')}: ${target.symbol}`, w - 200, 33)
  }
}

const shell = new SimShell({
  title: t('title.atomic-explorer'),
  subtitle: t('sub.atomic-explorer'),
  sliders: [
    { id: 'neutrons', label: t('atom.neutrons'), min: 0, max: 25, step: 1, value: state.neutrons, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'element',
      label: t('atom.element'),
      options: ELEMENTS.map((e) => ({ value: String(e.z), label: `${e.symbol} · ${elementName(e)}` })),
      value: String(state.element.z),
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.atomic-explorer',
  onInput: (id, value) => {
    if (id === 'element') {
      state.element = ELEMENTS.find((e) => e.z === Number(value)) ?? ELEMENTS[0]
      state.neutrons = state.element.neutrons
      shell.setValue('neutrons', state.neutrons)
    } else if (id === 'neutrons') {
      state.neutrons = Number(value)
    }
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
      state.element = ELEMENTS[5]
      state.neutrons = 6
      shell.setValue('element', '6')
      shell.setValue('neutrons', 6)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): ElementInfo {
  return ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)]
}

function update(): void {
  const el = state.element
  shell.setEquation(
    `\\begin{gathered} {}^{${el.z + state.neutrons}}_{${el.z}}\\mathrm{${el.symbol}} \\qquad ${shells(el.z).join(',\\ ')} \\\\ A = ${el.z + state.neutrons} \\qquad Z = ${el.z} \\end{gathered}`,
  )
  if (challenge && target) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(el.z - target.z) * 10)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
