import '../../styles/global.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { SimShell } from '../../lib/shell'
import { getTheme } from '../../lib/theme'
import { L, t } from '../../lib/i18n'

type El = 'H' | 'C' | 'O' | 'N'

interface Molecule {
  id: string
  name: string
  hi: string
  latex: string
  molarMass: number
  atoms: { el: El; pos: [number, number, number] }[]
  /** Atom, atom and, for double bonds, an order of 2. */
  bonds: [number, number, number?][]
}

const MOLECULES: Molecule[] = [
  {
    id: 'water', name: 'Water', hi: 'जल', latex: 'H_2O', molarMass: 18,
    atoms: [
      { el: 'O', pos: [0, 0.12, 0] },
      { el: 'H', pos: [0.76, -0.48, 0] },
      { el: 'H', pos: [-0.76, -0.48, 0] },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  {
    id: 'methane', name: 'Methane', hi: 'मीथेन', latex: 'CH_4', molarMass: 16,
    atoms: [
      { el: 'C', pos: [0, 0, 0] },
      { el: 'H', pos: [0.63, 0.63, 0.63] },
      { el: 'H', pos: [0.63, -0.63, -0.63] },
      { el: 'H', pos: [-0.63, 0.63, -0.63] },
      { el: 'H', pos: [-0.63, -0.63, 0.63] },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  {
    id: 'ammonia', name: 'Ammonia', hi: 'अमोनिया', latex: 'NH_3', molarMass: 17,
    atoms: [
      { el: 'N', pos: [0, 0, 0.15] },
      { el: 'H', pos: [0.94, 0, -0.2] },
      { el: 'H', pos: [-0.47, 0.81, -0.2] },
      { el: 'H', pos: [-0.47, -0.81, -0.2] },
    ],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  {
    id: 'co2', name: 'Carbon dioxide', hi: 'कार्बन डाइऑक्साइड', latex: 'CO_2', molarMass: 44,
    atoms: [
      { el: 'C', pos: [0, 0, 0] },
      { el: 'O', pos: [1.16, 0, 0] },
      { el: 'O', pos: [-1.16, 0, 0] },
    ],
    bonds: [[0, 1, 2], [0, 2, 2]],
  },
  {
    id: 'ethene', name: 'Ethene', hi: 'ईथीन', latex: 'C_2H_4', molarMass: 28,
    atoms: [
      { el: 'C', pos: [0.67, 0, 0] },
      { el: 'C', pos: [-0.67, 0, 0] },
      { el: 'H', pos: [1.24, 0.93, 0] },
      { el: 'H', pos: [1.24, -0.93, 0] },
      { el: 'H', pos: [-1.24, 0.93, 0] },
      { el: 'H', pos: [-1.24, -0.93, 0] },
    ],
    bonds: [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]],
  },
  {
    id: 'benzene', name: 'Benzene', hi: 'बेंजीन', latex: 'C_6H_6', molarMass: 78,
    atoms: [
      ...[0, 1, 2, 3, 4, 5].map((i) => ({
        el: 'C' as El,
        pos: [Math.cos((i * Math.PI) / 3) * 1.4, Math.sin((i * Math.PI) / 3) * 1.4, 0] as [number, number, number],
      })),
      ...[0, 1, 2, 3, 4, 5].map((i) => ({
        el: 'H' as El,
        pos: [Math.cos((i * Math.PI) / 3) * 2.4, Math.sin((i * Math.PI) / 3) * 2.4, 0] as [number, number, number],
      })),
    ],
    bonds: [
      [0, 1, 2], [1, 2], [2, 3, 2], [3, 4], [4, 5, 2], [5, 0],
      [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11],
    ],
  },
]

const COLORS: Record<El, number> = { H: 0xe8eef7, C: 0x5b6b82, O: 0xf25f5c, N: 0x5b8def }
const RADII: Record<El, number> = { H: 0.24, C: 0.36, O: 0.34, N: 0.34 }

const state = { molecule: 'water' }
let challenge = false
let target: number | null = null

let renderer: THREE.WebGLRenderer | null = null
let camera: THREE.PerspectiveCamera | null = null
let scene: THREE.Scene | null = null
let controls: OrbitControls | null = null
let group: THREE.Group | null = null
let pendingSize = { width: 0, height: 0 }
let lastTime = 0

const background = () => new THREE.Color(getTheme() === 'light' ? 0xe6ecf5 : 0x0a0f1a)
const current = () => MOLECULES.find((m) => m.id === state.molecule) ?? MOLECULES[0]

const shell = new SimShell({
  title: t('title.molecular-viewer'),
  subtitle: t('sub.molecular-viewer'),
  customRender: true,
  onTheme: () => {
    if (scene) scene.background = background()
  },
  onResize: (_canvas, width, height) => {
    pendingSize = { width, height }
    if (renderer && camera) resizeScene(width, height)
  },
  selects: [
    {
      id: 'molecule',
      label: t('mol.molecule'),
      options: MOLECULES.map((m) => ({ value: m.id, label: L(m.name, m.hi) })),
      value: state.molecule,
    },
  ],
  buttons: [
    { id: 'challenge', label: t('shell.challenge') },
    { id: 'new', label: t('shell.newTarget') },
    { id: 'reset', label: t('shell.reset') },
  ],
  notesKey: 'notes.molecular-viewer',
  onInput: (id, value) => {
    if (id === 'molecule') state.molecule = value as string
    buildMolecule()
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
      state.molecule = 'water'
      shell.setValue('molecule', 'water')
      buildMolecule()
      shell.setButtonLabel('challenge', t('shell.challenge'))
    }
    update()
  },
})

setupScene(shell.canvas)
if (pendingSize.width) resizeScene(pendingSize.width, pendingSize.height)
buildMolecule()
update()
requestAnimationFrame(animate)

function setupScene(canvas: HTMLCanvasElement): void {
  scene = new THREE.Scene()
  scene.background = background()
  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200)
  camera.position.set(0, 1.8, 7)
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = 3
  controls.maxDistance = 20
  controls.target.set(0, 0, 0)
  scene.add(new THREE.AmbientLight(0xffffff, 1.2))
  const light = new THREE.PointLight(0xffffff, 2, 0, 0)
  light.position.set(4, 6, 8)
  scene.add(light)
}

function clearGroup(): void {
  if (!group || !scene) return
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose()
      const material = obj.material
      if (Array.isArray(material)) material.forEach((m) => m.dispose())
      else material.dispose()
    }
  })
  scene.remove(group)
  group = null
}

function buildMolecule(): void {
  if (!scene) return
  clearGroup()
  const m = current()
  group = new THREE.Group()
  const scale = 1.5
  const positions = m.atoms.map((a) => new THREE.Vector3(...a.pos).multiplyScalar(scale))

  const bondMaterial = new THREE.MeshStandardMaterial({ color: 0x93a4bc, roughness: 0.6 })
  for (const [i, j, order = 1] of m.bonds) {
    const a = positions[i]
    const b = positions[j]
    const dir = new THREE.Vector3().subVectors(b, a)
    const len = dir.length()
    const thickness = order === 1 ? 0.07 : 0.05
    const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)).normalize()
    for (let k = 0; k < order; k++) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(thickness, thickness, len, 12), bondMaterial)
      cyl.position.copy(a).add(b).multiplyScalar(0.5)
      if (order > 1) cyl.position.addScaledVector(side, (k - (order - 1) / 2) * 0.24)
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
      group.add(cyl)
    }
  }

  m.atoms.forEach((atom, i) => {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(RADII[atom.el] * 1.5, 32, 32),
      new THREE.MeshStandardMaterial({ color: COLORS[atom.el], roughness: 0.45, metalness: 0.05 }),
    )
    sphere.position.copy(positions[i])
    group!.add(sphere)
  })

  scene.add(group)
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
  if (group) group.rotation.y += dt * 0.35
  controls?.update()
  if (renderer && scene && camera) renderer.render(scene, camera)
}

function makeTarget(): number {
  return MOLECULES[Math.floor(Math.random() * MOLECULES.length)].molarMass
}

function update(): void {
  const m = current()
  shell.setEquation(
    `\\begin{gathered} \\mathrm{${m.latex}} \\\\ M = ${m.molarMass}\\ \\text{g/mol} \\qquad ${m.atoms.length}\\ \\text{${L('atoms', 'परमाणु')}} \\end{gathered}`,
  )
  if (challenge && target !== null) {
    shell.showScore(true, Math.max(0, Math.round(100 - (Math.abs(m.molarMass - target) / target) * 100)))
  } else {
    shell.showScore(false)
  }
}
