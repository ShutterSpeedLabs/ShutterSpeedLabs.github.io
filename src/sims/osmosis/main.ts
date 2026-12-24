import '../../styles/global.css'
import { arrow } from '../../lib/draw'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const INSIDE_SOLUTE = 50
const state = { outside: 50, cell: 'plant' as 'plant' | 'animal' }
let volume = 1
let lastTime = 0
let lastEq = 0
let challenge = false
let target: number | null = null

const inside = () => INSIDE_SOLUTE / volume
const eqVolume = () => Math.min(1.6, Math.max(0.45, INSIDE_SOLUTE / Math.max(5, state.outside)))

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const bx = 40
  const by = 40
  const bw = w - 80
  const bh = h - 120

  ctx.beginPath()
  ctx.roundRect(bx, by, bw, bh, 18)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.06)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.45)'
  ctx.lineWidth = 2
  ctx.stroke()

  const dots = Math.round(state.outside * 1.2)
  for (let i = 0; i < dots; i++) {
    const px = bx + 16 + ((i * 53) % (bw - 32))
    const py = by + 16 + ((i * 37) % (bh - 32))
    ctx.beginPath()
    ctx.arc(px, py, 3, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(167, 139, 250, 0.5)'
    ctx.fill()
  }

  const cx = bx + bw / 2
  const cy = by + bh / 2
  const plant = state.cell === 'plant'
  const vis = Math.min(1.12, Math.max(0.5, volume))

  // The cell and its arrows are 440 × 230 units; shrink them together on small screens.
  const fit = Math.min(1, bw / 440, bh / 230)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(fit, fit)
  ctx.translate(-cx, -cy)

  if (plant) {
    ctx.beginPath()
    ctx.roundRect(cx - 130, cy - 95, 260, 190, 16)
    ctx.fillStyle = 'rgba(74, 222, 128, 0.1)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)'
    ctx.lineWidth = 8
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, cy, 110 * vis, 80 * vis, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(76, 201, 240, 0.18)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.9)'
    ctx.lineWidth = 3
    ctx.stroke()
  } else {
    const radius = 85 * Math.sqrt(vis)
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(76, 201, 240, 0.18)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.9)'
    ctx.lineWidth = 3
    ctx.stroke()
  }

  ctx.beginPath()
  ctx.arc(cx + 18, cy - 10, 14, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(124, 92, 255, 0.75)'
  ctx.fill()

  const diff = state.outside - inside()
  const flowing = Math.abs(diff) >= 4
  if (flowing) {
    // Water moves towards the more concentrated side.
    const len = 30 + Math.min(1, Math.abs(diff) / 60) * 50
    for (const side of [-1, 1]) {
      const near = cx + side * 140
      const far = near + side * len
      for (const dy of [-34, 0, 34]) {
        if (diff > 0) arrow(ctx, near, cy + dy, far, cy + dy, 'rgba(76, 201, 240, 0.85)', 2)
        else arrow(ctx, far, cy + dy, near, cy + dy, 'rgba(76, 201, 240, 0.85)', 2)
      }
    }
  }

  if (plant && volume > 1.01) {
    ctx.fillStyle = 'rgba(74, 222, 128, 0.9)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(L('turgor pressure', 'स्फीति दाब'), cx - 48, cy + 114)
  }
  ctx.restore()

  const kind =
    state.outside > INSIDE_SOLUTE
      ? L('hypertonic', 'अतिपरासरणी')
      : state.outside < INSIDE_SOLUTE
        ? L('hypotonic', 'अल्पपरासरणी')
        : L('isotonic', 'समपरासरणी')
  const flow = !flowing
    ? L('no net water flow', 'जल का शुद्ध प्रवाह नहीं')
    : diff > 0
      ? L('water leaves', 'जल बाहर जाता है')
      : L('water enters', 'जल भीतर आता है')
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '600 14px system-ui, sans-serif'
  ctx.fillText(`${kind}: ${flow}`, bx + 16, by + bh + 26)

  if (challenge && target !== null) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 230, 14, 216, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('osm.target')} ${target.toFixed(2)}`, w - 220, 33)
  }
}

function loop(now: number): void {
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  const settling = Math.abs(eqVolume() - volume) > 0.0005
  volume += (eqVolume() - volume) * Math.min(1, dt * 1.5)
  shell.requestDraw()
  if (settling && now - lastEq > 150) {
    update()
    lastEq = now
  }
  requestAnimationFrame(loop)
}

const shell = new SimShell({
  title: t('title.osmosis'),
  subtitle: t('sub.osmosis'),
  sliders: [
    { id: 'outside', label: t('osm.outside'), min: 0, max: 100, step: 5, value: state.outside, format: (v) => String(Math.round(v)) },
  ],
  selects: [
    {
      id: 'cell',
      label: t('osm.cell'),
      options: [
        { value: 'plant', label: t('osm.plant') },
        { value: 'animal', label: t('osm.animal') },
      ],
      value: state.cell,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.osmosis',
  onInput: (id, value) => {
    if (id === 'outside') state.outside = Number(value)
    else if (id === 'cell') state.cell = value as 'plant' | 'animal'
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
      Object.assign(state, { outside: 50, cell: 'plant' })
      volume = 1
      shell.setValue('outside', 50)
      shell.setValue('cell', 'plant')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.round((0.6 + Math.random() * 0.8) * 100) / 100
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} c_{out} = ${state.outside} \\qquad c_{in} = ${inside().toFixed(1)} \\\\ \\text{${L('volume', 'आयतन')}} = ${(volume * 100).toFixed(0)}\\% \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(volume - target) * 100)), Math.abs(volume - eqVolume()) < 0.02)
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
requestAnimationFrame(loop)
