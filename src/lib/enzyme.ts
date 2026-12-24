export const ENZYMES = {
  amylase: { en: 'Amylase (saliva)', hi: 'ऐमिलेज़ (लार)', best: 39, breaks: 43, ph: 7, color: '#4cc9f0' },
  pepsin: { en: 'Pepsin (stomach)', hi: 'पेप्सिन (आमाशय)', best: 39, breaks: 43, ph: 2, color: '#f472b6' },
  trypsin: { en: 'Trypsin (small intestine)', hi: 'ट्रिप्सिन (छोटी आँत)', best: 39, breaks: 43, ph: 8, color: '#a78bfa' },
  spring: { en: 'From a hot-spring bacterium', hi: 'गर्म झरने के जीवाणु का', best: 76, breaks: 80, ph: 8, color: '#f7b267' },
} as const
export type EnzymeId = keyof typeof ENZYMES

/** Half of the top speed is reached at this concentration, in mmol/L. */
export const HALF = 2

/** Twice as fast for every 10 °C, but near the breaking temperature the enzyme loses its shape. */
const raw = (id: EnzymeId, celsius: number) => 2 ** ((celsius - ENZYMES[id].best) / 10) / (1 + Math.exp((celsius - ENZYMES[id].breaks) / 2))
const tops = Object.fromEntries((Object.keys(ENZYMES) as EnzymeId[]).map((id) => [id, Math.max(...Array.from({ length: 1001 }, (_, i) => raw(id, i / 10)))])) as Record<EnzymeId, number>

export const byHeat = (id: EnzymeId, celsius: number): number => raw(id, celsius) / tops[id]
export const byAcid = (id: EnzymeId, ph: number): number => Math.exp(-(((ph - ENZYMES[id].ph) / 1.5) ** 2))
export const byAmount = (amount: number): number => amount / (HALF + amount)
/** Speed as a part of the top speed. */
export const speed = (id: EnzymeId, celsius: number, ph: number, amount: number): number => byHeat(id, celsius) * byAcid(id, ph) * byAmount(amount)
/** How much of the enzyme still has its shape. */
export const intact = (id: EnzymeId, celsius: number): number => 1 / (1 + Math.exp((celsius - ENZYMES[id].breaks) / 2))
