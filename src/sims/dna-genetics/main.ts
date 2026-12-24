import '../../styles/global.css'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

type Genotype = 'TT' | 'Tt' | 'tt'

const state = { mother: 'Tt' as Genotype, father: 'Tt' as Genotype }
let challenge = false
let target: number | null = null

const GENOTYPES: Genotype[] = ['TT', 'Tt', 'tt']
const gametes = (g: Genotype): string[] => (g === 'TT' ? ['T', 'T'] : g === 'Tt' ? ['T', 't'] : ['t', 't'])
const isTall = (g: string) => g.includes('T')

function offspring(a: string, b: string): Genotype {
  const pair = [a, b].sort().join('')
  return (pair === 'Tt' ? 'Tt' : pair === 'TT' ? 'TT' : 'tt') as Genotype
}

function cells(): Genotype[] {
  const out: Genotype[] = []
  for (const m of gametes(state.mother)) for (const f of gametes(state.father)) out.push(offspring(m, f))
  return out
}

const tallFraction = () => cells().filter(isTall).length / 4

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const size = Math.min(w * 0.7, h * 0.56)
  const cellSize = size / 3
  const x0 = w / 2 - size / 2
  const y0 = h * 0.12

  const mMother = gametes(state.mother)
  const mFather = gametes(state.father)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${Math.max(16, cellSize * 0.32)}px system-ui, sans-serif`

  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.fillText(mFather[i], x0 + cellSize * (i + 1.5), y0 + cellSize * 0.5)
    ctx.fillStyle = 'rgba(76, 201, 240, 0.95)'
    ctx.fillText(mMother[i], x0 + cellSize * 0.5, y0 + cellSize * (i + 1.5))
  }
  ctx.font = '12px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.fillText(`${L('father', 'पिता')} →`, x0 + cellSize * 0.5, y0 + cellSize * 0.34)
  ctx.fillStyle = 'rgba(76, 201, 240, 0.95)'
  ctx.fillText(`${L('mother', 'माता')} ↓`, x0 + cellSize * 0.5, y0 + cellSize * 0.68)

  // Rows follow the mother's gametes on the left, columns the father's along the top.
  ctx.font = `700 ${Math.max(16, cellSize * 0.32)}px system-ui, sans-serif`
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const g = offspring(mMother[i], mFather[j])
      const x = x0 + cellSize * (j + 1)
      const y = y0 + cellSize * (i + 1)
      ctx.fillStyle = isTall(g) ? 'rgba(76, 201, 240, 0.18)' : 'rgba(247, 178, 103, 0.18)'
      ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4)
      ctx.strokeStyle = isTall(g) ? 'rgba(76, 201, 240, 0.55)' : 'rgba(247, 178, 103, 0.55)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(x + 2.5, y + 2.5, cellSize - 5, cellSize - 5)
      ctx.fillStyle = isTall(g) ? '#4cc9f0' : '#f7b267'
      ctx.fillText(g, x + cellSize / 2, y + cellSize / 2)
    }
  }

  const tall = cells().filter(isTall).length
  const short = 4 - tall
  const barY = y0 + size + 44
  const barW = Math.min(360, w * 0.6)
  const bx = w / 2 - barW / 2
  ctx.fillStyle = 'rgba(76, 201, 240, 0.85)'
  ctx.fillRect(bx, barY, (barW * tall) / 4, 18)
  ctx.fillStyle = 'rgba(247, 178, 103, 0.85)'
  ctx.fillRect(bx + (barW * tall) / 4, barY, (barW * short) / 4, 18)
  ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.fillText(
    `${L('tall', 'लंबा')} ${tall} : ${short} ${L('short', 'बौना')}`,
    w / 2,
    barY + 38,
  )
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  if (challenge && target !== null) {
    const targetTall = Math.round(target * 4)
    ctx.fillStyle = 'rgba(247, 178, 103, 0.14)'
    ctx.strokeStyle = 'rgba(247, 178, 103, 0.6)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(w - 240, 14, 226, 30, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillText(`${L('Target', 'लक्ष्य')}: ${targetTall} : ${4 - targetTall}`, w - 230, 33)
  }
}

const shell = new SimShell({
  title: t('title.dna-genetics'),
  subtitle: t('sub.dna-genetics'),
  selects: [
    {
      id: 'mother',
      label: t('gen.mother'),
      options: GENOTYPES.map((g) => ({ value: g, label: `${g} (${isTall(g) ? L('tall', 'लंबा') : L('short', 'बौना')})` })),
      value: state.mother,
    },
    {
      id: 'father',
      label: t('gen.father'),
      options: GENOTYPES.map((g) => ({ value: g, label: `${g} (${isTall(g) ? L('tall', 'लंबा') : L('short', 'बौना')})` })),
      value: state.father,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.dna-genetics',
  onInput: (id, value) => {
    if (id === 'mother') state.mother = value as Genotype
    else if (id === 'father') state.father = value as Genotype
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
      Object.assign(state, { mother: 'Tt', father: 'Tt' })
      shell.setValue('mother', 'Tt')
      shell.setValue('father', 'Tt')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
  draw,
})

function makeTarget(): number {
  const options = [0, 0.25, 0.5, 0.75, 1]
  return options[Math.floor(Math.random() * options.length)]
}

function update(): void {
  const tall = cells().filter(isTall).length
  shell.setEquation(
    `\\begin{gathered} ${state.mother} \\times ${state.father} \\\\ \\text{${L('tall', 'लंबा')} : ${L('short', 'बौना')}} = ${tall} : ${4 - tall} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - Math.abs(tallFraction() - target) * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}

update()
