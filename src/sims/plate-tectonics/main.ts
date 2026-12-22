import '../../styles/global.css'
import { arrow } from '../../lib/draw'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

type Boundary = 'divergent' | 'convergent' | 'transform'

const FEATURES: Record<Boundary, { en: string; hi: string }> = {
  divergent: { en: 'mid-ocean ridge, rift valley, shallow quakes', hi: 'मध्य-महासागरीय कटक, भ्रंश घाटी, उथले भूकंप' },
  convergent: { en: 'trench, volcanoes, mountains, deep quakes', hi: 'खाई, ज्वालामुखी, पर्वत, गहरे भूकंप' },
  transform: { en: 'fault line, offset roads, strong quakes', hi: 'भ्रंश रेखा, विस्थापित सड़कें, तीव्र भूकंप' },
}

const state = { type: 'convergent' as Boundary, speed: 3 }
let challenge = false
let target: Boundary | null = null

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const crustY = h * 0.34
  const crustH = 22
  const cx = w / 2
  const gap = 18 + state.speed * 4

  const mantle = ctx.createLinearGradient(0, crustY, 0, h)
  mantle.addColorStop(0, 'rgba(247, 178, 103, 0.22)')
  mantle.addColorStop(1, 'rgba(242, 95, 92, 0.28)')
  ctx.fillStyle = mantle
  ctx.fillRect(0, crustY + crustH, w, h - crustY - crustH)

  ctx.fillStyle = 'rgba(139, 110, 86, 0.9)'
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.25)'
  ctx.lineWidth = 1

  const star = (x: number, y: number, size: number) => {
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 === 0 ? size : size * 0.45
      const px = x + Math.cos(ang) * r
      const py = y + Math.sin(ang) * r
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fillStyle = 'rgba(242, 95, 92, 0.95)'
    ctx.fill()
  }

  const label = (text: string, x: number, y: number, color = 'rgba(232, 238, 247, 0.9)') => {
    ctx.fillStyle = color
    ctx.font = '600 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(text, x, y)
    ctx.textAlign = 'left'
  }

  if (state.type === 'divergent') {
    ctx.fillRect(0, crustY, cx - gap, crustH)
    ctx.fillRect(cx + gap, crustY, w - cx - gap, crustH)
    ctx.beginPath()
    ctx.moveTo(cx - gap, crustY)
    ctx.lineTo(cx, crustY - 26)
    ctx.lineTo(cx + gap, crustY)
    ctx.fillStyle = 'rgba(139, 110, 86, 0.9)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.75)'
    ctx.lineWidth = 3
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(cx - 10 + i * 10, h - 10)
      ctx.quadraticCurveTo(cx - 26 + i * 26, crustY + 70, cx - 6 + i * 8, crustY + 8)
      ctx.stroke()
    }
    arrow(ctx, cx - gap - 20, crustY - 34, cx - gap - 70, crustY - 34, '#4cc9f0', 2.5)
    arrow(ctx, cx + gap + 20, crustY - 34, cx + gap + 70, crustY - 34, '#4cc9f0', 2.5)
    star(cx - gap - 10, crustY + 40, 7)
    star(cx + gap + 10, crustY + 52, 6)
    label(L('rift', 'भ्रंश'), cx, crustY - 40)
    label(L('magma rises', 'मैग्मा ऊपर'), cx + 70, crustY + 90, 'rgba(247, 178, 103, 0.9)')
  } else if (state.type === 'convergent') {
    ctx.fillRect(cx + 20, crustY, w - cx - 20, crustH)
    ctx.beginPath()
    ctx.moveTo(0, crustY)
    ctx.lineTo(cx + 20, crustY)
    ctx.lineTo(cx - 40, h * 0.86)
    ctx.lineTo(cx - 130, h * 0.86)
    ctx.lineTo(0, crustY + 120)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    for (let i = 0; i < 4; i++) {
      const px = cx - 20 - i * 26
      const py = crustY + 40 + i * 44
      star(px, py, 6 - i * 0.6)
    }
    ctx.beginPath()
    ctx.moveTo(cx + 46, crustY)
    ctx.lineTo(cx + 26, crustY - 46)
    ctx.lineTo(cx + 76, crustY)
    ctx.closePath()
    ctx.fillStyle = 'rgba(139, 110, 86, 0.95)'
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(cx + 44, crustY - 46)
    ctx.lineTo(cx + 54, crustY - 88)
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.85)'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx + 54, crustY - 92, 10, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.fill()
    arrow(ctx, cx - 120, crustY - 34, cx - 60, crustY - 34, '#4cc9f0', 2.5)
    arrow(ctx, cx + 120, crustY - 34, cx + 60, crustY - 34, '#4cc9f0', 2.5)
    label(L('trench', 'खाई'), cx + 8, crustY + 24, 'rgba(160, 190, 230, 0.9)')
    label(L('volcano', 'ज्वालामुखी'), cx + 100, crustY - 96, 'rgba(247, 178, 103, 0.95)')
  } else {
    ctx.fillRect(0, crustY, cx, crustH)
    ctx.fillRect(cx, crustY + 12, w - cx, crustH)
    ctx.strokeStyle = 'rgba(242, 95, 92, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, crustY - 10)
    ctx.lineTo(cx, h)
    ctx.stroke()
    arrow(ctx, cx - 60, crustY - 30, cx - 10, crustY - 30, '#4cc9f0', 2.5)
    arrow(ctx, cx + 60, crustY - 30, cx + 10, crustY - 30, '#4cc9f0', 2.5)
    star(cx - 12, crustY + 60, 7)
    star(cx + 14, crustY + 96, 6)
    label(L('fault', 'भ्रंश'), cx, crustY - 40, 'rgba(242, 95, 92, 0.95)')
  }

  ctx.fillStyle = 'rgba(160, 190, 230, 0.75)'
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillText(`${t('plate.mantle')}`, 16, h - 20)

  if (challenge && target) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 330, 12, 316, 32, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${t('plate.clues')} ${L(FEATURES[target].en, FEATURES[target].hi)}`, w - 320, 32)
  }
}

const shell = new SimShell({
  title: t('title.plate-tectonics'),
  subtitle: t('sub.plate-tectonics'),
  sliders: [
    { id: 'speed', label: t('plate.speed'), min: 1, max: 8, step: 1, value: state.speed, format: (v) => `${Math.round(v)} cm/yr` },
  ],
  selects: [
    {
      id: 'type',
      label: t('plate.type'),
      options: [
        { value: 'divergent', label: t('plate.divergent') },
        { value: 'convergent', label: t('plate.convergent') },
        { value: 'transform', label: t('plate.transform') },
      ],
      value: state.type,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.plate-tectonics',
  onInput: (id, value) => {
    if (id === 'speed') state.speed = Number(value)
    else if (id === 'type') state.type = value as Boundary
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
      Object.assign(state, { type: 'convergent', speed: 3 })
      shell.setValue('speed', 3)
      shell.setValue('type', 'convergent')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): Boundary {
  const options: Boundary[] = ['divergent', 'convergent', 'transform']
  return options[Math.floor(Math.random() * options.length)]
}

function update(): void {
  shell.setEquation(
    `\\begin{gathered} \\text{${state.type} boundary} \\\\ v = ${state.speed}\\ \\text{cm/yr} \\end{gathered}`,
  )
  if (challenge && target) shell.showScore(true, state.type === target ? 100 : 0)
  else shell.showScore(false)
  shell.requestDraw()
}

update()
