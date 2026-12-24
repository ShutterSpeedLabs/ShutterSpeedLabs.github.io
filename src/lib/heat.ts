export type Cycle = 'carnot' | 'otto' | 'diesel'

export interface GasState {
  /** Litres, kPa, K, and entropy in J/K counted from the first point. */
  V: number
  p: number
  T: number
  S: number
}

export interface CycleResult {
  /** The corners of the cycle, and many points along each of its four parts. */
  corners: GasState[]
  parts: GasState[][]
  /** Joules in one cycle. */
  heatIn: number
  work: number
  efficiency: number
}

const GAMMA = 1.4
/** One litre of air at 100 kPa when the cylinder is full and cold. */
const FULL = { V: 1, p: 100 }
/** How much a Carnot engine expands while it takes in heat. */
const CARNOT_EXPANSION = 2

/** Cold-air cycles for an ideal gas with constant heat capacity. kPa times litres gives joules. */
export function solveCycle(cycle: Cycle, hot: number, cold: number, ratio: number): CycleResult {
  const nR = (FULL.p * FULL.V) / cold
  const cv = nR / (GAMMA - 1)
  const cp = cv + nR
  const entropy = (V: number, T: number) => cv * Math.log(T / cold) + nR * Math.log(V / FULL.V)
  const at = (V: number, T: number): GasState => ({ V, T, p: (nR * T) / V, S: entropy(V, T) })

  const steps = 60
  const along = (make: (part: number) => GasState) => Array.from({ length: steps + 1 }, (_, i) => make(i / steps))
  /** Without heat: T·V^(γ−1) stays the same. */
  const adiabatic = (from: GasState, V2: number) => along((s) => { const V = from.V * (V2 / from.V) ** s; return at(V, from.T * (from.V / V) ** (GAMMA - 1)) })

  const a = at(FULL.V, cold)
  if (cycle === 'carnot') {
    // Cold: squeeze at constant temperature, then without heat; hot: the same backwards.
    const b = at(FULL.V / CARNOT_EXPANSION, cold)
    const lift = (hot / cold) ** (1 / (GAMMA - 1))
    const c = at(b.V / lift, hot)
    const d = at(a.V / lift, hot)
    const heatIn = nR * hot * Math.log(CARNOT_EXPANSION)
    const heatOut = nR * cold * Math.log(CARNOT_EXPANSION)
    return {
      corners: [a, b, c, d],
      parts: [
        along((s) => at(a.V * (b.V / a.V) ** s, cold)),
        adiabatic(b, c.V),
        along((s) => at(c.V * (d.V / c.V) ** s, hot)),
        adiabatic(d, a.V),
      ],
      heatIn,
      work: heatIn - heatOut,
      efficiency: 1 - cold / hot,
    }
  }

  const squeeze = adiabatic(a, FULL.V / ratio)
  const b = squeeze[steps]
  const otto = cycle === 'otto'
  // Burning: at constant volume (petrol) or at constant pressure (diesel).
  const c = otto ? at(b.V, hot) : at((b.V * hot) / b.T, hot)
  const burn = along((s) => (otto ? at(b.V, b.T + (hot - b.T) * s) : at(b.V + (c.V - b.V) * s, b.T * (1 + (c.V / b.V - 1) * s))))
  const power = adiabatic(c, FULL.V)
  const d = power[steps]
  const heatIn = (otto ? cv : cp) * (hot - b.T)
  const work = heatIn - cv * (d.T - cold)
  return { corners: [a, b, c, d], parts: [squeeze, burn, power, along((s) => at(FULL.V, d.T + (cold - d.T) * s))], heatIn, work, efficiency: work / heatIn }
}
