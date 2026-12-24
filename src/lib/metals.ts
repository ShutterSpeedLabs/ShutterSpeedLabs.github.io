export interface Metal {
  symbol: string
  en: string
  hi: string
  /** Charge of its ion, and standard electrode potential in volts. */
  charge: number
  volts: number
  color: string
  /** Colour of a solution of its salt. */
  solution: string
}

/** From the most to the least reactive. */
export const METALS = {
  mg: { symbol: 'Mg', en: 'Magnesium', hi: 'मैग्नीशियम', charge: 2, volts: -2.37, color: '#d5dce6', solution: 'rgba(200, 215, 235, 0.22)' },
  al: { symbol: 'Al', en: 'Aluminium', hi: 'ऐलुमिनियम', charge: 3, volts: -1.66, color: '#b8c4d6', solution: 'rgba(200, 215, 235, 0.22)' },
  zn: { symbol: 'Zn', en: 'Zinc', hi: 'ज़िंक', charge: 2, volts: -0.76, color: '#9fb0c6', solution: 'rgba(200, 215, 235, 0.22)' },
  fe: { symbol: 'Fe', en: 'Iron', hi: 'लोहा', charge: 2, volts: -0.44, color: '#8a8f98', solution: 'rgba(140, 220, 160, 0.35)' },
  pb: { symbol: 'Pb', en: 'Lead', hi: 'सीसा', charge: 2, volts: -0.13, color: '#6f7a8c', solution: 'rgba(200, 215, 235, 0.22)' },
  cu: { symbol: 'Cu', en: 'Copper', hi: 'ताँबा', charge: 2, volts: 0.34, color: '#d98a4e', solution: 'rgba(56, 140, 255, 0.5)' },
  ag: { symbol: 'Ag', en: 'Silver', hi: 'चाँदी', charge: 1, volts: 0.8, color: '#eef2f7', solution: 'rgba(200, 215, 235, 0.22)' },
} satisfies Record<string, Metal>
export type MetalId = keyof typeof METALS

/** How many atoms of the metal and how many ions of the other one react, so that no electrons are left over. */
export function balance(metal: Metal, ion: Metal): [atoms: number, ions: number] {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
  const shared = gcd(metal.charge, ion.charge)
  return [ion.charge / shared, metal.charge / shared]
}

/** A metal pushes a less reactive one out of its salt. */
export const displaces = (metal: Metal, ion: Metal): boolean => metal.volts < ion.volts
