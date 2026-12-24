/** The slowest wave that goes through the same samples. Negative: it runs backwards. Same unit as the inputs. */
export function alias(signal: number, rate: number): number {
  return signal - rate * Math.round(signal / rate)
}

/** Rounds −1…1 to the nearest of 2^bits evenly spaced levels. */
export function quantise(value: number, bits: number): number {
  const steps = 2 ** bits - 1
  return (Math.round(((value + 1) / 2) * steps) / steps) * 2 - 1
}
