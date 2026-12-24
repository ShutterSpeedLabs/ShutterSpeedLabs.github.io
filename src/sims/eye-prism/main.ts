import '../../styles/global.css'
import { targetBadge } from '../../lib/challenge'
import { write } from '../../lib/draw'
import { colour } from '../../lib/hydrogen'
import { L, t } from '../../lib/i18n'
import { SimShell } from '../../lib/shell'
import { effort, index, isSharp, refract, reserve, type Eye, type Material } from '../../lib/sight'
import { raw } from '../../lib/theme'

const START = { mode: 'eye', eye: 'short' as Eye, material: 'crown' as Material, distance: 6, glasses: 0, strength: 2, apex: 60, incidence: 50 }
/** From here on we call it "far away". */
const FAR = 6
const COLOURS = [650, 610, 580, 530, 480, 445, 410]
/** The colours lie so close together that the picture spreads them. */
const SPREAD = 4
const state = { ...START }
let challenge = false

const sharp = () => isSharp(state.eye, state.strength, state.glasses, state.distance)
const PALE = 'rgba(232, 238, 247, 0.95)'
const MUTED = 'rgba(160, 190, 230, 0.9)'
const GREEN = '#4ade80'
const RED = '#f87171'
const BLUE = '#4cc9f0'
type Point = [number, number]

function line(ctx: CanvasRenderingContext2D, points: Point[], color: string, width = 2): void {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.stroke()
}

function drawEye(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const r = Math.min(w * 0.19, (h - top) * 0.3)
  // A short-sighted eye is a little too long, a long-sighted one a little too short.
  const long = state.eye === 'short' ? 1 + state.strength * 0.035 : state.eye === 'long' ? 1 - state.strength * 0.035 : 1
  const [cx, cy] = [w - r * 1.25 - 14, top + (h - top) * 0.45]
  const lens = cx - r * 0.72
  const retina = lens + r * 1.62 * long
  ctx.fillStyle = 'rgba(160, 190, 230, 0.12)'
  ctx.strokeStyle = PALE
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.ellipse((lens + retina) / 2 - r * 0.04, cy, (retina - lens) / 2 + r * 0.16, r, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  // The retina at the back.
  ctx.strokeStyle = sharp() ? GREEN : RED
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.ellipse((lens + retina) / 2 - r * 0.04, cy, (retina - lens) / 2 + r * 0.12, r * 0.95, 0, -0.75, 0.75)
  ctx.stroke()

  const need = effort(state.eye, state.strength, state.glasses, state.distance)
  const used = Math.max(0, Math.min(reserve(state.eye), need))
  // The lens gets rounder for near things.
  ctx.fillStyle = 'rgba(76, 201, 240, 0.55)'
  ctx.strokeStyle = BLUE
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(lens, cy, r * (0.1 + used * 0.025), r * 0.42, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Where the rays meet: on the retina, in front of it, or behind it.
  const miss = need - used
  const focus = retina + (miss < 0 ? -1 : 1) * (1 - Math.exp(-Math.abs(miss) * 0.35)) * r * 0.75
  const glass = lens - r * 0.62
  const far = state.distance >= FAR
  const near = 26 + (glass - 60) * Math.min(1, Math.log(FAR / state.distance) / Math.log(FAR / 0.2)) * 0.82
  const start: Point = [far ? -10 : near, cy]
  for (const side of [-1, 1]) {
    const high = r * 0.3 * side
    const atGlass = far ? high : high * ((glass - start[0]) / (lens - start[0]))
    line(ctx, far ? [[start[0], cy + high], [glass, cy + high]] : [start, [glass, cy + atGlass]], '#ffe678', 2.5)
    line(ctx, [[glass, cy + atGlass], [lens, cy + high * (1 - state.glasses * 0.02)]], '#ffe678', 2.5)
    // Behind the lens the ray goes to the focus, and on to the retina if it has already passed it.
    const entry = high * (1 - state.glasses * 0.02)
    const slope = -entry / (focus - lens)
    const end = miss > 0 ? retina : Math.max(focus, retina)
    line(ctx, [[lens, cy + entry], [end, cy + entry + slope * (end - lens)]], '#ffe678', 2.5)
    if (miss > 0) {
      ctx.setLineDash([4, 5])
      line(ctx, [[retina, cy + entry + slope * (retina - lens)], [focus, cy]], 'rgba(255, 230, 120, 0.6)', 1.6)
      ctx.setLineDash([])
    }
  }
  ctx.fillStyle = sharp() ? GREEN : RED
  ctx.beginPath()
  ctx.arc(Math.min(w - 8, focus), cy, 5, 0, Math.PI * 2)
  ctx.fill()
  if (!far) {
    ctx.fillStyle = '#ffe678'
    ctx.beginPath()
    ctx.arc(start[0], cy, 7, 0, Math.PI * 2)
    ctx.fill()
  }
  if (state.glasses) {
    // Glasses: thick in the middle for plus, thick at the edge for minus.
    const g = Math.abs(state.glasses) * 0.018 * r + 2
    const tall = r * 0.62
    ctx.beginPath()
    if (state.glasses > 0) {
      ctx.moveTo(glass, cy - tall)
      ctx.quadraticCurveTo(glass + g * 4, cy, glass, cy + tall)
      ctx.quadraticCurveTo(glass - g * 4, cy, glass, cy - tall)
    } else {
      ctx.moveTo(glass - g * 2, cy - tall)
      ctx.lineTo(glass + g * 2, cy - tall)
      ctx.quadraticCurveTo(glass + 1, cy, glass + g * 2, cy + tall)
      ctx.lineTo(glass - g * 2, cy + tall)
      ctx.quadraticCurveTo(glass - 1, cy, glass - g * 2, cy - tall)
    }
    ctx.closePath()
    ctx.fillStyle = 'rgba(167, 139, 250, 0.45)'
    ctx.fill()
    ctx.strokeStyle = '#a78bfa'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  // What the person sees.
  const blur = Math.min(14, Math.abs(miss) * 4)
  ctx.save()
  ctx.font = `800 ${narrow ? 30 : 46}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  const [tx, ty] = [narrow ? w * 0.24 : w * 0.2, top + (h - top) * (narrow ? 0.2 : 0.22)]
  const copies = blur > 0.3 ? 14 : 1
  for (let i = 0; i < copies; i++) {
    const a = (i / copies) * Math.PI * 2
    ctx.fillStyle = copies > 1 ? 'rgba(232, 238, 247, 0.1)' : PALE
    ctx.fillText('E F P', tx + Math.cos(a) * blur, ty + Math.sin(a) * blur)
  }
  ctx.restore()
  write(ctx, L('what this eye sees', 'यह आँख क्या देखती है'), tx, ty + (narrow ? 26 : 34), MUTED, { size: narrow ? 11 : 13, align: 'center', width: w })
  const words = sharp() ? L('Sharp: the rays meet on the retina', 'स्पष्ट: किरणें दृष्टिपटल पर मिलती हैं') : miss < 0 ? L('Blurred: they meet in front of the retina', 'धुंधला: वे दृष्टिपटल से पहले मिलती हैं') : L('Blurred: they would meet behind the retina', 'धुंधला: वे दृष्टिपटल के पीछे मिलतीं')
  write(ctx, words, w / 2, h - 14, sharp() ? GREEN : RED, { size: narrow ? 13 : 17, align: 'center', weight: 700, width: w })
}

function drawPrism(ctx: CanvasRenderingContext2D, w: number, h: number, top: number): void {
  const narrow = w < 560
  const rad = Math.PI / 180
  const tall = Math.min((h - top) * 0.56, w * 0.36)
  const half = tall * Math.tan((state.apex / 2) * rad)
  const [cx, tip] = [w * 0.42, top + (h - top) * 0.16]
  const base = tip + tall
  ctx.beginPath()
  ctx.moveTo(cx, tip)
  ctx.lineTo(cx + half, base)
  ctx.lineTo(cx - half, base)
  ctx.closePath()
  ctx.fillStyle = 'rgba(76, 201, 240, 0.16)'
  ctx.fill()
  ctx.strokeStyle = BLUE
  ctx.lineWidth = 2.5
  ctx.stroke()
  write(ctx, `${state.apex}°`, cx, tip + 28 + (state.apex < 40 ? 18 : 0), MUTED, { size: 13, align: 'center' })

  // The ray meets the left side in the middle. Angles are measured from the line at right angles to that side.
  const lean = (state.apex / 2) * rad
  const entry: Point = [cx - half * 0.52, tip + tall * 0.52]
  const angleIn = state.incidence * rad
  // Direction of the incoming ray: the inward normal points right and a little down.
  const normal = Math.atan2(Math.sin(lean), Math.cos(lean))
  const ray = normal - angleIn
  line(ctx, [[entry[0] - Math.cos(ray) * w, entry[1] - Math.sin(ray) * w], entry], raw('rgba(255, 255, 255, 0.95)'), 5)
  line(ctx, [[entry[0] - Math.cos(ray) * w, entry[1] - Math.sin(ray) * w], entry], 'rgba(160, 190, 230, 0.8)', 1)
  ctx.setLineDash([4, 5])
  line(ctx, [[entry[0] - Math.cos(normal) * 46, entry[1] - Math.sin(normal) * 46], [entry[0] + Math.cos(normal) * 34, entry[1] + Math.sin(normal) * 34]], MUTED, 1.3)
  ctx.setLineDash([])
  const middle = refract(state.apex, state.incidence, index(state.material, 580))
  let lost = 0
  for (const nm of COLOURS) {
    const [red, green, blue] = colour(nm)!
    const color = raw(`rgba(${red}, ${green}, ${blue}, 0.95)`)
    const path = refract(state.apex, state.incidence, index(state.material, nm))
    const inner = normal - (path?.inside ?? Math.asin(Math.sin(angleIn) / index(state.material, nm)) / rad) * rad
    // Where it meets the right side.
    const [dx, dy] = [Math.cos(inner), Math.sin(inner)]
    const [ex, ey] = [half, tall]
    const reach = ((cx - entry[0]) * ey - (tip - entry[1]) * ex) / (dx * ey - dy * ex)
    const exit: Point = [entry[0] + dx * reach, entry[1] + dy * reach]
    line(ctx, [entry, exit], color, 1.8)
    if (!path || !middle) {
      lost++
      continue
    }
    const turn = middle.turn + (path.turn - middle.turn) * SPREAD
    const out = ray + turn * rad
    line(ctx, [exit, [exit[0] + Math.cos(out) * w, exit[1] + Math.sin(out) * w]], color, 3.4)
  }
  const words = lost === COLOURS.length ? L('No light gets out on the right: total reflection', 'दाईं ओर से कोई प्रकाश नहीं निकलता: पूर्ण परावर्तन') : lost ? L('Some colours cannot leave the glass', 'कुछ रंग काँच से नहीं निकल पाते') : L('Violet is bent more than red', 'बैंगनी, लाल से अधिक मुड़ता है')
  write(ctx, words, w / 2, h - 34, lost ? RED : GREEN, { size: narrow ? 13 : 17, align: 'center', weight: 700, width: w })
  write(ctx, L(`the colours are drawn ${SPREAD} times farther apart`, `रंग ${SPREAD} गुना अधिक फैलाकर दिखाए गए हैं`), w / 2, h - 13, MUTED, { size: 12, align: 'center', weight: 500, width: w })
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h)
  const top = challenge ? 46 : 6
  if (state.mode === 'eye') drawEye(ctx, w, h, top)
  else drawPrism(ctx, w, h, top)
  if (challenge) targetBadge(ctx, L('Choose the weakest glasses that help', 'सबसे कम शक्ति का सही चश्मा चुनें'), w)
}

const KEYS = ['mode', 'eye', 'material', 'distance', 'glasses', 'strength', 'apex', 'incidence'] as const
const WORDS = ['mode', 'eye', 'material']
const shell = new SimShell({
  title: t('title.eye-prism'),
  subtitle: t('sub.eye-prism'),
  selects: [
    { id: 'mode', label: L('Show', 'दिखाएँ'), options: [{ value: 'eye', label: L('Eye and glasses', 'आँख और चश्मा') }, { value: 'prism', label: L('Prism and colours', 'प्रिज़्म और रंग') }], value: START.mode },
    {
      id: 'eye',
      label: L('Eye', 'आँख'),
      options: [
        { value: 'normal', label: L('Healthy', 'स्वस्थ') },
        { value: 'short', label: L('Short-sighted', 'निकट-दृष्टि दोष') },
        { value: 'long', label: L('Long-sighted', 'दूर-दृष्टि दोष') },
        { value: 'old', label: L('Older eye, stiff lens', 'वृद्ध आँख, कठोर लेंस') },
      ],
      value: START.eye,
    },
    { id: 'material', label: L('Prism made of', 'प्रिज़्म किसका'), options: [{ value: 'crown', label: L('Crown glass', 'क्राउन काँच') }, { value: 'flint', label: L('Flint glass', 'फ़्लिंट काँच') }, { value: 'water', label: L('Water', 'पानी') }], value: START.material },
  ],
  sliders: [
    { id: 'distance', label: L('Distance of the object', 'वस्तु की दूरी'), min: 0.2, max: FAR, step: 0.05, value: START.distance, format: (v) => (v >= FAR ? L(`${FAR} m and more`, `${FAR} m और अधिक`) : `${v.toFixed(2)} m`) },
    { id: 'glasses', label: L('Glasses', 'चश्मा'), min: -6, max: 6, step: 0.5, value: START.glasses, format: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} D` },
    { id: 'strength', label: L('How strong the eye defect is', 'दृष्टि दोष कितना है'), min: 1, max: 5, step: 0.5, value: START.strength, format: (v) => `${v.toFixed(1)} D` },
    { id: 'apex', label: L('Angle of the prism', 'प्रिज़्म का कोण'), min: 20, max: 70, step: 1, value: START.apex, format: (v) => `${v}°` },
    { id: 'incidence', label: L('Angle of the light ray', 'प्रकाश किरण का कोण'), min: 10, max: 85, step: 1, value: START.incidence, format: (v) => `${v}°` },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.eye-prism',
  onInput: (id, value) => {
    Object.assign(state, { [id]: WORDS.includes(id) ? String(value) : Number(value) })
    if (state.mode === 'prism') challenge = false
    update()
  },
  onButton: (id) => {
    if (id === 'reset') {
      challenge = false
      set(START)
    } else {
      challenge = id === 'new' || !challenge
      if (challenge) {
        const short = Math.random() < 0.5
        // Another strength than before, so that every round needs new glasses.
        let strength = state.strength
        while (strength === state.strength) strength = 1 + Math.floor(Math.random() * 9) / 2
        set({ ...state, mode: 'eye', eye: short ? 'short' : 'long', strength, glasses: 0, distance: short ? FAR : 0.25 })
      }
    }
    update()
  },
  draw,
})

function set(values: typeof START): void {
  Object.assign(state, values)
  for (const key of KEYS) shell.setValue(key, values[key])
}

function update(): void {
  shell.setButtonLabel('challenge', challenge ? t('shell.exitChallenge') : t('shell.challenge'))
  const { mode, eye, strength, glasses, distance, apex, incidence, material } = state
  if (mode === 'eye') {
    const need = effort(eye, strength, glasses, distance)
    shell.setEquation(
      `\\begin{gathered} \\text{${L('glasses', 'चश्मा')}}: P = \\dfrac{1}{f} = ${glasses > 0 ? '+' : ''}${glasses.toFixed(1)}\\ \\text{D} \\\\ \\text{${L('the eye must add', 'आँख को जोड़ना है')}}\\ ${need.toFixed(1)}\\ \\text{D} \\\\ \\text{${L('possible', 'संभव')}}: 0\\ \\text{${L('to', 'से')}}\\ ${reserve(eye)}\\ \\text{D} \\end{gathered}`,
    )
  } else {
    const [red, violet] = [650, 410].map((nm) => refract(apex, incidence, index(material, nm)))
    shell.setEquation(
      red && violet
        ? `\\begin{gathered} \\text{${L('red', 'लाल')}}: n = ${index(material, 650).toFixed(3)},\\ \\delta = ${red.turn.toFixed(1)}^\\circ \\\\ \\text{${L('violet', 'बैंगनी')}}: n = ${index(material, 410).toFixed(3)},\\ \\delta = ${violet.turn.toFixed(1)}^\\circ \\end{gathered}`
        : `\\begin{gathered} n \\sin r_2 > 1 \\\\ \\text{${L('total reflection', 'पूर्ण आंतरिक परावर्तन')}} \\end{gathered}`,
    )
  }
  // The weakest glasses: one step weaker would no longer be enough.
  const weaker = glasses - Math.sign(glasses) * 0.5
  const best = glasses !== 0 && sharp() && !isSharp(eye, strength, weaker, distance)
  const wanted = eye === 'short' ? -strength : strength
  shell.showScore(challenge, best ? 100 : Math.max(0, Math.round(88 - Math.abs(glasses - wanted) * 14)))
  shell.requestDraw()
}

update()
