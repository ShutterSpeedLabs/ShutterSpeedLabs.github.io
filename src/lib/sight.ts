export type Eye = 'normal' | 'short' | 'long' | 'old'

/** How much stronger the lens of an eye can make itself, in dioptres. With age it gets stiff. */
export const reserve = (eye: Eye): number => (eye === 'old' ? 1 : 4)

/** Dioptres the eye has to add for a sharp picture. Below 0 or above its reserve the picture is blurred. */
export function effort(eye: Eye, strength: number, glasses: number, distance: number): number {
  const error = eye === 'short' ? strength : eye === 'long' ? -strength : 0
  return 1 / distance - glasses - error
}

export const isSharp = (eye: Eye, strength: number, glasses: number, distance: number): boolean => {
  const need = effort(eye, strength, glasses, distance)
  return need >= -1e-9 && need <= reserve(eye) + 1e-9
}

/** Refractive index = a + b/λ² (λ in nm). */
export const GLASS = { crown: [1.5046, 4200], flint: [1.728, 13420], water: [1.3239, 3110] } as const
export type Material = keyof typeof GLASS
export const index = (material: Material, wavelength: number): number => GLASS[material][0] + GLASS[material][1] / wavelength ** 2

export interface Refracted {
  /** Angles inside the glass and behind it, and the total turn; in degrees. */
  inside: number
  second: number
  out: number
  turn: number
}

/** A ray through a prism; null if it cannot leave through the second side. */
export function refract(apex: number, incidence: number, n: number): Refracted | null {
  const rad = Math.PI / 180
  const inside = Math.asin(Math.sin(incidence * rad) / n) / rad
  const second = apex - inside
  const sine = n * Math.sin(second * rad)
  if (Math.abs(sine) > 1) return null
  const out = Math.asin(sine) / rad
  return { inside, second, out, turn: incidence + out - apex }
}
