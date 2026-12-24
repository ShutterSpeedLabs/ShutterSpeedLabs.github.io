export type Plant = 'second' | 'third' | 'zero'
export interface Loop {
  plant: Plant
  gain: number
  a: number
  b: number
}
export interface Complex {
  re: number
  im: number
}

/** Where the controller adds a zero. */
export const ZERO = 3

/** Closed-loop equation s³ + c2·s² + c1·s + c0 = 0; the second-order plant has no cubic term. */
export function coefficients({ plant, gain, a, b }: Loop): number[] {
  if (plant === 'second') return [1, a, gain]
  if (plant === 'third') return [1, a + b, a * b, gain]
  return [1, a + b, a * b + gain, ZERO * gain]
}

export function poles(loop: Loop): Complex[] {
  const [, ...c] = coefficients(loop)
  if (c.length === 2) return quadratic(c[0], c[1])
  // One root of a cubic is always real: find it by halving, then divide it out.
  const f = (s: number) => ((s + c[0]) * s + c[1]) * s + c[2]
  let high = 1
  let low = -1 - Math.max(...c.map(Math.abs))
  for (let i = 0; i < 80; i++) {
    const middle = (low + high) / 2
    if (f(middle) > 0) high = middle
    else low = middle
  }
  const real = (low + high) / 2
  return [{ re: real, im: 0 }, ...quadratic(c[0] + real, c[1] + real * (c[0] + real))]
}

function quadratic(b: number, c: number): Complex[] {
  const d = (b * b) / 4 - c
  const root = Math.sqrt(Math.abs(d))
  return d < 0
    ? [{ re: -b / 2, im: root }, { re: -b / 2, im: -root }]
    : [{ re: -b / 2 + root, im: 0 }, { re: -b / 2 - root, im: 0 }]
}

/** The largest gain that is still stable, or Infinity (Routh's rule for a cubic: c2·c1 > c0). */
export function limit({ plant, a, b }: Loop): number {
  if (plant === 'second') return Infinity
  if (plant === 'third') return a * b * (a + b)
  return a + b >= ZERO ? Infinity : (a * b * (a + b)) / (ZERO - a - b)
}

/** How the output follows when the wanted value jumps from 0 to 1. One value for every `dt` seconds. */
export function response(loop: Loop, seconds: number, dt = 0.01): number[] {
  const [, ...c] = coefficients(loop)
  const n = c.length
  // A chain of integrators; the output is a mix of its states.
  const read = loop.plant === 'zero' ? [ZERO * loop.gain, loop.gain, 0] : [loop.gain, 0, 0]
  const slope = (x: number[]) => x.map((_, i) => (i < n - 1 ? x[i + 1] : 1 - x.reduce((sum, value, k) => sum + value * c[n - 1 - k], 0)))
  let x = Array<number>(n).fill(0)
  const add = (d: number[], k: number) => x.map((value, i) => value + d[i] * k)
  const out: number[] = []
  for (let i = 0; i <= Math.round(seconds / dt); i++) {
    out.push(x.reduce((sum, value, k) => sum + value * read[k], 0))
    const k1 = slope(x)
    const k2 = slope(add(k1, dt / 2))
    const k3 = slope(add(k2, dt / 2))
    const k4 = slope(add(k3, dt))
    x = x.map((value, k) => value + ((k1[k] + 2 * k2[k] + 2 * k3[k] + k4[k]) * dt) / 6)
  }
  return out
}
