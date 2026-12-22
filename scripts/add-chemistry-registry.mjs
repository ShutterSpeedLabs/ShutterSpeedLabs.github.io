import { readFileSync, writeFileSync } from 'node:fs'

const topicMap = {
  'function-transformer': 'algebra',
  'unit-circle': 'trigonometry',
  'fractions-lab': 'number',
  'area-under-curve': 'calculus',
  'projectile-motion': 'mechanics',
  'wave-interference': 'waves',
  'circuit-builder': 'electricity',
  'force-ramp': 'mechanics',
  'balance-equations': 'algebra',
  'coordinate-plane': 'algebra',
  'quadratic-explorer': 'algebra',
  'ratio-percent': 'number',
  'circle-pi': 'geometry',
  'derivative-visualizer': 'calculus',
  'geometry-transformations': 'geometry',
  'probability-lab': 'statistics',
  'data-distributions': 'statistics',
  'optics-bench': 'optics',
  'energy-skate-park': 'energy',
  'collisions-lab': 'mechanics',
  'pendulum-springs': 'waves',
  'sound-harmonics': 'waves',
}

const chem = [
  {
    id: 'ph-scale',
    title: 'pH Scale',
    description: 'Slide the pH and watch indicators change colour across the acid–base scale.',
    grades: '7–10',
    topic: 'acids-bases',
    us: ['MS-PS1-2', 'HS-PS1-2'],
    india: ['CBSE 10 – Acids, Bases and Salts'],
    uk: ['GCSE Chemistry – Acids and bases'],
    descHi: 'pH सरकाएँ और अम्ल–क्षार पैमाने पर सूचकों के रंग बदलते देखें।',
  },
  {
    id: 'balancing-equations',
    title: 'Balancing Equations',
    description: 'Balance atoms on both sides by choosing coefficients for each species.',
    grades: '8–10',
    topic: 'reactions',
    us: ['HS-PS1-7'],
    india: ['CBSE 10 – Chemical Reactions and Equations'],
    uk: ['GCSE Chemistry – Chemical equations'],
    descHi: 'प्रत्येक स्पीशीज़ के गुणांक चुनकर दोनों ओर परमाणु संतुलित करें।',
  },
  {
    id: 'atomic-explorer',
    title: 'Atomic Explorer',
    description: 'Build Bohr models and read protons, neutrons and electrons for each element.',
    grades: '8–11',
    topic: 'atomic-structure',
    us: ['HS-PS1-1'],
    india: ['CBSE 9 – Structure of the Atom', 'CBSE 11 – Atomic Structure'],
    uk: ['GCSE Chemistry – Atomic structure'],
    descHi: 'बोर मॉडल बनाएँ और प्रत्येक तत्व के प्रोटॉन, न्यूट्रॉन व इलेक्ट्रॉन पढ़ें।',
  },
  {
    id: 'periodic-trends',
    title: 'Periodic Trends',
    description: 'Explore atoms 1–20 and see how atomic radius changes across a period.',
    grades: '10–11',
    topic: 'atomic-structure',
    us: ['HS-PS1-1'],
    india: ['CBSE 10 – Periodic Classification of Elements'],
    uk: ['GCSE Chemistry – The periodic table'],
    descHi: 'परमाणु 1–20 देखें और आवर्त में परमाणु त्रिज्या का बदलना जानें।',
  },
  {
    id: 'gas-laws',
    title: 'Gas Laws',
    description: 'Change pressure, temperature and amount and watch the piston volume respond.',
    grades: '9–11',
    topic: 'gases',
    us: ['NGSS HS-PS3-4', 'AP Chemistry – Ideal gas law'],
    india: ['CBSE 11 – States of Matter'],
    uk: ['A-level Physics – Ideal gases'],
    descHi: 'दाब, तापमान और मात्रा बदलें और पिस्टन आयतन की प्रतिक्रिया देखें।',
  },
  {
    id: 'titration-lab',
    title: 'Titration Lab',
    description: 'Add base to acid drop by drop and watch the pH jump at equivalence.',
    grades: '11–12',
    topic: 'acids-bases',
    us: ['AP Chemistry – Acid–base titrations'],
    india: ['CBSE 11 – Ionic Equilibrium'],
    uk: ['A-level Chemistry – Acid–base titrations'],
    descHi: 'अम्ल में बूँद-बूँद क्षार मिलाएँ और तुल्यता बिंदु पर pH उछाल देखें।',
  },
  {
    id: 'solutions-concentration',
    title: 'Solutions & Concentration',
    description: 'Dissolve solute and change the volume to control molarity.',
    grades: '10–12',
    topic: 'solutions',
    us: ['AP Chemistry – Solutions'],
    india: ['CBSE 12 – Solutions'],
    uk: ['A-level Chemistry – Solutions'],
    descHi: 'विलेय घोलें और मोलरता नियंत्रित करने के लिए आयतन बदलें।',
  },
  {
    id: 'electrolysis-water',
    title: 'Electrolysis of Water',
    description: 'Apply a voltage and collect hydrogen and oxygen in a 2:1 ratio.',
    grades: '10–12',
    topic: 'electrochemistry',
    us: ['HS-PS1-4'],
    india: ['CBSE 12 – Electrochemistry'],
    uk: ['GCSE Chemistry – Electrolysis'],
    descHi: 'विभवांतर लगाएँ और हाइड्रोजन व ऑक्सीजन 2:1 अनुपात में इकट्ठा करें।',
  },
  {
    id: 'carbon-compounds',
    title: 'Carbon Compounds',
    description: 'Build alkane chains and count formula, hydrogens and molar mass.',
    grades: '10–12',
    topic: 'carbon-compounds',
    us: ['HS-PS1-3'],
    india: ['CBSE 10 – Carbon and its Compounds'],
    uk: ['GCSE Chemistry – Carbon compounds'],
    descHi: 'एल्केन श्रृंखलाएँ बनाएँ और सूत्र, हाइड्रोजन व आण्विक द्रव्यमान गिनें।',
  },
  {
    id: 'mole-concept',
    title: 'Mole Concept',
    description: 'Weigh a substance and convert grams to moles and particles.',
    grades: '9–11',
    topic: 'basics',
    us: ['HS-PS1-7'],
    india: ['CBSE 11 – Some Basic Concepts of Chemistry'],
    uk: ['GCSE Chemistry – The mole'],
    descHi: 'पदार्थ तौलें और ग्राम को मोल व कणों में बदलें।',
  },
]

let code = readFileSync('src/lib/registry.ts', 'utf8')

code = code.replace("subject: 'math' | 'physics'", "subject: 'math' | 'physics' | 'chemistry'")

for (const [id, topic] of Object.entries(topicMap)) {
  const re = new RegExp(`(id: '${id}'[\\s\\S]*?subject: '(?:math|physics)',\\n)`)
  if (!re.test(code)) throw new Error(`topic anchor not found for ${id}`)
  code = code.replace(re, `$1    topic: '${topic}',\n`)
}

const list = (items) => items.map((item) => `'${item}'`).join(', ')
const entries = chem
  .map(
    (c) => `  {
    id: '${c.id}',
    title: '${c.title}',
    description: '${c.description}',
    subject: 'chemistry',
    topic: '${c.topic}',
    grades: '${c.grades}',
    href: '/sims/${c.id}/',
    curriculum: {
      us: [${list(c.us)}],
      india: [${list(c.india)}],
      uk: [${list(c.uk)}],
    },
  },`,
  )
  .join('\n')

if (!/\n\]\n$/.test(code)) throw new Error('sims array closing not found')
code = code.replace(/\n\]\n$/, `\n${entries}\n]\n`)

const descEntries = chem.map((c) => `  '${c.id}': '${c.descHi}',`).join('\n')
if (!code.includes('\n}\n\nexport const sims')) throw new Error('descriptionsHi closing not found')
code = code.replace('\n}\n\nexport const sims', `\n${descEntries}\n}\n\nexport const sims`)

code = code.replace(
  'export interface SimMeta {',
  'export interface SimMeta {\n  topic: string',
)

writeFileSync('src/lib/registry.ts', code)
console.log(`added topics to ${Object.keys(topicMap).length} sims and ${chem.length} chemistry entries`)
