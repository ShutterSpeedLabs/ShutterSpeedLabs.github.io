import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

const state = { number: 345 }
let challenge = false
let target: number | null = null

const digits = () => ({
  hundreds: Math.floor(state.number / 100),
  tens: Math.floor(state.number / 10) % 10,
  ones: state.number % 10,
})

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const { hundreds, tens, ones } = digits()
  const cell = 6
  const flat = cell * 10

  // On phones, shrink the blocks to fit but keep the labels readable.
  const fit = Math.min(1, w / 620, h / 400)
  const [W, H] = [w / fit, h / fit]
  const label = Math.min(1.45, 1 / fit)
  ctx.save()
  ctx.scale(fit, fit)

  const drawFlat = (x: number, y: number) => {
    ctx.fillStyle = 'rgba(76, 201, 240, 0.18)'
    ctx.fillRect(x, y, flat, flat)
    ctx.strokeStyle = 'rgba(76, 201, 240, 0.7)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath()
      ctx.moveTo(x + i * cell, y)
      ctx.lineTo(x + i * cell, y + flat)
      ctx.moveTo(x, y + i * cell)
      ctx.lineTo(x + flat, y + i * cell)
      ctx.stroke()
    }
  }

  const drawRod = (x: number, y: number) => {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.18)'
    ctx.fillRect(x, y, cell, flat)
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.75)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath()
      ctx.moveTo(x, y + i * cell)
      ctx.lineTo(x + cell, y + i * cell)
      ctx.stroke()
    }
    ctx.strokeRect(x, y, cell, flat)
  }

  const drawCube = (x: number, y: number) => {
    ctx.fillStyle = 'rgba(74, 222, 128, 0.3)'
    ctx.fillRect(x, y, cell, cell)
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.8)'
    ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1)
  }

  const hx = 34
  const hy = 90
  for (let i = 0; i < hundreds; i++) drawFlat(hx + (i % 3) * (flat + 14), hy + Math.floor(i / 3) * (flat + 14))
  const tx = W * 0.45
  for (let i = 0; i < tens; i++) drawRod(tx + (i % 5) * 16, hy + Math.floor(i / 5) * (flat + 10))
  const ox = W * 0.72
  for (let i = 0; i < ones; i++) drawCube(ox + (i % 5) * 14, hy + Math.floor(i / 5) * 14)

  ctx.font = `600 ${13 * label}px system-ui, sans-serif`
  ctx.fillStyle = 'rgba(76, 201, 240, 0.9)'
  ctx.fillText(`${hundreds} ${L('hundreds', 'सैकड़े')}`, hx, hy + flat * 3 + 40)
  ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
  ctx.fillText(`${tens} ${L('tens', 'दहाई')}`, tx, hy + flat * 2 + 40)
  ctx.fillStyle = 'rgba(74, 222, 128, 0.9)'
  ctx.fillText(`${ones} ${L('ones', 'इकाई')}`, ox, hy + flat + 40)

  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.font = '700 30px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(String(state.number), W / 2, 44)

  ctx.font = `600 ${15 * label}px system-ui, sans-serif`
  ctx.fillStyle = 'rgba(160, 190, 230, 0.85)'
  ctx.fillText(`${hundreds} × 100 + ${tens} × 10 + ${ones} × 1`, W / 2, H - 26)
  ctx.textAlign = 'left'
  ctx.restore()

  if (challenge && target !== null) {
    const th = Math.floor(target / 100)
    const tt = Math.floor(target / 10) % 10
    const to = target % 10
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 330, 12, 316, 32, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('place.target')} ${th} × 100 + ${tt} × 10 + ${to} × 1`, w - 320, 32)
  }
}

const shell = new SimShell({
  title: t('title.place-value'),
  subtitle: t('sub.place-value'),
  sliders: [
    { id: 'number', label: t('place.number'), min: 0, max: 999, step: 1, value: state.number, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.place-value',
  onInput: (id, value) => {
    if (id === 'number') state.number = Number(value)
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
      state.number = 345
      shell.setValue('number', 345)
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  return Math.floor(Math.random() * 1000)
}

function update(): void {
  const { hundreds, tens, ones } = digits()
  shell.setEquation(
    `\\begin{gathered} ${state.number} = ${hundreds} \\times 100 + ${tens} \\times 10 + ${ones} \\times 1 \\\\ \\text{${L(`${hundreds}H + ${tens}T + ${ones}O`, `${hundreds} सै + ${tens} द + ${ones} इ`)}} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(state.number - target) / 9)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
