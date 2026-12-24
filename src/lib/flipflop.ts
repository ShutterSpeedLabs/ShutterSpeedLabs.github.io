export type Circuit = 'd' | 'jk' | 'counter' | 'shift'
export type Bit = 0 | 1
/** What the inputs were at one rising edge of the clock. */
export type Pulse = [first: Bit, second: Bit]

/** The outputs after one rising edge. q[0] is the output nearest to the input. */
export function clock(circuit: Circuit, q: Bit[], [first, second]: Pulse): Bit[] {
  if (circuit === 'd') return [first]
  if (circuit === 'jk') return [first && second ? ((1 - q[0]) as Bit) : first ? 1 : second ? 0 : q[0]]
  if (circuit === 'shift') return [first, ...q.slice(0, -1)]
  // A counter: each output flips when all the outputs before it are 1.
  if (!first) return [...q]
  let carry = true
  return q.map((bit) => {
    const flipped = carry ? ((1 - bit) as Bit) : bit
    carry &&= bit === 1
    return flipped
  })
}

/** Outputs before the first pulse and after each one. */
export function run(circuit: Circuit, bits: number, pulses: Pulse[]): Bit[][] {
  const size = circuit === 'd' || circuit === 'jk' ? 1 : bits
  const states: Bit[][] = [Array<Bit>(size).fill(0)]
  for (const pulse of pulses) states.push(clock(circuit, states[states.length - 1], pulse))
  return states
}

/** Reads the outputs as a binary number, q[0] being the ones. */
export const count = (q: Bit[]): number => q.reduce<number>((sum, bit, i) => sum + bit * 2 ** i, 0)
