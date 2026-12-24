import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'

type Matter = 'solid' | 'liquid' | 'gas'

const START = -10
const COLS = 8
const ROWS = 6
/** The box is 1 wide and 0.72 high; positions use the same units. */
const HEIGHT = 0.72
const RADIUS = 0.022
const SPACING = RADIUS * 2.25

const state = { temp: START }
let challenge = false
let target: Matter | null = null
let playing = true
let lastTime = 0
let clock = 0

const home = Array.from({ length: COLS * ROWS }, (_, i) => ({
  x: 0.5 + ((i % COLS) - (COLS - 1) / 2) * SPACING,
  y: HEIGHT - RADIUS - Math.floor(i / COLS) * SPACING,
}))
const particles = home.map(({ x, y }) => ({ x, y, vx: 0, vy: 0 }))

const matter = (temp = state.temp): Matter => (temp < 0 ? 'solid' : temp < 100 ? 'liquid' : 'gas')
const names = () => ({
  solid: L('solid (ice)', 'ठोस (बर्फ़)'),
  liquid: L('liquid (water)', 'द्रव (पानी)'),
  gas: L('gas (steam)', 'गैस (भाप)'),
})
const note = () =>
  ({
    solid: L('Particles shake in their places', 'कण अपनी जगह पर कंपन करते हैं'),
    liquid: L('Particles touch but slide past each other', 'कण पास रहते हैं पर एक-दूसरे से सरकते हैं'),
    gas: L('Particles fly apart and fill the box', 'कण दूर-दूर उड़ते हैं और पूरा डिब्बा भर देते हैं'),
  })[matter()]

function move(dt: number): void {
  clock += dt
  const now = matter()
  if (now === 'solid') {
    // Colder means a smaller shake.
    const shake = 0.0015 + 0.00018 * (state.temp + 20)
    particles.forEach((p, i) => {
      const x = home[i].x + Math.sin(clock * 23 + i * 1.7) * shake
      const y = home[i].y + Math.cos(clock * 27 + i * 2.3) * shake - shake
      const pull = Math.min(1, dt * 5)
      p.x += (x - p.x) * pull
      p.y += (y - p.y) * pull
      p.vx = p.vy = 0
    })
    return
  }
  const speed = now === 'liquid' ? 0.05 + state.temp * 0.0012 : 0.42 + (state.temp - 100) * 0.006
  for (const p of particles) {
    // A small random push keeps everything moving at the speed for this temperature.
    p.vx += (Math.random() - 0.5) * speed * 1.2
    p.vy += (Math.random() - 0.5) * speed * 1.2
    if (now === 'liquid') p.vy += 0.9 * dt
    const v = Math.hypot(p.vx, p.vy) || 1
    p.vx *= speed / v
    p.vy *= speed / v
    p.x += p.vx * dt
    p.y += p.vy * dt
  }
  // Particles cannot overlap; in the liquid this builds up a level surface.
  const gap = RADIUS * 2.1
  for (let round = 0; round < (now === 'liquid' ? 4 : 1); round++) {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const [a, b] = [particles[i], particles[j]]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.hypot(dx, dy)
        if (d >= gap || d === 0) continue
        const push = (gap - d) / 2 / d
        a.x -= dx * push
        a.y -= dy * push
        b.x += dx * push
        b.y += dy * push
      }
    }
    for (const p of particles) {
      if (now === 'liquid') p.y = Math.min(HEIGHT - RADIUS, p.y + 0.0025)
      if (p.x < RADIUS || p.x > 1 - RADIUS) p.vx = -p.vx
      if (p.y < RADIUS || p.y > HEIGHT - RADIUS) p.vy = -p.vy
      p.x = Math.min(1 - RADIUS, Math.max(RADIUS, p.x))
      p.y = Math.min(HEIGHT - RADIUS, Math.max(RADIUS, p.y))
    }
  }
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const meter = 74
  const size = Math.min(w - meter - 60, (h - 110) / HEIGHT)
  const left = (w - size - meter) / 2
  const top = 56

  ctx.fillStyle = 'rgba(76, 201, 240, 0.06)'
  ctx.strokeStyle = 'rgba(160, 190, 230, 0.6)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(left, top, size, size * HEIGHT, 10)
  ctx.fill()
  ctx.stroke()

  const now = matter()
  ctx.fillStyle = now === 'solid' ? '#a5e3fb' : now === 'liquid' ? '#4cc9f0' : '#f7b267'
  for (const p of particles) {
    ctx.beginPath()
    ctx.arc(left + p.x * size, top + p.y * size, RADIUS * size, 0, Math.PI * 2)
    ctx.fill()
  }

  // Thermometer from −20 to 120 °C, with the two temperatures where water changes.
  const mx = left + size + 26
  const mh = size * HEIGHT - 22
  const level = (temp: number) => top + mh - ((temp + 20) / 140) * mh
  ctx.fillStyle = 'rgba(160, 190, 230, 0.2)'
  ctx.beginPath()
  ctx.roundRect(mx, top, 12, mh, 6)
  ctx.fill()
  ctx.fillStyle = '#f25f5c'
  ctx.fillRect(mx + 2, level(state.temp), 8, top + mh - level(state.temp))
  ctx.beginPath()
  ctx.arc(mx + 6, top + mh + 8, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.85)'
  for (const mark of [0, 100]) {
    ctx.fillRect(mx + 12, level(mark), 6, 1.5)
    ctx.fillText(`${mark}°`, mx + 21, level(mark) + 4)
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(232, 238, 247, 0.95)'
  ctx.font = '700 19px system-ui, sans-serif'
  ctx.fillText(names()[now], left + size / 2, top + size * HEIGHT + 27)
  ctx.font = `${w < 480 ? 11.5 : 14}px system-ui, sans-serif`
  ctx.fillStyle = 'rgba(160, 190, 230, 0.9)'
  ctx.fillText(note(), w / 2, top + size * HEIGHT + 48)
  ctx.textAlign = 'left'

  if (challenge && target) targetBadge(ctx, `${L('Make a', 'बनाएँ:')} ${names()[target]}`, w)
}

function tick(time: number): void {
  const dt = Math.min(0.04, (time - (lastTime || time)) / 1000)
  lastTime = time
  if (playing) {
    move(dt)
    shell.requestDraw()
  }
  requestAnimationFrame(tick)
}

const shell = new SimShell({
  title: t('title.states-of-matter'),
  subtitle: t('sub.states-of-matter'),
  sliders: [{ id: 'temp', label: L('Temperature', 'तापमान'), min: -20, max: 120, step: 1, value: START, format: (v) => `${v} °C` }],
  buttons: [
    { id: 'run', label: L('Pause', 'रोकें'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.states-of-matter',
  onInput: (_, value) => {
    state.temp = Number(value)
    update()
  },
  onButton: (id) => {
    if (id === 'run') playing = !playing
    else if (id === 'reset') {
      challenge = false
      playing = true
      state.temp = START
      shell.setValue('temp', START)
      particles.forEach((p, i) => Object.assign(p, home[i], { vx: 0, vy: 0 }))
    } else {
      challenge = id === 'new' || !challenge
      if (challenge && (id === 'new' || !target)) {
        // Always ask for a change.
        const others = (['solid', 'liquid', 'gas'] as const).filter((other) => other !== matter())
        target = others[Math.floor(Math.random() * others.length)]
      }
    }
    shell.setButtonLabel('run', playing ? L('Pause', 'रोकें') : L('Play', 'चलाएँ'))
    shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
    update()
  },
  draw,
})

function update(): void {
  const { temp } = state
  const change = temp === 0 ? L('melting point', 'गलनांक') : temp === 100 ? L('boiling point', 'क्वथनांक') : ''
  shell.setEquation(
    `\\begin{gathered} T = ${temp}\\ ^\\circ\\text{C} \\\\ \\text{${names()[matter()]}} ${change ? `\\\\ \\text{${change}}` : ''} \\end{gathered}`,
  )
  const middle = { solid: -1, liquid: 50, gas: 100 }
  const off = target ? Math.abs(temp - middle[target]) : 0
  shell.showScore(challenge && target !== null, target === matter() ? 100 : Math.max(0, Math.round(80 - off * 0.6)))
  shell.requestDraw()
}

update()
requestAnimationFrame(tick)
