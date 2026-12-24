import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { arrow } from '../../lib/draw'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

interface Living {
  icon: string
  name: () => string
}
const living = (icon: string, en: string, hi: string): Living => ({ icon, name: () => L(en, hi) })

/** Each one is eaten by the next. */
const HABITATS = {
  grassland: [living('🌾', 'Grass', 'घास'), living('🦗', 'Grasshopper', 'टिड्डा'), living('🐸', 'Frog', 'मेंढक'), living('🐍', 'Snake', 'साँप')],
  forest: [living('🍃', 'Leaves', 'पत्तियाँ'), living('🐛', 'Caterpillar', 'इल्ली'), living('🐦', 'Small bird', 'छोटी चिड़िया'), living('🦅', 'Hawk', 'बाज़')],
  pond: [living('🌿', 'Water plants', 'जलीय पौधे'), living('🐌', 'Snail', 'घोंघा'), living('🦆', 'Duck', 'बत्तख'), living('🦊', 'Fox', 'लोमड़ी')],
  ocean: [living('🌱', 'Algae', 'शैवाल'), living('🦐', 'Shrimp', 'झींगा'), living('🐟', 'Fish', 'मछली'), living('🦈', 'Shark', 'शार्क')],
}
type Habitat = keyof typeof HABITATS

/** What happens to each link when one is removed: more food or fewer hunters means more, and the other way round. */
const EFFECTS: Record<string, number[]> = {
  none: [0, 0, 0, 0],
  0: [-2, -1, -1, -1],
  1: [1, -2, -1, -1],
  2: [-1, 1, -2, -1],
  3: [1, -1, 1, -2],
}
const LEVEL = { '-2': 0, '-1': 0.35, 0: 1, 1: 1.6 } as Record<number, number>
/** There are many plants and few top hunters. */
const USUAL = [1, 0.7, 0.45, 0.25]

const state = { habitat: 'grassland' as Habitat, removed: 'none' }
const shown = [...USUAL]
let challenge = false
let target: { link: number; change: 1 | -1 } | null = null
let lastTime = 0

const chain = () => HABITATS[state.habitat]
const effect = () => EFFECTS[state.removed]
const goal = (link: number) => USUAL[link] * LEVEL[effect()[link]]

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const base = h - 92
  const full = (base - 66) / 1.6
  const step = (w - 24) / 4
  const barW = Math.min(76, step * 0.6)
  const size = Math.min(44, step * 0.46)

  chain().forEach((one, i) => {
    const x = 12 + step * (i + 0.5)
    const change = effect()[i]
    const barH = Math.max(0, shown[i] * full)
    ctx.fillStyle = change > 0 ? 'rgba(74, 222, 128, 0.75)' : change < 0 ? 'rgba(248, 113, 113, 0.7)' : 'rgba(76, 201, 240, 0.65)'
    ctx.beginPath()
    ctx.roundRect(x - barW / 2, base - barH, barW, barH, [8, 8, 0, 0])
    ctx.fill()
    ctx.strokeStyle = 'rgba(160, 190, 230, 0.7)'
    ctx.setLineDash([5, 5])
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(x - barW / 2 - 5, base - USUAL[i] * full)
    ctx.lineTo(x + barW / 2 + 5, base - USUAL[i] * full)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.font = '700 15px system-ui, sans-serif'
    const word = change === -2 ? L('gone', 'नहीं रहा') : change > 0 ? L('more ▲', 'अधिक ▲') : change < 0 ? L('fewer ▼', 'कम ▼') : ''
    if (word) ctx.fillText(word, x, base - Math.max(barH, USUAL[i] * full) - 10)

    ctx.globalAlpha = change === -2 ? 0.25 : 1
    ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`
    ctx.textBaseline = 'middle'
    ctx.fillText(one.icon, x, base + 30)
    ctx.textBaseline = 'alphabetic'
    ctx.globalAlpha = 1
    ctx.font = `600 ${w < 480 ? 11 : 14}px system-ui, sans-serif`
    ctx.fillText(one.name(), x, base + 68)
    ctx.textAlign = 'left'
    if (i < 3) arrow(ctx, x + size * 0.62, base + 30, x + step - size * 0.62, base + 30, 'rgba(247, 178, 103, 0.95)', 3)
  })
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(12, base)
  ctx.lineTo(w - 12, base)
  ctx.stroke()
  ctx.fillStyle = 'rgba(247, 178, 103, 0.95)'
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(L('→ means "is eaten by"', '→ का अर्थ है "इसे खाता है"'), w / 2, h - 5)
  ctx.textAlign = 'left'

  if (challenge && target) {
    const { icon } = chain()[target.link]
    targetBadge(ctx, target.change > 0 ? L(`Make more ${icon}`, `${icon} बढ़ाएँ`) : L(`Make fewer ${icon}`, `${icon} घटाएँ`), w)
  }
}

function tick(time: number): void {
  const dt = Math.min(0.05, (time - (lastTime || time)) / 1000)
  lastTime = time
  let moving = false
  shown.forEach((value, i) => {
    const gap = goal(i) - value
    if (Math.abs(gap) < 0.002) return
    shown[i] += gap * Math.min(1, dt * 3)
    moving = true
  })
  if (moving) shell.requestDraw()
  requestAnimationFrame(tick)
}

const removeOptions = () => [
  { value: 'none', label: L('Nothing: all are here', 'कुछ नहीं: सब हैं') },
  ...chain().map((one, i) => ({ value: String(i), label: `${one.icon} ${one.name()}` })),
]

const shell = new SimShell({
  title: t('title.food-chain'),
  subtitle: t('sub.food-chain'),
  selects: [
    {
      id: 'habitat',
      label: L('Place', 'स्थान'),
      options: [
        { value: 'grassland', label: L('Grassland', 'घास का मैदान') },
        { value: 'forest', label: L('Forest', 'जंगल') },
        { value: 'pond', label: L('Pond', 'तालाब') },
        { value: 'ocean', label: L('Ocean', 'महासागर') },
      ],
      value: state.habitat,
    },
    { id: 'removed', label: L('Take away', 'हटाएँ'), options: removeOptions(), value: 'none' },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.food-chain',
  onInput: (id, value) => {
    if (id === 'habitat') {
      state.habitat = value as Habitat
      relabel()
    } else state.removed = String(value)
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      Object.assign(state, { habitat: 'grassland', removed: 'none' })
      shell.setValue('habitat', 'grassland')
      relabel()
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || !target)) {
        const all = [0, 1, 2, 3].flatMap((link) => ([1, -1] as const).map((change) => ({ link, change })))
        // Something else must be able to cause it, and it must not be true already.
        const possible = all.filter(({ link, change }) => Object.values(EFFECTS).some((e) => e[link] === change) && effect()[link] !== change)
        target = possible[Math.floor(Math.random() * possible.length)]
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function relabel(): void {
  shell.setOptions('removed', removeOptions())
  shell.setValue('removed', state.removed)
}

function update(): void {
  const names = chain().map((one) => one.name())
  shell.setEquation(`\\begin{gathered} \\text{${names[0]}} \\to \\text{${names[1]}} \\\\ \\to \\text{${names[2]}} \\to \\text{${names[3]}} \\end{gathered}`)
  shell.showScore(challenge && target !== null, target && effect()[target.link] === target.change ? 100 : 0)
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
