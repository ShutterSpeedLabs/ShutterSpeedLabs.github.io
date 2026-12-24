export interface Substance {
  /** kJ needed to warm 1 kg by 1 °C: solid, liquid, gas. A substance that does not melt here uses the first one only. */
  heat: [number, number, number]
  /** Temperatures in °C and kJ for 1 kg. */
  melt?: [at: number, latent: number]
  boil?: [at: number, latent: number]
}

export const SUBSTANCES = {
  water: { heat: [2.1, 4.18, 2.0], melt: [0, 334], boil: [100, 2260] },
  oil: { heat: [2.0, 2.0, 2.0] },
  aluminium: { heat: [0.9, 0.9, 0.9] },
  iron: { heat: [0.45, 0.45, 0.45] },
} satisfies Record<string, Substance>

export type Phase = 'solid' | 'melting' | 'liquid' | 'boiling' | 'gas'
export interface Warmth {
  temperature: number
  phase: Phase
  /** How much has melted or boiled away, 0 to 1. */
  done: number
}

/** Where a substance ends up when it starts at a temperature and takes in some energy (kJ). */
export function warm({ heat, melt, boil }: Substance, mass: number, start: number, energy: number): Warmth {
  let left = energy / mass
  let temperature = start
  if (melt) {
    if (temperature < melt[0]) {
      const need = (melt[0] - temperature) * heat[0]
      if (left < need) return { temperature: temperature + left / heat[0], phase: 'solid', done: 0 }
      left -= need
      if (left < melt[1]) return { temperature: melt[0], phase: 'melting', done: left / melt[1] }
      left -= melt[1]
      temperature = melt[0]
    }
  }
  if (!boil) return { temperature: temperature + left / heat[0], phase: 'solid', done: 0 }
  const need = (boil[0] - temperature) * heat[1]
  if (left < need) return { temperature: temperature + left / heat[1], phase: 'liquid', done: 0 }
  left -= need
  if (left < boil[1]) return { temperature: boil[0], phase: 'boiling', done: left / boil[1] }
  return { temperature: boil[0] + (left - boil[1]) / heat[2], phase: 'gas', done: 1 }
}

/** Common temperature of something hot (kg, °C, kJ/kg°C) put into water: the heat lost equals the heat gained. */
export function mix(mass: number, hot: number, heat: number, water: number, cold: number): number {
  const [a, b] = [mass * heat, water * SUBSTANCES.water.heat[1]]
  return (a * hot + b * cold) / (a + b)
}
