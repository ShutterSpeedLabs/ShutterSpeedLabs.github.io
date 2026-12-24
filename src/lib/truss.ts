export interface Joint {
  x: number
  y: number
}
export interface Member {
  from: number
  to: number
  kind: 'bottom' | 'top' | 'diagonal'
  /** kN: above zero is tension (pulled), below zero is compression (pushed). */
  force: number
}
export interface Truss {
  joints: Joint[]
  members: Member[]
  left: number
  right: number
}

export const PANELS = 4

/** A Warren bridge truss: joints 0–4 along the road, 5–8 along the top. Solved joint by joint as one set of equations. */
export function solveTruss({ panel, height, load, at }: { panel: number; height: number; load: number; at: number }): Truss {
  const joints: Joint[] = [
    ...Array.from({ length: PANELS + 1 }, (_, i) => ({ x: i * panel, y: 0 })),
    ...Array.from({ length: PANELS }, (_, i) => ({ x: (i + 0.5) * panel, y: height })),
  ]
  const top = PANELS + 1
  const members: Member[] = []
  for (let i = 0; i < PANELS; i++) {
    members.push({ from: i, to: i + 1, kind: 'bottom', force: 0 })
    members.push({ from: i, to: top + i, kind: 'diagonal', force: 0 }, { from: top + i, to: i + 1, kind: 'diagonal', force: 0 })
    if (i < PANELS - 1) members.push({ from: top + i, to: top + i + 1, kind: 'top', force: 0 })
  }

  // Unknowns: every member force, then the sideways and upward support at joint 0 and the upward support at the far end.
  const size = joints.length * 2
  const rows = Array.from({ length: size }, () => new Array<number>(size + 1).fill(0))
  members.forEach(({ from, to }, m) => {
    const [a, b] = [joints[from], joints[to]]
    const length = Math.hypot(b.x - a.x, b.y - a.y)
    const [ux, uy] = [(b.x - a.x) / length, (b.y - a.y) / length]
    rows[from * 2][m] += ux
    rows[from * 2 + 1][m] += uy
    rows[to * 2][m] -= ux
    rows[to * 2 + 1][m] -= uy
  })
  rows[0][members.length] = 1
  rows[1][members.length + 1] = 1
  rows[PANELS * 2 + 1][members.length + 2] = 1
  rows[at * 2 + 1][size] = load

  // Gauss elimination with row swaps.
  for (let col = 0; col < size; col++) {
    let best = col
    for (let row = col + 1; row < size; row++) if (Math.abs(rows[row][col]) > Math.abs(rows[best][col])) best = row
    ;[rows[col], rows[best]] = [rows[best], rows[col]]
    for (let row = 0; row < size; row++) {
      if (row === col || rows[row][col] === 0) continue
      const factor = rows[row][col] / rows[col][col]
      for (let k = col; k <= size; k++) rows[row][k] -= factor * rows[col][k]
    }
  }
  const solution = rows.map((row, i) => row[size] / row[i])
  members.forEach((member, m) => {
    // Rounding leaves tiny values in members that carry nothing.
    member.force = Math.abs(solution[m]) < 1e-9 ? 0 : solution[m]
  })
  return { joints, members, left: solution[members.length + 1], right: solution[members.length + 2] }
}
