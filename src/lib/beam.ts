export type Support = 'simple' | 'cantilever'

export interface BeamInput {
  support: Support
  /** Span in m, load in kN, load position in m from the left. */
  span: number
  load: number
  at: number
  /** Young's modulus in GPa, and the section in mm. */
  modulus: number
  width: number
  depth: number
}

export interface BeamState {
  /** kN, at a distance x from the left. */
  shear: (x: number) => number
  /** kN·m; positive bends the beam downwards in the middle (sagging). */
  moment: (x: number) => number
  /** mm, downwards. */
  deflection: (x: number) => number
  reactions: { left: number; right: number; fixing: number }
  maxMoment: number
  maxDeflection: number
  /** MPa, at the outer fibres. */
  maxStress: number
}

/** Point load on a beam of constant section, by the usual Euler–Bernoulli formulas. */
export function solveBeam({ support, span: L, load: P, at: a, modulus, width, depth }: BeamInput): BeamState {
  const inertia = (width * depth ** 3) / 12 // mm⁴
  // kN·m³ divided by this gives mm.
  const stiffness = (modulus * 1e9 * inertia * 1e-12) / 1e6
  const b = L - a

  const state =
    support === 'simple'
      ? {
          reactions: { left: (P * b) / L, right: (P * a) / L, fixing: 0 },
          shear: (x: number) => (x < a ? (P * b) / L : (-P * a) / L),
          moment: (x: number) => (x < a ? (P * b * x) / L : (P * a * (L - x)) / L),
          deflection: (x: number) =>
            x <= a
              ? (P * b * x * (L * L - b * b - x * x)) / (6 * L * stiffness)
              : (P * a * (L - x) * (L * L - a * a - (L - x) ** 2)) / (6 * L * stiffness),
        }
      : {
          // Fixed at the left end, free at the right.
          reactions: { left: P, right: 0, fixing: P * a },
          shear: (x: number) => (x < a ? P : 0),
          moment: (x: number) => (x < a ? -P * (a - x) : 0),
          deflection: (x: number) => (x <= a ? (P * x * x * (3 * a - x)) / (6 * stiffness) : (P * a * a * (3 * x - a)) / (6 * stiffness)),
        }

  let maxDeflection = 0
  for (let i = 0; i <= 400; i++) maxDeflection = Math.max(maxDeflection, state.deflection((L * i) / 400))
  const maxMoment = support === 'simple' ? (P * a * b) / L : P * a
  return { ...state, maxMoment, maxDeflection, maxStress: (maxMoment * 1e6 * (depth / 2)) / inertia }
}
