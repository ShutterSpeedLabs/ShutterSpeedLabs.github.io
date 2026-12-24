export type Family = 'alkane' | 'alkene' | 'alcohol' | 'acid'

const EN = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct']
const HI = ['मेथ', 'एथ', 'प्रोप', 'ब्यूट', 'पेंट', 'हेक्स', 'हेप्ट', 'ऑक्ट']
export const LONGEST = EN.length

/** Boiling points in °C of the straight chains: 1-ene, 1-ol and acid. */
export const BOILING: Record<Family, (number | null)[]> = {
  alkane: [-162, -89, -42, -1, 36, 69, 98, 126],
  alkene: [null, -104, -48, -6, 30, 63, 94, 121],
  alcohol: [65, 78, 97, 118, 138, 157, 176, 195],
  acid: [101, 118, 141, 164, 186, 205, 223, 239],
}

/** The smallest number that a double bond or an OH group can get, counted from either end. */
export const place = (family: Family, carbons: number, position: number): number => {
  if (family === 'alcohol') return Math.min(position, carbons + 1 - position)
  return family === 'alkene' ? Math.min(position, carbons - position) : 1
}

export function name(family: Family, carbons: number, position: number, hindi: boolean): string {
  const stem = (hindi ? HI : EN)[carbons - 1]
  const at = place(family, carbons, position)
  if (family === 'alkane') return stem + (hindi ? 'ेन' : 'ane')
  if (family === 'alkene') return carbons < 4 ? stem + (hindi ? 'ीन' : 'ene') : hindi ? `${stem}-${at}-ईन` : `${stem}-${at}-ene`
  if (family === 'alcohol') return carbons < 3 ? stem + (hindi ? 'ेनॉल' : 'anol') : hindi ? `${stem}ेन-${at}-ऑल` : `${stem}an-${at}-ol`
  return hindi ? `${stem}ेनोइक अम्ल` : `${stem}anoic acid`
}

export function atoms(family: Family, carbons: number): { C: number; H: number; O: number } {
  if (family === 'alkane') return { C: carbons, H: 2 * carbons + 2, O: 0 }
  if (family === 'alkene') return { C: carbons, H: 2 * carbons, O: 0 }
  return family === 'alcohol' ? { C: carbons, H: 2 * carbons + 2, O: 1 } : { C: carbons, H: 2 * carbons, O: 2 }
}

/** g/mol */
export const mass = (family: Family, carbons: number): number => {
  const { C, H, O } = atoms(family, carbons)
  return C * 12.011 + H * 1.008 + O * 15.999
}
