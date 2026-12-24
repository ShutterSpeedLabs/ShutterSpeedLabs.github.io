export type Point = [x: number, y: number]

const regular = (sides: number, turn = -90): Point[] =>
  Array.from({ length: sides }, (_, i) => {
    const a = ((turn + (i * 360) / sides) * Math.PI) / 180
    return [Math.cos(a), Math.sin(a)]
  })

/** Shapes about 2 wide, with their middle at 0, 0. The y axis points down, as on the screen. */
export const SHAPES = {
  triangle: { en: 'Triangle with equal sides', hi: 'समबाहु त्रिभुज', points: regular(3) },
  isosceles: { en: 'Triangle with two equal sides', hi: 'समद्विबाहु त्रिभुज', points: [[0, -1], [0.62, 0.7], [-0.62, 0.7]] as Point[] },
  square: { en: 'Square', hi: 'वर्ग', points: [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]] as Point[] },
  rectangle: { en: 'Rectangle', hi: 'आयत', points: [[-1, -0.55], [1, -0.55], [1, 0.55], [-1, 0.55]] as Point[] },
  parallelogram: { en: 'Parallelogram', hi: 'समांतर चतुर्भुज', points: [[-0.6, -0.55], [1.1, -0.55], [0.6, 0.55], [-1.1, 0.55]] as Point[] },
  pentagon: { en: 'Regular pentagon', hi: 'सम पंचभुज', points: regular(5) },
  hexagon: { en: 'Regular hexagon', hi: 'सम षट्भुज', points: regular(6) },
  star: { en: 'Star', hi: 'तारा', points: regular(5).flatMap((p, i): Point[] => [p, [regular(5, -54)[i][0] * 0.42, regular(5, -54)[i][1] * 0.42]]) },
}
export type ShapeId = keyof typeof SHAPES

/** Mirror image in a line through the middle. The angle is measured from the horizontal, anticlockwise, in degrees. */
export function mirror([x, y]: Point, angle: number): Point {
  const a = (-2 * angle * Math.PI) / 180
  return [x * Math.cos(a) + y * Math.sin(a), x * Math.sin(a) - y * Math.cos(a)]
}

/** A shape is symmetrical if every corner lands on a corner again. */
export const fits = (points: Point[], angle: number): boolean =>
  points.every((p) => {
    const [x, y] = mirror(p, angle)
    return points.some((q) => Math.hypot(q[0] - x, q[1] - y) < 0.02)
  })

/** Angles of all mirror lines, in whole degrees from 0 to 179. */
export const mirrorLines = (points: Point[]): number[] => Array.from({ length: 180 }, (_, i) => i).filter((angle) => fits(points, angle))
