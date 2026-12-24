export interface Day {
  /** Shares of the population: can still catch it, ill now, recovered. The rest is vaccinated. */
  open: number
  ill: number
  over: number
}
/** One person in a thousand brings the disease in. */
export const FIRST = 0.001

/**
 * The simplest model of an infection. `spread` is how many people one ill person infects when nobody is protected,
 * `days` is how long somebody is infectious. One entry for each day.
 */
export function course(spread: number, days: number, vaccinated: number, length: number): Day[] {
  let now: Day = { open: Math.max(0, 1 - vaccinated - FIRST), ill: FIRST, over: 0 }
  const out = [now]
  const steps = 20
  const slope = ({ open, ill }: Day) => {
    const caught = (spread / days) * open * ill
    return [-caught, caught - ill / days, ill / days]
  }
  for (let day = 0; day < length; day++) {
    for (let i = 0; i < steps; i++) {
      const a = slope(now)
      const half = { open: now.open + a[0] / steps / 2, ill: now.ill + a[1] / steps / 2, over: 0 }
      const b = slope(half)
      now = { open: now.open + b[0] / steps, ill: now.ill + b[1] / steps, over: now.over + b[2] / steps }
    }
    out.push(now)
  }
  return out
}

/** Share that must be protected so that every ill person infects less than one other. */
export const threshold = (spread: number): number => Math.max(0, 1 - 1 / spread)
