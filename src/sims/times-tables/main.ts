import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { handle, near } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { rows: 4, cols: 6 }
const MAX = 10
const state = { ...START }
let challenge = false
let target: number | null = null
const view = { x: 0, y: 0, cell: 1 }

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const { rows, cols } = state
  const top = 54
  // Room for all ten rows and columns, so the dots do not change size while dragging.
  const cell = Math.min((w - 110) / MAX, (h - top - 58) / MAX)
  const left = (w - cell * MAX - 40) / 2
  Object.assign(view, { x: left, y: top, cell })

  ctx.fillStyle = 'rgba(160, 190, 230, 0.12)'
  for (let r = 0; r < MAX; r++) {
    for (let c = 0; c < MAX; c++) {
      ctx.beginPath()
      ctx.arc(left + (c + 0.5) * cell, top + (r + 0.5) * cell, cell * 0.12, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = r % 2 ? '#f7b267' : '#4cc9f0'
    for (let c = 0; c < cols; c++) {
      ctx.beginPath()
      ctx.arc(left + (c + 0.5) * cell, top + (r + 0.5) * cell, cell * 0.36, 0, Math.PI * 2)
      ctx.fill()
    }
    // Skip counting: the total so far at the end of every row.
    ctx.font = `700 ${Math.min(17, cell * 0.6)}px system-ui, sans-serif`
    ctx.textBaseline = 'middle'
    ctx.fillText(String((r + 1) * cols), left + cols * cell + 12, top + (r + 0.5) * cell)
    ctx.textBaseline = 'alphabetic'
  }
  ctx.strokeStyle = 'rgba(232, 238, 247, 0.6)'
  ctx.lineWidth = 2
  ctx.strokeRect(left, top, cols * cell, rows * cell)
  handle(ctx, left + cols * cell, top + rows * cell, '#4ade80')

  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.font = '700 24px system-ui, sans-serif'
  ctx.fillText(`${rows} × ${cols} = ${rows * cols}`, w / 2, h - 20)
  ctx.textAlign = 'left'

  if (challenge && target !== null) targetBadge(ctx, `${L('Make', 'बनाएँ')} ${target}`, w)
}

const shell = new SimShell({
  title: t('title.times-tables'),
  subtitle: t('sub.times-tables'),
  sliders: [
    { id: 'rows', label: L('Rows', 'पंक्तियाँ'), min: 1, max: MAX, step: 1, value: START.rows },
    { id: 'cols', label: L('Dots in each row', 'हर पंक्ति में बिंदु'), min: 1, max: MAX, step: 1, value: START.cols },
  ],
  buttons: [
    { id: 'swap', label: L('Swap rows and dots', 'पंक्ति और बिंदु बदलें') },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.times-tables',
  dragHint: L('Drag the corner', 'कोने को खींचें'),
  onInput: (id, value) => {
    state[id as keyof typeof state] = Number(value)
    update()
  },
  grab: (x, y) => (near(x, y, view.x + state.cols * view.cell, view.y + state.rows * view.cell, 26) ? 'corner' : null),
  drag: (_, x, y) => {
    shell.input('cols', (x - view.x) / view.cell)
    shell.input('rows', (y - view.y) / view.cell)
  },
  onButton: (id) => {
    if (id === 'swap') setBoth(state.cols, state.rows)
    else if (id === 'reset') {
      challenge = false
      setBoth(START.rows, START.cols)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = (2 + Math.floor(Math.random() * 9)) * (2 + Math.floor(Math.random() * 9))
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function setBoth(rows: number, cols: number): void {
  Object.assign(state, { rows, cols })
  shell.setValue('rows', rows)
  shell.setValue('cols', cols)
}

function update(): void {
  const { rows, cols } = state
  const product = rows * cols
  shell.setEquation(
    `\\begin{gathered} ${rows} \\times ${cols} = ${product} \\\\ \\text{${L(`${rows} rows of ${cols}`, `${cols} की ${rows} पंक्तियाँ`)}} \\end{gathered}`,
  )
  const off = target === null ? 0 : Math.abs(product - target)
  shell.showScore(challenge && target !== null, off === 0 ? 100 : Math.max(0, 85 - off * 3))
  shell.requestDraw()
}

update()
