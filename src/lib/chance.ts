export const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1))
/** Ways to pick r out of n: without order, and with order. */
export const choose = (n: number, r: number): number => (r < 0 || r > n ? 0 : Math.round(Array.from({ length: r }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1)))
export const arrange = (n: number, r: number): number => choose(n, r) * factorial(r)
/** Chance of exactly k hits in n tries. */
export const binomial = (n: number, p: number, k: number): number => choose(n, k) * p ** k * (1 - p) ** (n - k)

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export type Fraction = [top: number, bottom: number]
export const reduce = ([top, bottom]: Fraction): Fraction => {
  const shared = gcd(top, bottom) || 1
  return [top / shared, bottom / shared]
}

/** Two balls out of a bag, one after the other: chances for red-red, red-blue, blue-red and blue-blue. */
export function twoBalls(red: number, blue: number, back: boolean): { first: Fraction[]; second: Fraction[]; both: Fraction[] } {
  const all = red + blue
  const left = back ? all : all - 1
  const gone = back ? 0 : 1
  const first: Fraction[] = [[red, all], [blue, all]]
  const second: Fraction[] = [[Math.max(0, red - gone), left], [blue, left], [red, left], [Math.max(0, blue - gone), left]]
  return { first, second, both: second.map(([top, bottom], i) => [first[i < 2 ? 0 : 1][0] * top, all * bottom]) }
}
