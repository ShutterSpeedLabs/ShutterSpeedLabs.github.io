/** Litres each day: filtered by both kidneys; water in food and made by the body; lost with breath and stool. */
export const FILTERED = 180
const FOOD = 1
const HIDDEN = 0.5
/** What must leave the body, in milliosmoles: from protein and other food, and for each gram of salt. */
const WASTE = 600
const SALT = 34
/** The strongest and the weakest urine that human kidneys can make, in mosm/L. */
export const STRONGEST = 1200
export const WEAKEST = 50

export interface Balance {
  urine: number
  /** mosm/L */
  strength: number
  /** Water that the body gains or loses in a day. */
  change: number
  /** Signal to save water (the hormone ADH), 0 to 1. */
  signal: number
}

export function balance(drink: number, sweat: number, salt: number): Balance {
  const waste = WASTE + SALT * salt
  const spare = drink + FOOD - sweat - HIDDEN
  const urine = Math.min(waste / WEAKEST, Math.max(waste / STRONGEST, spare))
  const strength = waste / urine
  return { urine, strength, change: spare - urine, signal: Math.log(strength / WEAKEST) / Math.log(STRONGEST / WEAKEST) }
}
