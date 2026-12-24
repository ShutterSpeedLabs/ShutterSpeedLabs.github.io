export type Surroundings = 'light' | 'dark' | 'change'

/** In the third case the bark is dark at first and becomes light again after this many generations. */
export const TURN = 30

/**
 * Share of dark moths in every generation, 0 to 1. Of the moths that are easy to see, the part `eaten` is lost before
 * they have young; the others all survive. Young moths look like their parents.
 */
export function shares(start: number, eaten: number, where: Surroundings, generations: number): number[] {
  const out = [start]
  for (let i = 1; i <= generations; i++) {
    const p = out[i - 1]
    const darkBark = where === 'dark' || (where === 'change' && i <= TURN)
    const dark = p * (darkBark ? 1 : 1 - eaten)
    const light = (1 - p) * (darkBark ? 1 - eaten : 1)
    out.push(dark / (dark + light))
  }
  return out
}
