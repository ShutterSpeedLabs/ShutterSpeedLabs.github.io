import { L } from './i18n'

/** What a student has done in one simulation. It stays in this browser; nothing is sent anywhere. */
export interface SimProgress {
  guide?: boolean
  /** Best practice score. */
  quiz?: number
  challenge?: boolean
}

export const QUIZ_LENGTH = 5
export const QUIZ_PASS = 4
export const CHALLENGE_PASS = 90
export const MAX_STARS = 3

const KEY = 'k12.progress'

export function allProgress(): Record<string, SimProgress> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return saved && typeof saved === 'object' ? (saved as Record<string, SimProgress>) : {}
  } catch {
    return {}
  }
}

const starsOf = (p: SimProgress = {}) => Number(!!p.guide) + Number((p.quiz ?? 0) >= QUIZ_PASS) + Number(!!p.challenge)

export const starCount = (id: string) => starsOf(allProgress()[id])

/** Saves something done and says whether it earned a new star. */
export function record(id: string, done: SimProgress): boolean {
  const all = allProgress()
  const before = starsOf(all[id])
  const merged = { ...all[id], ...done }
  if (done.quiz !== undefined) merged.quiz = Math.max(done.quiz, all[id]?.quiz ?? 0)
  all[id] = merged
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Private windows may refuse; the page still works, it just forgets.
  }
  return starsOf(merged) > before
}

export function clearProgress(): void {
  localStorage.removeItem(KEY)
}

export const starsHtml = (count: number) =>
  `<span class="stars" role="img" aria-label="${L(`${count} of ${MAX_STARS} stars`, `${MAX_STARS} में से ${count} तारे`)}">${'★'.repeat(count)}<i>${'★'.repeat(MAX_STARS - count)}</i></span>`
