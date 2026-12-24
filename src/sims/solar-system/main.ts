import '../../styles/global.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { SimShell } from '../../lib/shell'
import { L, t } from '../../lib/i18n'

interface Planet {
  id: string
  name: string
  hi: string
  au: number
  period: number
  size: number
  color: string
}

const PLANETS: Planet[] = [
  { id: 'mercury', name: 'Mercury', hi: 'बुध', au: 0.39, period: 0.24, size: 0.55, color: '#b8b0a8' },
  { id: 'venus', name: 'Venus', hi: 'शुक्र', au: 0.72, period: 0.62, size: 0.75, color: '#e0b07a' },
  { id: 'earth', name: 'Earth', hi: 'पृथ्वी', au: 1, period: 1, size: 0.8, color: '#4cc9f0' },
  { id: 'mars', name: 'Mars', hi: 'मंगल', au: 1.52, period: 1.88, size: 0.65, color: '#e07a5f' },
  { id: 'jupiter', name: 'Jupiter', hi: 'बृहस्पति', au: 5.2, period: 11.86, size: 1.4, color: '#d8a47f' },
  { id: 'saturn', name: 'Saturn', hi: 'शनि', au: 9.58, period: 29.4, size: 1.25, color: '#e8d5a3' },
  { id: 'uranus', name: 'Uranus', hi: 'यूरेनस', au: 19.2, period: 84, size: 1.0, color: '#93e1e8' },
  { id: 'neptune', name: 'Neptune', hi: 'नेपच्यून', au: 30.05, period: 164.8, size: 1.0, color: '#5b8def' },
]

const state = { speed: 0.5, focus: 'earth' }
let playing = true
let challenge = false
let target: Planet | null = null
let simTime = 0
let lastTime = 0

let renderer: THREE.WebGLRenderer | null = null
let camera: THREE.PerspectiveCamera | null = null
let scene: THREE.Scene | null = null
let controls: OrbitControls | null = null
let pendingSize = { width: 0, height: 0 }
const planetMeshes = new Map<string, THREE.Mesh>()
const orbitLines = new Map<string, THREE.Line>()

const orbitRadius = (au: number) => 2.8 + Math.sqrt(au) * 3
const focusPlanet = () => PLANETS.find((p) => p.id === state.focus) ?? PLANETS[2]

const shell = new SimShell({
  title: t('title.solar-system'),
  subtitle: t('sub.solar-system'),
  customRender: true,
  onResize: (_canvas, width, height) => {
    pendingSize = { width, height }
    if (renderer && camera) resizeScene(width, height)
  },
  sliders: [
    {
      id: 'speed',
      label: t('sol.speed'),
      min: 0.1,
      max: 5,
      step: 0.1,
      value: state.speed,
      format: (v) => v.toFixed(1),
    },
  ],
  selects: [
    {
      id: 'focus',
      label: t('sol.planet'),
      options: PLANETS.map((p) => ({ value: p.id, label: L(p.name, p.hi) })),
      value: state.focus,
    },
  ],
  buttons: [
    { id: 'play', label: t('fourier.pause'), primary: true },
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.solar-system',
  onInput: (id, value) => {
    if (id === 'speed') state.speed = Number(value)
    else if (id === 'focus') state.focus = value as string
    update()
  },
  onButton: (id) => {
    if (id === 'play') {
      playing = !playing
      shell.setButtonLabel('play', playing ? t('fourier.pause') : t('fourier.play'))
    }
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
      Object.assign(state, { speed: 0.5, focus: 'earth' })
      simTime = 0
      shell.setValue('speed', 0.5)
      shell.setValue('focus', 'earth')
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
})

setupScene(shell.canvas)
if (pendingSize.width) resizeScene(pendingSize.width, pendingSize.height)
update()
requestAnimationFrame(animate)

function setupScene(canvas: HTMLCanvasElement): void {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0f1a)

  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500)
  camera.position.set(0, 15, 26)

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = 6
  controls.maxDistance = 80
  controls.target.set(0, 0, 0)

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0xf7b267, emissive: 0xf59e0b, emissiveIntensity: 1.4 }),
  )
  scene.add(sun)
  const light = new THREE.PointLight(0xfff3d6, 2.4, 0, 0)
  scene.add(light)
  scene.add(new THREE.AmbientLight(0x405070, 0.9))

  const starGeo = new THREE.BufferGeometry()
  const starPos = new Float32Array(600 * 3)
  for (let i = 0; i < 600; i++) {
    const r = 60 + Math.random() * 80
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    starPos[i * 3 + 1] = r * Math.cos(phi)
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
  scene.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0x9fb3c8, size: 0.5, sizeAttenuation: true }),
    ),
  )

  for (const planet of PLANETS) {
    const radius = orbitRadius(planet.au)
    const points: THREE.Vector3[] = []
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2
      points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius))
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: 0x223047, transparent: true, opacity: 0.7 }),
    )
    scene.add(line)
    orbitLines.set(planet.id, line)

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(planet.size, 24, 24),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(planet.color), roughness: 0.8, metalness: 0.1 }),
    )
    scene.add(mesh)
    planetMeshes.set(planet.id, mesh)

    if (planet.id === 'saturn') {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(planet.size * 1.4, planet.size * 2.2, 48),
        new THREE.MeshBasicMaterial({ color: 0xe8d5a3, side: THREE.DoubleSide, transparent: true, opacity: 0.6 }),
      )
      ring.rotation.x = Math.PI / 2.2
      mesh.add(ring)
    }
  }
}

function resizeScene(width: number, height: number): void {
  if (!renderer || !camera) return
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

function animate(now: number): void {
  requestAnimationFrame(animate)
  if (!lastTime) lastTime = now
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  if (playing) simTime += dt * state.speed

  for (const planet of PLANETS) {
    const mesh = planetMeshes.get(planet.id)
    if (!mesh) continue
    const angle = (simTime / planet.period) * Math.PI * 2
    const radius = orbitRadius(planet.au)
    // Seen from above the Sun's north pole, every planet orbits anticlockwise.
    mesh.position.set(Math.cos(angle) * radius, 0, -Math.sin(angle) * radius)
    mesh.rotation.y += dt * 0.4
  }

  controls?.update()
  if (renderer && scene && camera) renderer.render(scene, camera)
}

function applyFocus(): void {
  for (const planet of PLANETS) {
    const line = orbitLines.get(planet.id)
    if (line) {
      const material = line.material as THREE.LineBasicMaterial
      material.color.set(planet.id === state.focus ? 0x4cc9f0 : 0x223047)
      material.opacity = planet.id === state.focus ? 1 : 0.7
    }
    const mesh = planetMeshes.get(planet.id)
    if (mesh) mesh.scale.setScalar(planet.id === state.focus ? 1.35 : 1)
  }
}

function makeTarget(): Planet {
  return PLANETS[Math.floor(Math.random() * PLANETS.length)]
}

function update(): void {
  applyFocus()
  const planet = focusPlanet()
  const targetLine =
    challenge && target
      ? `\\\\ \\text{${L('Target', 'लक्ष्य')} } T \\approx ${target.period.toFixed(2)}\\ \\text{${L('yr', 'वर्ष')}}`
      : ''
  shell.setEquation(
    `\\begin{gathered} \\text{${L(planet.name, planet.hi)}} \\qquad T = ${planet.period.toFixed(2)}\\ \\text{${L('yr', 'वर्ष')}} \\\\ T^2 = ${(planet.period * planet.period).toFixed(2)} \\qquad a^3 = ${(planet.au ** 3).toFixed(2)}${targetLine} \\end{gathered}`,
  )
  if (challenge && target) {
    const diff = Math.abs(planet.period - target.period) / target.period
    shell.showScore(true, Math.max(0, Math.round(100 - diff * 100)))
  } else {
    shell.showScore(false)
  }
  shell.requestDraw()
}
