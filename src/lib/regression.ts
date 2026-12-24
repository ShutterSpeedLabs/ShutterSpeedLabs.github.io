export type Pair = [x: number, y: number]
export interface Fit {
  slope: number
  start: number
  /** Correlation from −1 to 1. */
  r: number
}

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

/** The straight line with the smallest sum of squared vertical distances. */
export function fit(points: Pair[]): Fit {
  const [mx, my] = [mean(points.map(([x]) => x)), mean(points.map(([, y]) => y))]
  const sum = (f: (dx: number, dy: number) => number) => points.reduce((total, [x, y]) => total + f(x - mx, y - my), 0)
  const [xx, xy, yy] = [sum((dx) => dx * dx), sum((dx, dy) => dx * dy), sum((_, dy) => dy * dy)]
  const slope = xy / xx
  return { slope, start: my - slope * mx, r: yy ? xy / Math.sqrt(xx * yy) : 0 }
}

/** Sum of the squared vertical distances to a line. */
export const squares = (points: Pair[], slope: number, start: number): number => points.reduce((sum, [x, y]) => sum + (y - slope * x - start) ** 2, 0)
