export interface Charge {
  /** Microcoulombs, and metres. */
  q: number
  x: number
  y: number
}

/** Coulomb's constant for microcoulombs and metres: gives mN, kN/C and kV. */
export const K = 8.99
const CLOSEST = 0.06

export function field(charges: Charge[], x: number, y: number): { x: number; y: number; size: number; potential: number } {
  let [ex, ey, potential] = [0, 0, 0]
  for (const { q, x: cx, y: cy } of charges) {
    const r = Math.max(CLOSEST, Math.hypot(x - cx, y - cy))
    ex += (K * q * (x - cx)) / r ** 3
    ey += (K * q * (y - cy)) / r ** 3
    potential += (K * q) / r
  }
  return { x: ex, y: ey, size: Math.hypot(ex, ey), potential }
}

/** Field lines as lists of points. The stronger charge sends out most of them; `forward` tells which way the arrow goes. */
export function fieldLines(charges: Charge[], reach: number): { points: [number, number][]; forward: boolean }[] {
  const strongest = Math.max(...charges.map(({ q }) => Math.abs(q)))
  const leader = charges.find(({ q }) => Math.abs(q) === strongest)!
  const lines: { points: [number, number][]; forward: boolean }[] = []
  for (const charge of charges) {
    // Lines of the weaker, opposite charge are already drawn: they all come from the stronger one.
    if (!charge.q || (charge !== leader && charge.q * leader.q < 0)) continue
    const count = Math.abs(charge.q) * 4
    const forward = charge.q > 0
    for (let i = 0; i < count; i++) {
      const angle = ((i + 0.5) / count) * Math.PI * 2
      let [x, y] = [charge.x + Math.cos(angle) * 0.08, charge.y + Math.sin(angle) * 0.08]
      const points: [number, number][] = [[x, y]]
      for (let step = 0; step < 900; step++) {
        const way = forward ? 0.015 : -0.015
        const a = field(charges, x, y)
        if (a.size < 1e-6) break
        const b = field(charges, x + (a.x / a.size) * (way / 2), y + (a.y / a.size) * (way / 2))
        if (b.size < 1e-6) break
        x += (b.x / b.size) * way
        y += (b.y / b.size) * way
        points.push([x, y])
        if (Math.hypot(x, y) > reach || charges.some((other) => other !== charge && other.q * charge.q < 0 && Math.hypot(x - other.x, y - other.y) < 0.07)) break
      }
      lines.push({ points, forward })
    }
  }
  return lines
}
