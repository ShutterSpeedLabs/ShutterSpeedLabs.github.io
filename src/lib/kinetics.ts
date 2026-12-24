export type Order = '0' | '1' | '2'

const R = 8.314
const ROOM = 298.15
/** Rate constant at 25 °C, and activation energies in J/mol without and with the catalyst. */
const K_ROOM = 0.01
export const BARRIER = { plain: 50000, catalyst: 46000 }

/** Arrhenius: the rate constant at a temperature in °C. */
export function rateConstant(celsius: number, catalyst: boolean): number {
  const factor = K_ROOM * Math.exp(BARRIER.plain / R / ROOM)
  return factor * Math.exp(-(catalyst ? BARRIER.catalyst : BARRIER.plain) / R / (celsius + 273.15))
}

/** What is left of the starting concentration after some seconds. */
export function left(order: Order, k: number, start: number, seconds: number): number {
  if (order === '0') return Math.max(0, start - k * seconds)
  return order === '1' ? start * Math.exp(-k * seconds) : start / (1 + k * start * seconds)
}

export const halfLife = (order: Order, k: number, start: number): number =>
  order === '0' ? start / (2 * k) : order === '1' ? Math.LN2 / k : 1 / (k * start)
