export interface RectifierInput {
  circuit: 'half' | 'bridge'
  /** Peak of the AC input in V. */
  peak: number
  /** Load in Ω, smoothing capacitor in µF, mains frequency in Hz. */
  load: number
  capacitor: number
  mains: number
}

export const DIODE = 0.7
const STEPS = 2000
const PERIODS = 2

export interface RectifierOutput {
  /** Output voltage over two periods, evenly spaced, after everything has settled. */
  wave: number[]
  average: number
  ripple: number
}

/** What the diodes would let through without a capacitor. A bridge always has two diodes in the way. */
export function rectified({ circuit, peak }: Pick<RectifierInput, 'circuit' | 'peak'>, angle: number): number {
  const v = peak * Math.sin(angle)
  return Math.max(0, circuit === 'half' ? v - DIODE : Math.abs(v) - 2 * DIODE)
}

/** Ideal diodes with a fixed drop. The capacitor fills up at the peaks and drains through the load in between. */
export function rectify(input: RectifierInput): RectifierOutput {
  const { load, capacitor, mains } = input
  const dt = 1 / mains / STEPS
  const keep = capacitor ? Math.exp(-dt / (load * capacitor * 1e-6)) : 0
  let v = 0
  // From empty the capacitor reaches its peak in the first period, so a few periods are plenty.
  for (let i = 0; i < STEPS * 4; i++) v = Math.max(rectified(input, (i / STEPS) * Math.PI * 2), v * keep)
  const wave: number[] = []
  for (let i = 0; i <= STEPS * PERIODS; i++) {
    v = Math.max(rectified(input, (i / STEPS) * Math.PI * 2), v * keep)
    wave.push(v)
  }
  const one = wave.slice(0, STEPS)
  return { wave, average: one.reduce((sum, value) => sum + value, 0) / STEPS, ripple: Math.max(...one) - Math.min(...one) }
}
