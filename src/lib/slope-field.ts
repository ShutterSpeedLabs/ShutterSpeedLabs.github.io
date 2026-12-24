export const LAWS = {
  growth: { tex: "y' = 0.4\\,y", en: 'Growth: the more, the faster', hi: 'वृद्धि: जितना अधिक, उतना तेज़', at: (_: number, y: number) => 0.4 * y },
  cooling: { tex: "y' = -0.6\\,(y - 2)", en: 'Cooling down to 2', hi: '2 तक ठंडा होना', at: (_: number, y: number) => -0.6 * (y - 2) },
  limited: { tex: "y' = 0.9\\,y\\left(1 - \\tfrac{y}{6}\\right)", en: 'Growth with a limit at 6', hi: '6 की सीमा वाली वृद्धि', at: (_: number, y: number) => 0.9 * y * (1 - y / 6) },
  wave: { tex: "y' = \\cos x", en: 'Slope that swings', hi: 'झूलती ढाल', at: (x: number) => Math.cos(x) },
} as const
export type Law = keyof typeof LAWS

/** The curve that follows the slopes from (0, start), with small Runge–Kutta steps. It ends early if it runs away. */
export function solve(law: Law, start: number, until: number, steps = 400): [number, number][] {
  const f = LAWS[law].at
  const d = until / steps
  const out: [number, number][] = [[0, start]]
  for (let i = 0; i < steps; i++) {
    const [x, y] = out[i]
    if (Math.abs(y) > 1e4) break
    const k1 = f(x, y)
    const k2 = f(x + d / 2, y + (k1 * d) / 2)
    const k3 = f(x + d / 2, y + (k2 * d) / 2)
    const k4 = f(x + d, y + k3 * d)
    out.push([x + d, y + ((k1 + 2 * k2 + 2 * k3 + k4) * d) / 6])
  }
  return out
}
