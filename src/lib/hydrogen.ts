/** Energy of the electron in a hydrogen atom, in electronvolts. */
export const level = (n: number): number => -13.606 / n ** 2

/** Wavelength in nm of the light for a jump between two levels. */
export const wavelength = (from: number, to: number): number => 1239.84 / Math.abs(level(from) - level(to))

/** Roughly the colour that we see at a wavelength; null where the eye sees nothing. */
export function colour(nm: number): [number, number, number] | null {
  if (nm < 380 || nm > 750) return null
  const mix = (a: number[], b: number[], part: number) => a.map((v, i) => Math.round(v + (b[i] - v) * part)) as [number, number, number]
  const stops: [number, number[]][] = [[380, [110, 0, 170]], [420, [110, 40, 255]], [450, [40, 80, 255]], [488, [0, 210, 255]], [510, [0, 235, 90]], [560, [170, 240, 0]], [585, [255, 225, 0]], [610, [255, 130, 0]], [650, [255, 40, 20]], [750, [150, 0, 0]]]
  const i = stops.findIndex(([at]) => at >= nm)
  if (i <= 0) return stops[0][1] as [number, number, number]
  const [[a, from], [b, to]] = [stops[i - 1], stops[i]]
  return mix(from, to, (nm - a) / (b - a))
}
