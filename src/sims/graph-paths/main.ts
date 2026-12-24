import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { near } from '../../lib/draw'
import { length, makeRoads, name, neighbours, route, search, straight, TOWNS, type Method, type Step } from '../../lib/graph'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

const START = { method: 'dijkstra' as Method, start: 'A', goal: 'J', map: 1, step: 4 }
const state = { ...START }
const LETTERS = TOWNS.map((_, i) => name(i))
let roads = makeRoads(state.map)
let steps: Step[] = []
let challenge = false
/** The visitor's own route in the challenge. */
let mine: number[] = []
let places: { x: number; y: number }[] = []

const from = () => LETTERS.indexOf(state.start)
const to = () => LETTERS.indexOf(state.goal)
/** What the method knows after the chosen number of steps; before the first step it knows nothing. */
const now = () => (state.step ? steps[Math.min(state.step, steps.length) - 1] : null)
const arrived = () => state.step >= steps.length
const shortest = () => length(roads, route(search(roads, 'dijkstra', from(), to()).at(-1)!.parent, to()))!

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const narrow = w < 560
  const top = challenge ? 64 : 34
  const r = narrow ? 16 : 20
  const pad = r + 10
  places = TOWNS.map(([x, y]) => ({ x: pad + (x / 100) * (w - 2 * pad), y: top + pad + ((y - 6) / 48) * (h - top - 2 * pad - 34) }))
  const step = challenge ? null : now()
  const path = challenge ? mine : step && arrived() ? route(step.parent, to()) : []
  const onPath = (a: number, b: number) => path.some((town, i) => i > 0 && ((path[i - 1] === a && town === b) || (path[i - 1] === b && town === a)))

  for (const road of roads) {
    const [a, b] = [places[road.from], places[road.to]]
    const tree = step && (step.parent[road.to] === road.from || step.parent[road.from] === road.to)
    ctx.strokeStyle = onPath(road.from, road.to) ? '#4ade80' : tree ? '#4cc9f0' : 'rgba(160, 190, 230, 0.45)'
    ctx.lineWidth = onPath(road.from, road.to) ? 7 : tree ? 3.5 : 2
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  ctx.textAlign = 'center'
  for (const road of roads) {
    const [x, y] = [(places[road.from].x + places[road.to].x) / 2, (places[road.from].y + places[road.to].y) / 2]
    ctx.fillStyle = 'rgba(7, 17, 31, 0.92)'
    ctx.beginPath()
    ctx.roundRect(x - 10, y - 9, 20, 18, 5)
    ctx.fill()
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    ctx.fillText(String(road.km), x, y + 4)
  }
  places.forEach(({ x, y }, town) => {
    const visited = challenge ? mine.includes(town) : step?.visited.includes(town)
    const waiting = !visited && step && step.known[town] !== null
    ctx.fillStyle = path.includes(town) ? '#4ade80' : visited ? '#4cc9f0' : waiting ? '#f7b267' : '#22344f'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    if (!challenge && step?.at === town && !arrived()) {
      ctx.strokeStyle = 'rgba(232, 238, 247, 0.95)'
      ctx.lineWidth = 3
      ctx.stroke()
    }
    ctx.font = `700 ${narrow ? 14 : 17}px system-ui, sans-serif`
    ctx.fillStyle = visited || waiting ? '#07111f' : 'rgba(232, 238, 247, 0.95)'
    ctx.fillText(LETTERS[town], x, y + 5)
    ctx.font = `700 ${narrow ? 11 : 13}px system-ui, sans-serif`
    ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
    const guess = state.method === 'astar' && step && step.known[town] !== null && town !== to() ? (narrow ? `+${straight(town, to()).toFixed(0)}` : ` + ${straight(town, to()).toFixed(1)}`) : ''
    if (step && step.known[town] !== null) {
      const words = `${step.known[town]}${guess}`
      const half = ctx.measureText(words).width / 2 + 4
      const at = Math.max(half, Math.min(w - half, x))
      // A dark plate keeps the number readable where a road runs behind it.
      ctx.fillStyle = 'rgba(7, 17, 31, 0.85)'
      ctx.beginPath()
      ctx.roundRect(at - half, y - r - 19, half * 2, 17, 5)
      ctx.fill()
      ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
      ctx.fillText(words, at, y - r - 6)
    }
    if (town === from() || town === to()) {
      ctx.fillStyle = 'rgba(160, 190, 230, 0.95)'
      const words = town === from() ? L('start', 'आरंभ') : L('goal', 'लक्ष्य')
      const half = ctx.measureText(words).width / 2 + 3
      ctx.fillText(words, Math.max(half, Math.min(w - half, x)), y + r + 15)
    }
  })
  // Key to the colours.
  if (!challenge) {
    ctx.textAlign = 'left'
    ctx.font = `600 ${narrow ? 11 : 13}px system-ui, sans-serif`
    let x = 12
    for (const [color, words] of [['#4cc9f0', L('visited', 'देखा गया')], ['#f7b267', L('waiting', 'प्रतीक्षा में')], ['#4ade80', L('route found', 'मिला मार्ग')]]) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x + 5, h - 14, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(232, 238, 247, 0.9)'
      ctx.fillText(words, x + 15, h - 10)
      x += ctx.measureText(words).width + 34
    }
  }
  ctx.textAlign = 'left'
  if (challenge) targetBadge(ctx, `${L('Shortest route', 'सबसे छोटा मार्ग')} ${state.start} → ${state.goal}`, w)
}

/** Next town of the visitor's route. Touching the last town again takes it back. */
function visit(town: number): void {
  shell.countAsTry()
  const last = mine[mine.length - 1]
  if (town === last && mine.length > 1) mine.pop()
  else if (last !== to() && !mine.includes(town) && neighbours(roads, last).some((next) => next.town === town)) mine.push(town)
  update()
}

const towns = LETTERS.map((letter) => ({ value: letter, label: letter }))
const shell = new SimShell({
  title: t('title.graph-paths'),
  subtitle: t('sub.graph-paths'),
  selects: [
    {
      id: 'method',
      label: L('Method', 'विधि'),
      options: [
        { value: 'breadth', label: L('Breadth-first: fewest roads', 'चौड़ाई-प्रथम: सबसे कम सड़कें') },
        { value: 'dijkstra', label: L('Dijkstra: shortest distance', 'डाइक्स्ट्रा: सबसे कम दूरी') },
        { value: 'astar', label: L('A*: Dijkstra with a guess', 'A*: अनुमान के साथ डाइक्स्ट्रा') },
      ],
      value: START.method,
    },
    { id: 'start', label: L('From town', 'किस नगर से'), options: towns, value: START.start },
    { id: 'goal', label: L('To town', 'किस नगर तक'), options: towns, value: START.goal },
  ],
  sliders: [
    { id: 'map', label: L('Map', 'नक़्शा'), min: 1, max: 30, step: 1, value: START.map },
    { id: 'step', label: L('Towns visited', 'देखे गए नगर'), min: 0, max: TOWNS.length, step: 1, value: START.step },
  ],
  buttons: [
    { id: 'next', label: L('Next step', 'अगला चरण'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.graph-paths',
  dragHint: L('In the challenge: tap the towns in order, or press their letters', 'चुनौती में: नगरों को क्रम से छुएँ, या उनके अक्षर दबाएँ'),
  onInput: (id, value) => {
    if (id === 'map' || id === 'step') state[id] = Number(value)
    else if (id === 'method') state.method = value as Method
    else state[id as 'start' | 'goal'] = String(value)
    if (id !== 'step' && id !== 'method') mine = [from()]
    update()
  },
  grab: (x, y) => {
    const town = challenge ? places.findIndex((at) => near(x, y, at.x, at.y, 26)) : -1
    return town < 0 ? null : LETTERS[town]
  },
  drag: (letter, _x, _y, start) => {
    if (start) visit(LETTERS.indexOf(letter))
  },
  onButton: (id) => {
    if (id === 'next') {
      challenge = false
      shell.input('step', arrived() ? 0 : state.step + 1)
    } else if (id === 'reset') {
      challenge = false
      Object.assign(state, START)
      for (const key of ['method', 'start', 'goal', 'map', 'step'] as const) shell.setValue(key, START[key])
    } else {
      const begin = id === 'new' || !challenge
      challenge = begin
      if (begin) {
        // A new map where the way with the fewest roads is not already the shortest.
        do {
          state.map = 1 + ((state.map + Math.floor(Math.random() * 28)) % 30)
          state.start = 'ABC'[Math.floor(Math.random() * 3)]
          state.goal = 'HIJ'[Math.floor(Math.random() * 3)]
          roads = makeRoads(state.map)
        } while (length(roads, route(search(roads, 'breadth', from(), to()).at(-1)!.parent, to())) === shortest())
        for (const key of ['start', 'goal', 'map'] as const) shell.setValue(key, state[key])
        mine = [from()]
      }
    }
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

addEventListener('keydown', (event) => {
  const town = LETTERS.indexOf(event.key.toUpperCase())
  const typing = event.target instanceof HTMLElement && event.target.closest('input, select, textarea')
  if (challenge && town >= 0 && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) visit(town)
})

const counted = (number: number) => L(number === 1 ? 'town visited' : 'towns visited', 'नगर देखे')

function update(): void {
  roads = makeRoads(state.map)
  steps = search(roads, state.method, from(), to())
  const words = (path: number[]) => path.map((town) => LETTERS[town]).join(' \\to ')
  const step = now()
  const mineKm = length(roads, mine.length ? mine : [from()])!
  const lines = challenge
    ? [words(mine), `${mineKm}\\ \\text{km}`]
    : arrived() && step
      ? [words(route(step.parent, to())), `${length(roads, route(step.parent, to()))}\\ \\text{km}, \\quad ${steps.length}\\ \\text{${counted(steps.length)}}`]
      : [`\\text{${L('visiting', 'अभी')}}\\ ${step ? LETTERS[step.at] : '-'}`, `${state.step}\\ \\text{${counted(state.step)}}`]
  shell.setEquation(`\\begin{gathered} ${lines.join(' \\\\ ')} \\end{gathered}`)
  const done = mine[mine.length - 1] === to()
  const part = done && mineKm ? shortest() / mineKm : 0
  shell.showScore(challenge, part === 1 ? 100 : Math.round(part * 88))
  shell.requestDraw()
}

update()
