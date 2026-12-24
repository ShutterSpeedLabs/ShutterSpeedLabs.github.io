import { decodeResult, points, type Result } from './homework'

/** Results a teacher has saved from links. They stay in the teacher's browser. */
const KEY = 'k12.results'

function codes(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.map(String) : []
  } catch {
    return []
  }
}

const same = (a: Result, b: Result) =>
  a.name.toLowerCase() === b.name.toLowerCase() &&
  a.title === b.title &&
  a.work.map((w) => w.sim.id).join() === b.work.map((w) => w.sim.id).join()

export const savedResults = (): { code: string; result: Result }[] =>
  codes().flatMap((code) => {
    const result = decodeResult(code)
    return result ? [{ code, result }] : []
  })

/** Saves a result. A newer one from the same student for the same homework replaces the old one. */
export function saveResult(code: string): boolean {
  const result = decodeResult(code)
  if (!result) return false
  const others = savedResults().filter((saved) => !same(saved.result, result))
  return write([...others.map((saved) => saved.code), code])
}

export const isSaved = (code: string) => codes().includes(code)
export const removeResult = (code: string) => write(codes().filter((saved) => saved !== code))

function write(list: string[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

/** One line per student and simulation, for a spreadsheet. */
export function resultsCsv(titleOf: (id: string) => string): string {
  // A name such as "=1+1" must arrive as text, not run as a formula.
  const cell = (value: string | number) => {
    const text = String(value)
    return `"${(typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
  }
  const rows: (string | number)[][] = [
    ['Homework', 'Student', 'Date', 'Simulation', 'Guide', 'Practice: best of 5', 'Practice: first try', 'Tries', 'Challenge', 'Total points', 'Out of'],
  ]
  for (const { result } of savedResults()) {
    const { got, max } = points(result)
    for (const { sim, attempt } of result.work) {
      rows.push([
        result.title, result.name, result.date, titleOf(sim.id), attempt.guide ? 'yes' : '',
        attempt.best ?? '', attempt.first ?? '', attempt.tries ?? 0, attempt.challenge ? 'yes' : '', got, max,
      ])
    }
  }
  return rows.map((row) => row.map(cell).join(',')).join('\r\n')
}
