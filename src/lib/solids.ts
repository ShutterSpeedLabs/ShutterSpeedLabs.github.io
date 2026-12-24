export type Solid = 'cuboid' | 'cylinder' | 'cone' | 'pyramid' | 'sphere'
export interface Size {
  /** Length, radius or side of the base; width (cuboid only); height. In cm. */
  a: number
  b: number
  h: number
}
export type Vec = [x: number, y: number, z: number]
export interface Face {
  points: Vec[]
  /** Which part of the solid: 0 base, 1 sides, 2 top. */
  part: 0 | 1 | 2
  /** Faces of a curved surface have no edges of their own. */
  smooth?: boolean
}

export function measure(solid: Solid, { a, b, h }: Size): { volume: number; surface: number; slant: number } {
  const { PI } = Math
  switch (solid) {
    case 'cuboid':
      return { volume: a * b * h, surface: 2 * (a * b + b * h + a * h), slant: 0 }
    case 'cylinder':
      return { volume: PI * a * a * h, surface: 2 * PI * a * (a + h), slant: 0 }
    case 'cone': {
      const slant = Math.hypot(a, h)
      return { volume: (PI * a * a * h) / 3, surface: PI * a * (a + slant), slant }
    }
    case 'pyramid': {
      const slant = Math.hypot(a / 2, h)
      return { volume: (a * a * h) / 3, surface: a * a + 2 * a * slant, slant }
    }
    case 'sphere':
      return { volume: (4 / 3) * PI * a ** 3, surface: 4 * PI * a * a, slant: 0 }
  }
}

const TAU = Math.PI * 2
const STRIPS = 48

/** The faces of a solid, opened by a part from 0 (closed) to 1 (flat net). Lengths never change on the way. */
export function faces(solid: Solid, { a, b, h }: Size, open: number): Face[] {
  const closed = 1 - open
  if (solid === 'cuboid' || solid === 'pyramid') {
    const wide = solid === 'cuboid' ? b : a
    const slant = Math.hypot(a / 2, h)
    const base: Vec[] = [[-a / 2, -wide / 2, 0], [a / 2, -wide / 2, 0], [a / 2, wide / 2, 0], [-a / 2, wide / 2, 0]]
    const out: Face[] = [{ points: base, part: 0 }]
    // Every side turns about its edge of the base; the angle is measured from "flat, outwards".
    const outwards: Vec[] = [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]]
    const stand = solid === 'cuboid' ? Math.PI / 2 : Math.atan2(h, -a / 2)
    const turn = stand * closed
    outwards.forEach((way, i) => {
      const [p, q] = [base[i], base[(i + 1) % 4]]
      const move = ([x, y, z]: Vec, far: number, angle: number): Vec => [x + way[0] * far * Math.cos(angle), y + way[1] * far * Math.cos(angle), z + far * Math.sin(angle)]
      if (solid === 'pyramid') {
        const middle: Vec = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0]
        out.push({ points: [p, q, move(middle, slant, turn)], part: 1 })
        return
      }
      const [r, s] = [move(q, h, turn), move(p, h, turn)]
      out.push({ points: [p, q, r, s], part: 1 })
      // The lid hangs on the side at the right.
      if (i === 1) out.push({ points: [s, r, move(r, a, Math.PI * closed), move(s, a, Math.PI * closed)], part: 2 })
    })
    return out
  }

  const disc = (centre: (across: number, away: number) => Vec, part: 0 | 2): Face => ({
    points: Array.from({ length: STRIPS }, (_, i) => centre(a * Math.sin((i / STRIPS) * TAU), a - a * Math.cos((i / STRIPS) * TAU))),
    part,
  })
  const out: Face[] = []
  if (solid === 'cylinder') {
    // The wall touches the front line x = y = 0 and unrolls from there.
    const wall = (along: number, z: number): Vec => {
      if (closed < 1e-3) return [along, 0, z]
      const r = a / closed
      return [r * Math.sin(along / r), r - r * Math.cos(along / r), z]
    }
    for (let i = 0; i < STRIPS; i++) {
      const [s, e] = [(i / STRIPS - 0.5) * TAU * a, ((i + 1) / STRIPS - 0.5) * TAU * a]
      out.push({ points: [wall(s, 0), wall(e, 0), wall(e, h), wall(s, h)], part: 1, smooth: true })
    }
    const angle = (open * Math.PI) / 2
    out.push(disc((x, away) => [x, away * Math.cos(angle), -away * Math.sin(angle)], 0))
    out.push(disc((x, away) => [x, away * Math.cos(angle), h + away * Math.sin(angle)], 2))
    return out
  }
  if (solid === 'cone') {
    const slant = Math.hypot(a, h)
    // The cone gets wider and wider until it is flat; the line from the tip to the front stays where it is.
    const wide = a + (slant - a) * open
    const [sin, cos] = [wide / slant, Math.sqrt(Math.max(0, 1 - (wide / slant) ** 2))]
    const [down, inside]: Vec[] = [[0, -a / slant, -h / slant], [0, h / slant, -a / slant]]
    const at = (far: number, along: number): Vec => {
      const turn = along / wide
      const [c, s] = [sin * Math.cos(turn), sin * Math.sin(turn)]
      return [far * s, a + far * (c * (sin * down[1] - cos * inside[1]) + cos * (cos * down[1] + sin * inside[1])), h + far * (c * (sin * down[2] - cos * inside[2]) + cos * (cos * down[2] + sin * inside[2]))]
    }
    for (let i = 0; i < STRIPS; i++) {
      const [s, e] = [(i / STRIPS - 0.5) * TAU * a, ((i + 1) / STRIPS - 0.5) * TAU * a]
      out.push({ points: [at(0, 0), at(slant, s), at(slant, e)], part: 1, smooth: true })
    }
    const angle = -open * (Math.PI - Math.atan2(h, a))
    out.push(disc((x, away) => [x, away * Math.cos(angle), away * Math.sin(angle)], 0))
    return out
  }
  // A sphere: rings of small faces. It has no flat net.
  const rings = 20
  const at = (i: number, j: number): Vec => {
    const [up, round] = [(i / rings) * Math.PI, (j / STRIPS) * TAU]
    return [a * Math.sin(up) * Math.cos(round), a * Math.sin(up) * Math.sin(round), a * Math.cos(up)]
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < STRIPS; j++) out.push({ points: [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], part: 1, smooth: true })
  return out
}

/** Area of a flat face. */
export function area({ points }: Face): number {
  let [x, y, z] = [0, 0, 0]
  const [o] = points
  for (let i = 1; i < points.length - 1; i++) {
    const [u, v] = [points[i], points[i + 1]].map((p) => [p[0] - o[0], p[1] - o[1], p[2] - o[2]])
    x += u[1] * v[2] - u[2] * v[1]
    y += u[2] * v[0] - u[0] * v[2]
    z += u[0] * v[1] - u[1] * v[0]
  }
  return Math.hypot(x, y, z) / 2
}
