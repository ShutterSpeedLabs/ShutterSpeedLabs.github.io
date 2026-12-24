import { L } from './i18n'
import { QUIZ_LENGTH, type SimProgress } from './progress'
import { sims, type SimMeta } from './registry'

/**
 * Homework without a server. The teacher's choices and the student's result both travel inside a link,
 * after the "#", which browsers never send to the website.
 */
export type Task = 'guide' | 'practice' | 'challenge'
export const TASKS: Task[] = ['guide', 'practice', 'challenge']

export interface Homework {
  title: string
  sims: SimMeta[]
  tasks: Task[]
}

export interface Attempt {
  guide?: boolean
  challenge?: boolean
  tries?: number
  first?: number
  best?: number
}

export interface Result {
  title: string
  name: string
  /** YYYY-MM-DD */
  date: string
  tasks: Task[]
  work: { sim: SimMeta; attempt: Attempt }[]
}

export const MAX_TITLE = 80
export const MAX_NAME = 60

export const taskLabel = (task: Task) =>
  ({ guide: L('Guide', 'मार्गदर्शन'), practice: L('Practice', 'अभ्यास'), challenge: L('Challenge', 'चुनौती') })[task]

const findSims = (ids: string[]) =>
  [...new Set(ids)].map((id) => sims.find((sim) => sim.id === id)).filter((sim): sim is SimMeta => Boolean(sim))
const findTasks = (letters: string) => TASKS.filter((task) => letters.includes(task[0]))
const letters = (tasks: Task[]) => tasks.map((task) => task[0]).join('')
const clip = (text: unknown, max: number) => String(text ?? '').trim().slice(0, max)

/** The part of a homework link after the "#". */
export const homeworkHash = ({ title, sims: chosen, tasks }: Homework) =>
  new URLSearchParams({ s: chosen.map((sim) => sim.id).join('.'), do: letters(tasks), t: title }).toString()

export function readHomework(hash: string): Homework | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const chosen = findSims((params.get('s') ?? '').split('.'))
  const tasks = findTasks(params.get('do') ?? 'p')
  if (!chosen.length || !tasks.length) return null
  return { title: clip(params.get('t'), MAX_TITLE), sims: chosen, tasks }
}

/* What the student has done for a homework, kept in the student's browser. */

const KEY = 'k12.homework'
interface Saved {
  current: string
  records: Record<string, Record<string, Attempt>>
}

function load(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    if (saved && typeof saved.current === 'string' && saved.records) return saved
  } catch {
    // Damaged data counts as no homework.
  }
  return { current: '', records: {} }
}

function store(saved: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    // Private windows may refuse.
  }
}

export function openHomework(homework: Homework): Record<string, Attempt> {
  const saved = load()
  saved.current = homeworkHash(homework)
  store(saved)
  return saved.records[saved.current] ?? {}
}

/** The homework a simulation was opened for, if it was opened from one. */
export function currentHomework(simId: string): { homework: Homework; attempt: Attempt } | null {
  if (!new URLSearchParams(location.search).has('hw')) return null
  const { current, records } = load()
  const homework = readHomework(current)
  if (!homework?.sims.some((sim) => sim.id === simId)) return null
  return { homework, attempt: records[current]?.[simId] ?? {} }
}

export function recordHomework(simId: string, done: SimProgress): void {
  if (!currentHomework(simId)) return
  const saved = load()
  const record = (saved.records[saved.current] ??= {})
  const attempt = (record[simId] ??= {})
  if (done.guide) attempt.guide = true
  if (done.challenge) attempt.challenge = true
  if (done.quiz !== undefined) {
    attempt.tries = (attempt.tries ?? 0) + 1
    attempt.first ??= done.quiz
    attempt.best = Math.max(attempt.best ?? 0, done.quiz)
  }
  store(saved)
}

export const isDone = (attempt: Attempt, task: Task) =>
  task === 'practice' ? attempt.tries !== undefined && attempt.tries > 0 : attempt[task] === true

/* The result a student sends back. */

const toBase64 = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
const fromBase64 = (code: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0)))

export const encodeResult = ({ title, name, date, tasks, work }: Result) =>
  toBase64(
    JSON.stringify([
      1,
      title,
      name,
      date,
      letters(tasks),
      work.map(({ sim, attempt: a }) => [sim.id, a.guide ? 1 : 0, a.challenge ? 1 : 0, a.tries ?? 0, a.first ?? 0, a.best ?? 0]),
    ]),
  )

const whole = (value: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(value)) || 0))

/** Reads a result link. Anything unexpected gives null, because links can be cut short or edited. */
export function decodeResult(code: string): Result | null {
  try {
    const [version, title, name, date, tasks, rows] = JSON.parse(fromBase64(code)) as unknown[]
    if (version !== 1 || !Array.isArray(rows) || !/^\d{4}-\d\d-\d\d$/.test(String(date))) return null
    const work = (rows as unknown[][]).flatMap(([id, guide, challenge, tries, first, best]) => {
      const [sim] = findSims([String(id)])
      if (!sim) return []
      const attempt: Attempt = { guide: guide === 1, challenge: challenge === 1 }
      if (whole(tries, 999)) {
        Object.assign(attempt, { tries: whole(tries, 999), first: whole(first, QUIZ_LENGTH), best: whole(best, QUIZ_LENGTH) })
      }
      return [{ sim, attempt }]
    })
    if (!work.length) return null
    return { title: clip(title, MAX_TITLE), name: clip(name, MAX_NAME), date: String(date), tasks: findTasks(String(tasks)), work }
  } catch {
    return null
  }
}

/** Points for a result: practice answers, plus one for each guide and challenge asked for. */
export function points({ tasks, work }: Pick<Result, 'tasks' | 'work'>): { got: number; max: number } {
  const each = (tasks.includes('practice') ? QUIZ_LENGTH : 0) + tasks.filter((task) => task !== 'practice').length
  const got = work.reduce(
    (sum, { attempt }) =>
      sum +
      (tasks.includes('practice') ? (attempt.best ?? 0) : 0) +
      tasks.filter((task) => task !== 'practice' && isDone(attempt, task)).length,
    0,
  )
  return { got, max: each * work.length }
}
