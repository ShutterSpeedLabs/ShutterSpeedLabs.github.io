export type Method = 'breadth' | 'dijkstra' | 'astar'
export interface Road {
  from: number
  to: number
  km: number
}
export interface Step {
  /** The town visited in this step. */
  at: number
  /** Towns visited so far, in order. */
  visited: number[]
  /** Best distance known so far: kilometres, or number of roads for breadth-first. */
  known: (number | null)[]
  parent: (number | null)[]
}

/** Places on a map 100 wide and 60 high. */
export const TOWNS: [x: number, y: number][] = [[4, 30], [24, 8], [24, 52], [38, 30], [50, 6], [52, 54], [66, 30], [78, 9], [80, 52], [96, 30]]
const LINKS = ['AB', 'AC', 'AD', 'BD', 'BE', 'CD', 'CF', 'DE', 'DF', 'DG', 'EG', 'EH', 'FG', 'FI', 'GH', 'GI', 'GJ', 'HJ', 'IJ']
/** Map units in one kilometre of straight line. */
const PER_KM = 8

export const name = (town: number): string => String.fromCharCode(65 + town)
/** Straight-line distance in km. No road is shorter than this, which is what A* needs. */
export const straight = (a: number, b: number): number => Math.hypot(TOWNS[a][0] - TOWNS[b][0], TOWNS[a][1] - TOWNS[b][1]) / PER_KM

/** The same number always gives the same map. */
export function makeRoads(map: number): Road[] {
  let seed = map * 7919
  const random = () => {
    seed = (seed * 16807 + 11) % 2147483647
    return seed / 2147483647
  }
  random()
  return LINKS.map((pair) => {
    const [from, to] = [pair.charCodeAt(0) - 65, pair.charCodeAt(1) - 65]
    // Some roads wind a lot.
    return { from, to, km: Math.ceil(straight(from, to)) + Math.floor(random() ** 1.5 * 7) }
  })
}

export function neighbours(roads: Road[], town: number): { town: number; km: number }[] {
  return roads.filter(({ from, to }) => from === town || to === town).map(({ from, to, km }) => ({ town: from === town ? to : from, km }))
}

/** Every town the method visits, until it reaches the goal. */
export function search(roads: Road[], method: Method, start: number, goal: number): Step[] {
  const known: (number | null)[] = TOWNS.map(() => null)
  const parent: (number | null)[] = TOWNS.map(() => null)
  const waiting = [start]
  const visited: number[] = []
  const steps: Step[] = []
  known[start] = 0
  while (waiting.length) {
    // Breadth-first takes the town that has waited longest; the others take the most promising one.
    const rank = (town: number) => (method === 'breadth' ? 0 : known[town]! + (method === 'astar' ? straight(town, goal) : 0))
    const best = waiting.reduce((a, b) => (rank(b) < rank(a) - 1e-9 ? b : a))
    waiting.splice(waiting.indexOf(best), 1)
    visited.push(best)
    if (best !== goal) {
      for (const { town, km } of neighbours(roads, best)) {
        const through = known[best]! + (method === 'breadth' ? 1 : km)
        if (visited.includes(town) || (known[town] !== null && known[town] <= through)) continue
        if (known[town] === null) waiting.push(town)
        known[town] = through
        parent[town] = best
      }
    }
    steps.push({ at: best, visited: [...visited], known: [...known], parent: [...parent] })
    if (best === goal) break
  }
  return steps
}

export function route(parent: (number | null)[], goal: number): number[] {
  const path = [goal]
  for (let town = parent[goal]; town !== null; town = parent[town]) path.unshift(town)
  return path
}

/** Length in km, or null if two towns in a row have no road between them. */
export function length(roads: Road[], path: number[]): number | null {
  let sum = 0
  for (let i = 1; i < path.length; i++) {
    const road = neighbours(roads, path[i - 1]).find(({ town }) => town === path[i])
    if (!road) return null
    sum += road.km
  }
  return sum
}
