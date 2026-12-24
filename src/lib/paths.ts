import { classLabel, SUBJECTS, type Subject } from './cards'
import { chapterInHindi } from './chapters-hi'
import { getLocale, L } from './i18n'
import { sims, type SimMeta } from './registry'

export type Country = keyof SimMeta['curriculum']
export const COUNTRIES: Country[] = ['india', 'us', 'uk']
export const countryLabel = (country: Country) =>
  ({ india: L('India (CBSE)', 'भारत (CBSE)'), us: L('United States', 'अमेरिका'), uk: L('United Kingdom', 'ब्रिटेन') })[country]

/** The order in which topics build on each other. */
const ORDER = [
  'shapes', 'number-line', 'place-value', 'clock-time', 'times-tables', 'money', 'area-perimeter', 'angles-symmetry', 'data-charts', 'fractions-lab', 'number-zoom', 'ratio-percent', 'balance-equations', 'coordinate-plane',
  'geometry-transformations', 'circle-pi', 'data-distributions', 'probability-lab', 'pythagoras', 'solids', 'two-lines', 'sequences', 'circle-theorems', 'correlation', 'counting-trees', 'quadratic-explorer', 'function-transformer',
  'unit-circle', 'derivative-visualizer', 'optimum-slopes', 'area-under-curve', 'normal-distribution', 'vectors-matrices', 'fourier-series',
  'magnets', 'light-shadow', 'day-night', 'solar-system', 'plate-tectonics', 'motion-graphs', 'levers-pressure', 'force-ramp', 'energy-skate-park', 'circuit-builder', 'optics-bench', 'eye-prism', 'projectile-motion',
  'collisions-lab', 'rotational-motion', 'heating-curve', 'pendulum-springs', 'sound-harmonics', 'wave-interference', 'electric-field', 'magnetic-current', 'electromagnetic-induction',
  'ac-circuits', 'photoelectric-effect', 'atom-light', 'half-life',
  'states-of-matter', 'separating-mixtures', 'atomic-explorer', 'periodic-trends', 'ph-scale', 'balancing-equations', 'carbon-compounds', 'organic-molecules', 'reactivity-series', 'mole-concept', 'molecular-viewer',
  'gas-laws', 'solutions-concentration', 'chemical-equilibrium', 'reaction-energy', 'reaction-rate', 'titration-lab', 'electrolysis-water',
  'food-chain', 'water-cycle', 'digestion-breathing', 'cell-explorer', 'osmosis', 'enzymes', 'cell-division', 'photosynthesis', 'heart', 'kidneys', 'epidemic', 'reflex', 'ecosystem', 'dna-genetics', 'dna-protein', 'natural-selection',
  'logic-gates', 'sorting-visualizer', 'neural-network',
  'rectifier', 'transistor-amplifier', 'op-amp', 'filters', 'transformer', 'three-phase',
  'truss-bridge', 'beam-bending', 'mohrs-circle', 'pipe-flow', 'heat-engine', 'gears', 'vibration', 'pid-control', 'root-locus',
  'sampling', 'flip-flops', 'graph-paths',
]

/** Beyond school: the same stage in every country. */
const ENGINEERING = 'Engineering'

const UK_STAGES = ['KS1', 'KS2', 'KS3', 'GCSE', 'A-level', 'BTEC']

export interface Step {
  sim: SimMeta
  /** Chapters or standards it covers at this stage. */
  topics: string[]
}

export interface Stage {
  id: string
  label: string
  steps: Step[]
}

/** Which stages a curriculum entry belongs to, and what to call it there. */
function place(country: Country, entry: string): { ids: string[]; topic: string } {
  const [head, ...rest] = entry.split(' – ')
  const topic = rest.join(' – ') || entry
  if (head === ENGINEERING) return { ids: [ENGINEERING], topic: getLocale() === 'hi' ? chapterInHindi(topic) : topic }
  if (country === 'india') {
    return { ids: [head.replace('CBSE ', '')], topic: getLocale() === 'hi' ? chapterInHindi(topic) : topic }
  }
  if (country === 'uk') return { ids: UK_STAGES.filter((id) => head.includes(id)), topic }
  const id = /^(K|1|2)[.-]/.test(entry) ? 'k2' : /^[345][.-]/.test(entry) ? 'g35' : /^([678]\.|MS-)/.test(entry) ? 'g68' : /^(AP|CSP)/.test(entry) ? 'ap' : 'hs'
  return { ids: [id], topic }
}

const stageList = (country: Country) => [...schoolStages(country), { id: ENGINEERING, label: L('Engineering', 'इंजीनियरी') }]

function schoolStages(country: Country): { id: string; label: string }[] {
  if (country === 'india') return Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), label: classLabel(i + 1) }))
  if (country === 'uk') return UK_STAGES.map((id) => ({ id, label: id === 'BTEC' ? 'BTEC Level 3 Engineering' : id }))
  return [
    { id: 'k2', label: L('Kindergarten – Grade 2', 'किंडरगार्टन – ग्रेड 2') },
    { id: 'g35', label: L('Grades 3–5', 'ग्रेड 3–5') },
    { id: 'g68', label: L('Middle school (6–8)', 'मिडिल स्कूल (6–8)') },
    { id: 'hs', label: L('High school', 'हाई स्कूल') },
    { id: 'ap', label: 'AP' },
  ]
}

export function stages(country: Country): Stage[] {
  const inOrder = [...sims].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))
  return stageList(country)
    .map(({ id, label }) => ({
      id,
      label,
      steps: inOrder.flatMap((sim) => {
        const topics = sim.curriculum[country].map((entry) => place(country, entry)).filter(({ ids }) => ids.includes(id))
        return topics.length ? [{ sim, topics: topics.map(({ topic }) => topic) }] : []
      }),
    }))
    .filter(({ steps }) => steps.length > 0)
}

export const bySubject = (steps: Step[]): { subject: Subject; steps: Step[] }[] =>
  SUBJECTS.map((subject) => ({ subject, steps: steps.filter(({ sim }) => sim.subject === subject) })).filter(({ steps: own }) => own.length > 0)
