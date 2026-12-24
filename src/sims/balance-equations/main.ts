import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { t, L } from '../../lib/i18n'

const state = { a: 2, b: 3, c: 9, x: 3 }
let challenge = false
let target: { x: number } | null = null

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const left = state.a * state.x + state.b
  const right = state.c
  const diff = left - right
  const tilt = Math.max(-10, Math.min(10, diff * 2)) * (Math.PI / 180)

  const cx = w / 2
  const beamY = h * 0.3
  const half = Math.min(w * 0.34, 260)
  const baseY = h - 36

  ctx.fillStyle = 'rgba(160, 190, 230, 0.22)'
  ctx.beginPath()
  ctx.moveTo(cx, beamY + 8)
  ctx.lineTo(cx - 44, baseY)
  ctx.lineTo(cx + 44, baseY)
  ctx.closePath()
  ctx.fill()

  const exL = cx - half * Math.cos(tilt)
  const eyL = beamY + half * Math.sin(tilt)
  const exR = cx + half * Math.cos(tilt)
  const eyR = beamY - half * Math.sin(tilt)

  ctx.strokeStyle = 'rgba(232, 238, 247, 0.85)'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(exL, eyL)
  ctx.lineTo(exR, eyR)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, beamY, 7, 0, Math.PI * 2)
  ctx.fillStyle = '#4cc9f0'
  ctx.fill()

  const panDrop = 58
  const trayY = (y: number) => y + panDrop
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(exL, eyL)
  ctx.lineTo(exL, trayY(eyL))
  ctx.moveTo(exR, eyR)
  ctx.lineTo(exR, trayY(eyR))
  ctx.stroke()

  const tray = (x: number, y: number) => {
    ctx.fillStyle = 'rgba(160, 190, 230, 0.16)'
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.5)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(x - 66, y)
    ctx.lineTo(x + 66, y)
    ctx.lineTo(x + 50, y + 16)
    ctx.lineTo(x - 50, y + 16)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  tray(exL, trayY(eyL))
  tray(exR, trayY(eyR))

  const drawUnits = (x: number, base: number, count: number) => {
    const perRow = 10
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / perRow)
      const col = i % perRow
      const inRow = Math.min(perRow, count - row * perRow)
      const px = x - ((inRow - 1) * 14) / 2 + col * 14
      const py = base - 10 - row * 14
      ctx.beginPath()
      ctx.arc(px, py, 5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(247, 178, 103, 0.9)'
      ctx.fill()
    }
  }

  const drawBoxes = (x: number, base: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const px = x - ((count - 1) * 20) / 2 + i * 20
      ctx.fillStyle = 'rgba(76, 201, 240, 0.9)'
      ctx.fillRect(px - 8, base - 16, 16, 16)
      ctx.fillStyle = '#04121a'
      ctx.font = '700 10px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('x', px, base - 4)
      ctx.textAlign = 'left'
    }
  }

  const leftTrayY = trayY(eyL)
  const rightTrayY = trayY(eyR)
  const unitRows = Math.ceil(Math.max(state.b, state.c) / 10)
  drawUnits(exL, leftTrayY, state.b)
  drawBoxes(exL, leftTrayY - 10 - unitRows * 14 - 6, state.a)
  drawUnits(exR, rightTrayY, state.c)

  ctx.font = '700 15px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = diff === 0 ? '#4ade80' : 'rgba(232, 238, 247, 0.85)'
  ctx.fillText(String(left), exL, leftTrayY + 40)
  ctx.fillText(String(right), exR, rightTrayY + 40)
  ctx.textAlign = 'left'

  if (diff === 0) {
    ctx.fillStyle = '#4ade80'
    ctx.font = '600 13px system-ui, sans-serif'
    ctx.fillText(L('Balanced!', 'संतुलित!'), cx - 30, 26)
  }
}

const shell = new SimShell({
  title: t('title.balance-equations'),
  subtitle: t('sub.balance-equations'),
  sliders: [
    { id: 'a', label: t('balance.a'), min: 1, max: 5, step: 1, value: state.a, format: (v) => String(Math.round(v)) },
    { id: 'b', label: t('balance.b'), min: 0, max: 10, step: 1, value: state.b, format: (v) => String(Math.round(v)) },
    { id: 'c', label: t('balance.c'), min: 0, max: 20, step: 1, value: state.c, format: (v) => String(Math.round(v)) },
    { id: 'x', label: t('balance.x'), min: 0, max: 8, step: 1, value: state.x, format: (v) => String(Math.round(v)) },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.balance-equations',
  onInput: (id, value) => {
    if (id === 'a') state.a = Number(value)
    else if (id === 'b') state.b = Number(value)
    else if (id === 'c') state.c = Number(value)
    else if (id === 'x') state.x = Number(value)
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
      Object.assign(state, { a: 2, b: 3, c: 9, x: 3 })
      for (const key of ['a', 'b', 'c', 'x'] as const) shell.setValue(key, state[key])
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): { x: number } {
  const a = 1 + Math.floor(Math.random() * 5)
  const x = 1 + Math.floor(Math.random() * Math.min(6, Math.floor(20 / a)))
  const b = Math.floor(Math.random() * (Math.min(10, 20 - a * x) + 1))
  const c = a * x + b
  state.a = a
  state.b = b
  state.c = c
  state.x = 0
  shell.setValue('a', a)
  shell.setValue('b', b)
  shell.setValue('c', c)
  shell.setValue('x', 0)
  return { x }
}

function update(): void {
  const left = state.a * state.x + state.b
  const right = state.c
  const lhs = `${state.a}x${state.b > 0 ? ` + ${state.b}` : ''}`
  shell.setEquation(
    `\\begin{gathered} ${lhs} = ${state.c} \\\\ x = ${state.x} \\qquad \\text{${L('left', 'बायाँ')}} = ${left} \\qquad \\text{${L('right', 'दायाँ')}} = ${right} \\end{gathered}`,
  )
  if (challenge && target) shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(left - right) * 10)))
  else shell.showScore(false)
  shell.requestDraw()
}

update()
