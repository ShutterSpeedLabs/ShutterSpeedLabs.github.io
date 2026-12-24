import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'

interface Organelle {
  id: string
  name: string
  nameHi: string
  fn: string
  fnHi: string
}

const ANIMAL: Organelle[] = [
  { id: 'membrane', name: 'Cell membrane', nameHi: 'कोशिका झिल्ली', fn: 'Controls what enters and leaves the cell.', fnHi: 'कोशिका में क्या प्रवेश करे और निकले, यह नियंत्रित करती है।' },
  { id: 'cytoplasm', name: 'Cytoplasm', nameHi: 'कोशिकाद्रव्य', fn: 'Jelly-like fluid where organelles sit and reactions happen.', fnHi: 'जेली जैसा द्रव जिसमें अंगक रहते हैं और अभिक्रियाएँ होती हैं।' },
  { id: 'nucleus', name: 'Nucleus', nameHi: 'केंद्रक', fn: 'Stores DNA and controls the cell.', fnHi: 'DNA रखता है और कोशिका को नियंत्रित करता है।' },
  { id: 'mitochondria', name: 'Mitochondria', nameHi: 'सूत्रकणिका', fn: 'Makes ATP, the energy currency of the cell.', fnHi: 'ATP बनाती है, कोशिका की ऊर्जा मुद्रा।' },
  { id: 'ribosome', name: 'Ribosomes', nameHi: 'राइबोसोम', fn: 'Builds proteins from amino acids.', fnHi: 'अमीनो अम्लों से प्रोटीन बनाते हैं।' },
  { id: 'er', name: 'Endoplasmic reticulum', nameHi: 'अंतर्द्रव्यी जालिका', fn: 'Folds and transports proteins.', fnHi: 'प्रोटीन को मोड़ती और पहुँचाती है।' },
  { id: 'golgi', name: 'Golgi apparatus', nameHi: 'गोल्जी काय', fn: 'Packages and ships proteins.', fnHi: 'प्रोटीन को पैक और भेजता है।' },
  { id: 'lysosome', name: 'Lysosome', nameHi: 'लाइसोसोम', fn: 'Digests waste and worn-out parts.', fnHi: 'कचरा और टूटे भागों को पचाता है।' },
]

const PLANT: Organelle[] = [
  { id: 'wall', name: 'Cell wall', nameHi: 'कोशिका भित्ति', fn: 'Rigid support and protection outside the membrane.', fnHi: 'झिल्ली के बाहर कठोर सहारा और सुरक्षा।' },
  { id: 'membrane', name: 'Cell membrane', nameHi: 'कोशिका झिल्ली', fn: 'Controls what enters and leaves the cell.', fnHi: 'कोशिका में क्या प्रवेश करे और निकले, यह नियंत्रित करती है।' },
  { id: 'cytoplasm', name: 'Cytoplasm', nameHi: 'कोशिकाद्रव्य', fn: 'Jelly-like fluid where organelles sit.', fnHi: 'जेली जैसा द्रव जिसमें अंगक रहते हैं।' },
  { id: 'nucleus', name: 'Nucleus', nameHi: 'केंद्रक', fn: 'Stores DNA and controls the cell.', fnHi: 'DNA रखता है और कोशिका को नियंत्रित करता है।' },
  { id: 'chloroplast', name: 'Chloroplast', nameHi: 'हरितलवक', fn: 'Uses sunlight to make glucose in photosynthesis.', fnHi: 'प्रकाश संश्लेषण में सूर्य की रोशनी से ग्लूकोज़ बनाता है।' },
  { id: 'vacuole', name: 'Central vacuole', nameHi: 'केंद्रीय रिक्तिका', fn: 'Stores water and keeps the cell firm.', fnHi: 'जल रखती है और कोशिका को सख्त रखती है।' },
  { id: 'mitochondria', name: 'Mitochondria', nameHi: 'सूत्रकणिका', fn: 'Makes ATP, the energy currency of the cell.', fnHi: 'ATP बनाती है, कोशिका की ऊर्जा मुद्रा।' },
  { id: 'ribosome', name: 'Ribosomes', nameHi: 'राइबोसोम', fn: 'Builds proteins from amino acids.', fnHi: 'अमीनो अम्लों से प्रोटीन बनाते हैं।' },
]

const state = { cell: 'animal' as 'animal' | 'plant', organelle: 'nucleus' }
let challenge = false
let target: string | null = null
const view = { w: 0, h: 0 }

// Free ribosomes float in the cytoplasm. Animal: spread through the cell. Plant: [x, y] as a
// fraction of the canvas, measured from the cell's top-left corner, around the vacuole.
const ANIMAL_RIBOSOMES = Array.from({ length: 18 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 18) * 0.86
  return [0.36 * r * Math.cos(i * 2.4), 0.28 * r * Math.sin(i * 2.4)]
})
const PLANT_RIBOSOMES = [
  [0.03, 0.05], [0.05, 0.22], [0.03, 0.31], [0.06, 0.4], [0.09, 0.51], [0.24, 0.17], [0.25, 0.41], [0.24, 0.53],
  [0.31, 0.28], [0.31, 0.42], [0.65, 0.05], [0.67, 0.22], [0.65, 0.31], [0.68, 0.4], [0.66, 0.51], [0.5, 0.025],
]

/** Where each organelle is drawn, as [x, y, ring radius]. Keep in step with draw(). */
function markerFor(id: string, w: number, h: number): [number, number, number] {
  const cx = w / 2
  const cy = h * 0.4
  const left = cx - w * 0.36
  const top = cy - h * 0.28
  const u = Math.min(1, w / 800)
  if (state.cell === 'plant') {
    switch (id) {
      case 'wall': return [left - 14, cy, 8]
      case 'membrane': return [left, cy, 8]
      case 'nucleus': return [left + w * 0.16, top + h * 0.12, Math.min(w, h) * 0.1 + 6]
      case 'chloroplast': return [left + w * 0.18, top + h * 0.46, 28 * u + 4]
      case 'vacuole': return [cx + w * 0.11, cy, 34 * u + 4]
      case 'mitochondria': return [left + w * 0.27, top + h * 0.07, 24 * u + 4]
      case 'ribosome': return [left + w * PLANT_RIBOSOMES[2][0], top + h * PLANT_RIBOSOMES[2][1], 10]
      default: return [left + w * 0.27, top + h * 0.28, 20 * u + 4]
    }
  }
  switch (id) {
    case 'membrane': return [left, cy, 10]
    case 'nucleus': return [cx - w * 0.13, cy - h * 0.04, Math.min(w, h) * 0.13 + 6]
    case 'mitochondria': return [cx + w * 0.02, cy + h * 0.16, 28 * u + 4]
    case 'er': return [cx + w * 0.02 + 50 * u, cy + h * 0.02 + 14 * u, 48 * u + 4]
    case 'golgi': return [cx + w * 0.2, cy + h * -0.14 + 32 * u, 36 * u + 4]
    case 'lysosome': return [cx + w * 0.22, cy + h * 0.14, 16 * u + 4]
    case 'ribosome': return [cx + w * ANIMAL_RIBOSOMES[17][0], cy + h * ANIMAL_RIBOSOMES[17][1], 10]
    default: return [cx + w * 0.02, cy - h * 0.2, 24 * u + 4]
  }
}

/** The organelle at a point. Small ones win where they overlap a larger one. */
function organelleAt(x: number, y: number): string | null {
  const { w, h } = view
  const spots = list().map((o): [string, number, number, number] => [o.id, ...markerFor(o.id, w, h)])
  const more = (id: string, dx: number, dy: number, r: number) => spots.push([id, w / 2 + w * dx, h * (0.4 + dy), r])
  if (state.cell === 'plant') {
    more('chloroplast', -0.06, 0.22, 26)
    more('chloroplast', 0.31, -0.16, 26)
    more('vacuole', 0.11, -0.1, 60)
    more('vacuole', 0.11, 0.1, 60)
  } else {
    more('mitochondria', 0.12, 0.1, 26)
    more('mitochondria', 0.2, -0.02, 24)
    more('lysosome', 0.25, 0.05, 14)
  }
  const hits = spots.filter(([, sx, sy, r]) => near(x, y, sx, sy, Math.max(r, 14)))
  return hits.sort((a, b) => a[3] - b[3])[0]?.[0] ?? null
}

const list = () => (state.cell === 'plant' ? PLANT : ANIMAL)
const selected = () => list().find((o) => o.id === state.organelle) ?? list()[0]

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  const words = text.split(' ')
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y)
      y += lineHeight
      line = word
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x, y)
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const plant = state.cell === 'plant'
  const cx = w / 2
  const cy = h * 0.4
  const left = cx - w * 0.36
  const top = cy - h * 0.28
  const right = cx + w * 0.36
  const bottom = cy + h * 0.28
  const r = Math.min(w, h) * 0.1
  const u = Math.min(1, w / 800)
  Object.assign(view, { w, h })

  const hl = (id: string, color: string, fn: () => void) => {
    ctx.save()
    if (state.organelle === id) {
      ctx.shadowColor = color
      ctx.shadowBlur = 20
    }
    fn()
    ctx.restore()
  }

  if (plant) {
    hl('wall', '#a78bfa', () => {
      ctx.beginPath()
      ctx.roundRect(left - 14, top - 14, right - left + 28, bottom - top + 28, 26)
      ctx.fillStyle = 'rgba(167, 139, 250, 0.12)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.8)'
      ctx.lineWidth = 8
      ctx.stroke()
    })
    hl('membrane', '#93a4bc', () => {
      ctx.beginPath()
      ctx.roundRect(left, top, right - left, bottom - top, 18)
      ctx.strokeStyle = 'rgba(147, 164, 188, 0.8)'
      ctx.lineWidth = 2
      ctx.stroke()
    })
    hl('cytoplasm', '#4cc9f0', () => {
      ctx.beginPath()
      ctx.roundRect(left, top, right - left, bottom - top, 18)
      ctx.fillStyle = 'rgba(76, 201, 240, 0.07)'
      ctx.fill()
    })
    hl('vacuole', '#60a5fa', () => {
      ctx.beginPath()
      ctx.roundRect(cx - w * 0.04, top + 28, w * 0.3, bottom - top - 56, 16)
      ctx.fillStyle = 'rgba(96, 165, 250, 0.22)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.7)'
      ctx.lineWidth = 2
      ctx.stroke()
    })
    hl('nucleus', '#7c5cff', () => {
      ctx.beginPath()
      ctx.arc(left + w * 0.16, top + h * 0.12, r, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(124, 92, 255, 0.75)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(left + w * 0.16 + r * 0.3, top + h * 0.12 - r * 0.2, r * 0.32, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(232, 238, 247, 0.75)'
      ctx.fill()
    })
    hl('chloroplast', '#4ade80', () => {
      for (const [px, py] of [
        [left + w * 0.18, bottom - h * 0.1],
        [left + w * 0.3, bottom - h * 0.06],
        [left + w * 0.67, top + h * 0.12],
      ]) {
        ctx.beginPath()
        ctx.ellipse(px, py, 22 * u, 12 * u, -0.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(74, 222, 128, 0.75)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    })
    hl('mitochondria', '#f25f5c', () => {
      ctx.beginPath()
      ctx.ellipse(left + w * 0.27, top + h * 0.07, 20 * u, 11 * u, 0.4, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(242, 95, 92, 0.75)'
      ctx.fill()
    })
    hl('ribosome', '#f7b267', () => {
      for (const [px, py] of PLANT_RIBOSOMES) {
        ctx.beginPath()
        ctx.arc(left + w * px, top + h * py, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(247, 178, 103, 0.8)'
        ctx.fill()
      }
    })
  } else {
    hl('membrane', '#93a4bc', () => {
      ctx.beginPath()
      ctx.ellipse(cx, cy, w * 0.36, h * 0.28, 0, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(147, 164, 188, 0.85)'
      ctx.lineWidth = 3
      ctx.stroke()
    })
    hl('cytoplasm', '#4cc9f0', () => {
      ctx.beginPath()
      ctx.ellipse(cx, cy, w * 0.36, h * 0.28, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(76, 201, 240, 0.07)'
      ctx.fill()
    })
    hl('nucleus', '#7c5cff', () => {
      const nx = cx - w * 0.13
      const ny = cy - h * 0.04
      ctx.beginPath()
      ctx.arc(nx, ny, r * 1.3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(124, 92, 255, 0.75)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(nx + r * 0.35, ny - r * 0.25, r * 0.42, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(232, 238, 247, 0.8)'
      ctx.fill()
    })
    hl('er', '#4cc9f0', () => {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        for (let x = 0; x <= 100; x += 4) {
          const px = cx + w * 0.02 + x * u
          const py = cy + h * 0.02 + (i * 14 + Math.sin(x / 10) * 5) * u
          if (x === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.strokeStyle = 'rgba(76, 201, 240, 0.7)'
        ctx.lineWidth = 2
        ctx.stroke()
      }
    })
    hl('mitochondria', '#f25f5c', () => {
      for (const [px, py, rot] of [
        [cx + w * 0.12, cy + h * 0.1, -0.5],
        [cx + w * 0.2, cy - h * 0.02, 0.6],
        [cx + w * 0.02, cy + h * 0.16, 0.2],
      ]) {
        ctx.beginPath()
        ctx.ellipse(px, py, 24 * u, 12 * u, rot, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(242, 95, 92, 0.75)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(11, 15, 20, 0.5)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        for (let k = -1; k <= 1; k++) {
          ctx.moveTo(px - 16 * u, py + k * 5 * u)
          ctx.lineTo(px + 16 * u, py + k * 5 * u)
        }
        ctx.stroke()
      }
    })
    hl('golgi', '#4ade80', () => {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.arc(cx + w * 0.2, cy - h * 0.14 + i * 11 * u, (38 - i * 6) * u, Math.PI * 0.15, Math.PI * 0.85)
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)'
        ctx.lineWidth = 3
        ctx.stroke()
      }
    })
    hl('lysosome', '#f472b6', () => {
      for (const [px, py, rr] of [
        [cx + w * 0.22, cy + h * 0.14, 11],
        [cx + w * 0.25, cy + h * 0.05, 8],
      ]) {
        ctx.beginPath()
        ctx.arc(px, py, rr * u, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(244, 114, 182, 0.7)'
        ctx.fill()
      }
    })
    hl('ribosome', '#f7b267', () => {
      for (const [px, py] of ANIMAL_RIBOSOMES) {
        ctx.beginPath()
        ctx.arc(cx + w * px, cy + h * py, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(247, 178, 103, 0.8)'
        ctx.fill()
      }
    })
  }

  if (challenge && target) {
    const [px, py, ring] = markerFor(target, w, h)
    ctx.beginPath()
    ctx.arc(px, py, ring, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.lineWidth = 2.5
    ctx.setLineDash([6, 5])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = 'rgba(255, 130, 128, 1)'
    ctx.font = '700 18px system-ui, sans-serif'
    ctx.fillText('?', target === 'wall' ? px - ring - 14 : px + ring + 4, py - ring * 0.5)
  }

  const current = selected()
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.font = '700 16px system-ui, sans-serif'
  ctx.fillText(L(current.name, current.nameHi), 30, h * 0.82)
  ctx.fillStyle = 'rgba(160, 190, 230, 0.85)'
  ctx.font = '13px system-ui, sans-serif'
  wrapText(ctx, L(current.fn, current.fnHi), 30, h * 0.82 + 22, w - 60, 18)
}

const shell = new SimShell({
  title: t('title.cell-explorer'),
  subtitle: t('sub.cell-explorer'),
  selects: [
    {
      id: 'cell',
      label: t('cell.type'),
      options: [
        { value: 'animal', label: t('cell.animal') },
        { value: 'plant', label: t('cell.plant') },
      ],
      value: state.cell,
    },
    {
      id: 'organelle',
      label: t('cell.organelle'),
      options: ANIMAL.map((o) => ({ value: o.id, label: L(o.name, o.nameHi) })),
      value: state.organelle,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.cell-explorer',
  onInput: (id, value) => {
    if (id === 'cell') {
      state.cell = value as 'animal' | 'plant'
      state.organelle = list()[0].id
      shell.setOptions(
        'organelle',
        list().map((o) => ({ value: o.id, label: L(o.name, o.nameHi) })),
      )
      shell.setValue('organelle', state.organelle)
      if (challenge) target = randomTarget()
    } else if (id === 'organelle') {
      state.organelle = value as string
    }
    update()
  },
  dragHint: L('Tap a part of the cell', 'कोशिका के किसी भाग पर टैप करें'),
  // In a challenge the ring already marks the spot, so tapping it would give the answer away.
  grab: (x, y) => (challenge ? null : organelleAt(x, y)),
  drag: (id, _x, _y, start) => {
    if (start) shell.input('organelle', id)
  },
  onButton: (id) => {
    if (id === 'challenge') {
      challenge = !challenge
      if (challenge) target = randomTarget()
      shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    }
    if (id === 'new') {
      challenge = true
      target = randomTarget()
      shell.setButtonLabel('challenge', t('shell.exitChallenge'))
    }
    if (id === 'reset') {
      challenge = false
      target = null
      state.cell = 'animal'
      state.organelle = 'nucleus'
      shell.setValue('cell', 'animal')
      shell.setOptions('organelle', ANIMAL.map((o) => ({ value: o.id, label: L(o.name, o.nameHi) })))
      shell.setValue('organelle', 'nucleus')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function randomTarget(): string {
  const items = list()
  return items[Math.floor(Math.random() * items.length)].id
}

function update(): void {
  const current = selected()
  shell.setEquation(
    `\\begin{gathered} \\text{${t(`cell.${state.cell}`)}} \\\\ \\text{${L(current.name, current.nameHi)}} \\end{gathered}`,
  )
  if (challenge && target) shell.showScore(true, state.organelle === target ? 100 : 0)
  else shell.showScore(false)
  shell.requestDraw()
}

update()
