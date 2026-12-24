import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { near, write } from '../../lib/draw'
import { AMINO, aminoAcid, copy, effect, GENE, mutate, partner, translate, type Base } from '../../lib/gene'
import { getLocale, L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const LETTERS = GENE.length
const CODONS = LETTERS / 3
const START = { base: 'same', place: 20, step: LETTERS + CODONS }
const state = { ...START }
let challenge = false
let target: number | null = null
let playing = false
let due = 0
let lastTime = 0
const view = { left: 0, each: 1, top: 0, low: 0 }

const COLORS: Record<string, string> = { A: '#4ade80', T: '#f87171', U: '#f7b267', G: '#e3c341', C: '#4cc9f0' }
const BEADS = ['#4cc9f0', '#f472b6', '#a78bfa', '#4ade80', '#f7b267', '#e3c341', '#f87171', '#67e8f9', '#c4b5fd']
const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const dna = () => (state.base === 'same' ? GENE : mutate(GENE, state.place, state.base as Base))
const short = (amino: string) => (getLocale() === 'hi' ? AMINO[amino][1] : AMINO[amino][0])
const full = (amino: string) => (getLocale() === 'hi' ? AMINO[amino][3] : AMINO[amino][2])

/** What one changed letter can do. Every task has at least one solution. */
const TASKS: { words: [string, string]; done: () => boolean }[] = [
  { words: ['block 7 becomes Val', 'खंड 7 वैल बन जाए'], done: () => translate(dna())[6] === 'V' },
  { words: ['the chain gets shorter', 'श्रृंखला छोटी हो जाए'], done: () => effect(dna()) === 'shorter' },
  { words: ['a change that does nothing', 'ऐसा बदलाव जिसका असर न हो'], done: () => effect(dna()) === 'silent' },
  { words: ['block 3 becomes Pro', 'खंड 3 प्रो बन जाए'], done: () => translate(dna())[2] === 'P' },
  { words: ['the stop sign disappears', 'रुकने का संकेत मिट जाए'], done: () => effect(dna()) === 'longer' },
  { words: ['block 5 becomes Ala', 'खंड 5 ऐला बन जाए'], done: () => translate(dna())[4] === 'A' },
]

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 52 : 14
  const left = narrow ? 8 : 22
  const each = (w - 2 * left) / LETTERS
  const row = (h - top - 20) / 5.4
  const strand = dna()
  const rna = copy(strand)
  const written = Math.min(LETTERS, state.step)
  const read = Math.max(0, state.step - LETTERS)
  Object.assign(view, { left, each, top, low: top + row * 1.5 })
  const size = Math.min(19, each * 0.82)
  const box = (x: number, y: number, tall: number, letter: string, on: boolean) => {
    ctx.fillStyle = on ? COLORS[letter] : 'rgba(160, 190, 230, 0.16)'
    ctx.fillRect(x + each * 0.06, y, each * 0.88, tall)
    write(ctx, letter, x + each / 2, y + tall / 2 + size * 0.36, on ? '#07111f' : MUTED, { size, align: 'center', weight: 800 })
  }
  const label = (words: string, y: number) => write(ctx, words, left, y, MUTED, { size: narrow ? 11 : 13 })

  label(L('DNA: two strands', 'DNA: दो लड़ियाँ'), top + 12)
  const dnaTop = top + 20
  const tall = row * 0.42
  // The strands open where the copy is being written.
  for (let i = 0; i < LETTERS; i++) {
    const open = written < LETTERS && Math.abs(i - written) < 3 ? row * 0.12 : 0
    const x = left + i * each
    box(x, dnaTop - open, tall, strand[i], true)
    box(x, dnaTop + tall + 3 + open, tall, partner(strand[i]), true)
    if (strand[i] !== GENE[i]) {
      ctx.strokeStyle = PALE
      ctx.lineWidth = 3
      ctx.strokeRect(x, dnaTop - 4, each, tall * 2 + 11)
    }
  }
  const rnaTop = dnaTop + row * 1.5
  label(L('messenger RNA: the copy that leaves the nucleus', 'संदेशवाहक RNA: केंद्रक से बाहर जाने वाली प्रति'), rnaTop - 8)
  for (let i = 0; i < LETTERS; i++) if (i < written) box(left + i * each, rnaTop, tall, rna[i], true)
  for (let k = 0; k < CODONS; k++) {
    if ((k + 1) * 3 > written) break
    ctx.strokeStyle = MUTED
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(left + (k * 3 + 0.15) * each, rnaTop + tall + 5)
    ctx.lineTo(left + (k * 3 + 0.15) * each, rnaTop + tall + 10)
    ctx.lineTo(left + (k * 3 + 2.85) * each, rnaTop + tall + 10)
    ctx.lineTo(left + (k * 3 + 2.85) * each, rnaTop + tall + 5)
    ctx.stroke()
  }

  // The ribosome reads three letters at a time and adds a block to the chain.
  const chain = translate(strand)
  const beadTop = rnaTop + row * 1.75
  label(L('protein: a chain of amino acids', 'प्रोटीन: अमीनो अम्लों की श्रृंखला'), beadTop - 14)
  if (read > 0 && read <= CODONS) {
    const at = Math.min(read, chain.length + 1) - 1
    ctx.fillStyle = 'rgba(167, 139, 250, 0.25)'
    ctx.beginPath()
    ctx.ellipse(left + (at * 3 + 1.5) * each, rnaTop + tall * 0.6, each * 2.1, row * 0.52, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  const r = Math.min(each * 1.38, row * 0.5)
  const y = beadTop + r + 2
  const shown = Math.min(read, chain.length)
  const before = translate(GENE)
  if (shown > 1) {
    ctx.strokeStyle = PALE
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(left + 1.5 * each, y)
    ctx.lineTo(left + ((shown - 1) * 3 + 1.5) * each, y)
    ctx.stroke()
  }
  for (let k = 0; k < shown; k++) {
    const x = left + (k * 3 + 1.5) * each
    ctx.fillStyle = BEADS[k]
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    if (chain[k] !== before[k]) {
      ctx.strokeStyle = PALE
      ctx.lineWidth = 4
      ctx.stroke()
    }
    write(ctx, short(chain[k]), x, y + 5, '#07111f', { size: narrow ? 10.5 : 16, align: 'center', weight: 800 })
  }
  if (read > chain.length && chain.length < CODONS) write(ctx, L('stop', 'रुकें'), left + (chain.length * 3 + 1.5) * each, y + 5, '#f87171', { size: narrow ? 12 : 17, align: 'center', weight: 800, width: w })
  const words = {
    none: L('The healthy gene', 'स्वस्थ जीन'),
    silent: L('The DNA changed, but not the protein', 'DNA बदला, पर प्रोटीन नहीं'),
    changed: L('One amino acid is different', 'एक अमीनो अम्ल अलग है'),
    shorter: L('The chain stops too early', 'श्रृंखला बहुत जल्दी रुकती है'),
    longer: L('The stop sign is gone', 'रुकने का संकेत नहीं रहा'),
    lost: L('The start sign is gone: no protein', 'आरंभ का संकेत नहीं रहा: प्रोटीन नहीं'),
  }[effect(strand)]
  write(ctx, words, w / 2, h - 14, state.base === 'same' || effect(strand) === 'silent' ? '#4ade80' : '#f7b267', { size: narrow ? 14 : 18, align: 'center', weight: 700, width: w })
  if (challenge && target !== null) targetBadge(ctx, L(...TASKS[target].words), w)
}

function tick(stamp: number): void {
  const dt = Math.min(0.05, (stamp - (lastTime || stamp)) / 1000)
  lastTime = stamp
  if (playing) {
    due += dt * (state.step < LETTERS ? 9 : 2.2)
    if (due >= 1) {
      due = 0
      state.step = Math.min(LETTERS + CODONS, state.step + 1)
      if (state.step === LETTERS + CODONS) setPlaying(false)
      shell.setValue('step', state.step)
      update()
    }
  }
  requestAnimationFrame(tick)
}

function setPlaying(on: boolean): void {
  playing = on
  shell.setButtonLabel('run', on ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
}

const KEYS = ['base', 'place', 'step'] as const
const shell = new SimShell({
  title: t('title.dna-protein'),
  subtitle: t('sub.dna-protein'),
  selects: [
    {
      id: 'base',
      label: L('Change one letter to', 'एक अक्षर बदलें'),
      options: [{ value: 'same', label: L('no change', 'कोई बदलाव नहीं') }, ...['A', 'T', 'G', 'C'].map((value) => ({ value, label: value }))],
      value: START.base,
    },
  ],
  sliders: [
    { id: 'place', label: L('Which letter of the DNA', 'DNA का कौन सा अक्षर'), min: 1, max: LETTERS, step: 1, value: START.place },
    { id: 'step', label: L('How far copying and building have got', 'प्रतिलिपि और निर्माण कहाँ तक पहुँचे'), min: 0, max: LETTERS + CODONS, step: 1, value: START.step },
  ],
  buttons: [
    { id: 'run', label: L('Play', 'चलाएँ'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.dna-protein',
  dragHint: L('Tap a letter of the DNA to choose it', 'DNA का अक्षर चुनने के लिए उसे छुएँ'),
  onInput: (id, value) => {
    if (id === 'step') setPlaying(false)
    Object.assign(state, { [id]: id === 'base' ? String(value) : Number(value) })
    update()
  },
  grab: (x, y) => (y > view.top + 10 && y < view.low && x > view.left && near(x, 0, Math.max(view.left, Math.min(view.left + view.each * LETTERS, x)), 0, 1) ? 'letter' : null),
  drag: (_, x) => shell.input('place', Math.floor((x - view.left) / view.each) + 1),
  onButton: (id) => {
    if (id === 'run') {
      if (!playing && state.step >= LETTERS + CODONS) state.step = 0
      setPlaying(!playing)
    } else if (id === 'reset') {
      challenge = false
      setPlaying(false)
      Object.assign(state, START)
      for (const key of KEYS) shell.setValue(key, START[key])
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || target === null)) target = ((target ?? Math.floor(Math.random() * TASKS.length)) + 1 + Math.floor(Math.random() * (TASKS.length - 1))) % TASKS.length
    }
    update()
  },
  draw,
})

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const strand = dna()
  const k = Math.floor((state.place - 1) / 3)
  const [old, now] = [GENE, strand].map((s) => s.slice(k * 3, k * 3 + 3))
  const called = (codon: string) => {
    const amino = aminoAcid(codon)
    return amino === '*' ? L('stop', 'रुकें') : full(amino)
  }
  shell.setEquation(
    `\\begin{gathered} \\text{${L('block', 'खंड')}}\\ ${k + 1}: \\text{${copy(old)}} \\to \\text{${called(old)}} ${now === old ? '' : `\\\\ \\text{${L('changed', 'बदला')}}: \\text{${copy(now)}} \\to \\text{${called(now)}}`} \\end{gathered}`,
  )
  const done = target !== null && TASKS[target].done()
  shell.showScore(challenge && target !== null, done ? 100 : state.base === 'same' || strand === GENE ? 0 : 35)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
