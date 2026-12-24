import { quiz } from './quiz'
import type { SimMeta } from './registry'
import type { Worksheet } from './worksheets'

export type Kind = 'mix' | 'choose' | 'write'
export const KINDS: Kind[] = ['mix', 'choose', 'write']
export const LENGTHS = [5, 10, 15, 20, 25, 30, 40]

export interface Paper {
  /** Questions with options, in the order they are printed. */
  choose: { sim: SimMeta; question: string; options: string[]; right: number }[]
  write: { sim: SimMeta; question: string; answer: string }[]
}

/** Worksheet questions that make no sense away from their simulation, counted from 0. */
const NEEDS_SIMULATION: Record<string, number[]> = {
  'function-transformer': [0, 1, 3, 4],
  'projectile-motion': [2],
  'force-ramp': [0, 4],
  'balance-equations': [4],
  'coordinate-plane': [4],
  'circle-pi': [3],
  'derivative-visualizer': [4],
  'probability-lab': [3, 7],
  'optics-bench': [0],
  'energy-skate-park': [2, 3, 4],
  'collisions-lab': [1],
  'titration-lab': [4],
  'electrolysis-water': [2, 4],
  'fourier-series': [0, 1, 4],
  'cell-explorer': [9],
  'solar-system': [8, 9],
  'dna-genetics': [0],
  'sorting-visualizer': [2],
  ecosystem: [8],
  'electromagnetic-induction': [6],
  photosynthesis: [2, 4, 8],
  'photoelectric-effect': [1],
  osmosis: [2, 9],
  'normal-distribution': [7],
  'number-line': [1, 2, 6],
  shapes: [2],
  'water-cycle': [5],
  magnets: [6],
  'pid-control': [3],
}

/** The same seed always gives the same numbers, so a paper can be opened again from its link. */
function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let x = Math.imul(state ^ (state >>> 15), 1 | state)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Takes one from each pile in turn, so every topic gets its share. */
function deal<T>(piles: T[][], count: number): T[] {
  const out: T[] = []
  for (let round = 0; out.length < count && piles.some((pile) => pile.length > round); round++) {
    for (const pile of piles) if (pile.length > round && out.length < count) out.push(pile[round])
  }
  return out
}

export function makePaper(
  sims: SimMeta[],
  count: number,
  kind: Kind,
  seed: number,
  worksheets: Record<string, Worksheet>,
  hindi: boolean,
): Paper {
  const random = seeded(seed)
  const usable = (sim: SimMeta, q: number) => !NEEDS_SIMULATION[sim.id]?.includes(q)
  // Topics take turns in a random order; otherwise the first ones would get the extra questions.
  const order = shuffled(sims, random)
  const inOrder = <T extends { sim: SimMeta; q: number }>(items: T[]) =>
    items.sort((a, b) => sims.indexOf(a.sim) - sims.indexOf(b.sim) || a.q - b.q)

  const chooseWanted = kind === 'write' ? 0 : kind === 'choose' ? count : Math.ceil(count / 2)
  const chosen = deal(
    order.map((sim) => shuffled(quiz[sim.id].filter(({ q }) => usable(sim, q)).map((item) => ({ sim, ...item })), random)),
    chooseWanted,
  )
  const taken = new Set(chosen.map(({ sim, q }) => `${sim.id} ${q}`))
  const written =
    kind === 'choose'
      ? []
      : deal(
          order.map((sim) =>
            shuffled(
              worksheets[sim.id].questions
                .map((_, q) => ({ sim, q }))
                .filter(({ q }) => usable(sim, q) && !taken.has(`${sim.id} ${q}`)),
              random,
            ),
          ),
          count - chosen.length,
        )

  return {
    choose: inOrder(chosen).map(({ sim, q, en, hi }) => {
      const text = (hindi && hi) || en
      const options = shuffled(text, random)
      return { sim, question: worksheets[sim.id].questions[q][0], options, right: options.indexOf(text[0]) }
    }),
    write: inOrder(written).map(({ sim, q }) => {
      const [question, answer] = worksheets[sim.id].questions[q]
      return { sim, question, answer }
    }),
  }
}
