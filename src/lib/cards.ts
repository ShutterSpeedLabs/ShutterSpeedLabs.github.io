import { getLocale, L, t } from './i18n'
import { starCount, starsHtml } from './progress'
import { descriptionsHi, sims, type SimMeta } from './registry'
import { getTheme, onThemeChange } from './theme'

export type Subject = SimMeta['subject']

export const SUBJECTS: Subject[] = ['math', 'physics', 'chemistry', 'biology', 'computer-science', 'engineering']
export const TOPICS = [...new Set(sims.map((sim) => sim.topic))]
export const CLASSES = Array.from({ length: 12 }, (_, i) => i + 1)

const SUBJECT_KEYS: Record<Subject, string> = {
  math: 'home.math',
  physics: 'home.physics',
  chemistry: 'home.chemistry',
  biology: 'home.biology',
  'computer-science': 'home.computerScience',
  engineering: 'home.engineering',
}

export const subjectLabel = (subject: Subject) => t(SUBJECT_KEYS[subject])
export const classLabel = (n: number) => L(`Class ${n}`, `कक्षा ${n}`)
export const gradeLabel = (sim: SimMeta) =>
  sim.subject === 'engineering' ? L('Class 12 and college', 'कक्षा 12 और कॉलेज') : `${t('home.grades')} ${sim.grades}`
export const simTitle = (sim: SimMeta) => t(`title.${sim.id}`)
export const simDescription = (sim: SimMeta) =>
  getLocale() === 'hi' ? (descriptionsHi[sim.id] ?? sim.description) : sim.description
export const simCount = (n: number) => `${n} ${n === 1 ? L('simulation', 'सिमुलेशन') : L('simulations', 'सिमुलेशन')}`

/** Everything the search boxes look through, in lower case; English titles are found in Hindi mode too. */
export const searchText = (sim: SimMeta) =>
  [sim.title, simTitle(sim), sim.description, simDescription(sim), subjectLabel(sim.subject), t(`topic.${sim.topic}`)]
    .join(' ')
    .toLowerCase()

/** Grades are written "K–2" or "8–11"; kindergarten counts as 0. */
export function suitsClass(sim: SimMeta, n: number): boolean {
  const [from, to] = sim.grades.split('–').map((grade) => (grade.trim() === 'K' ? 0 : Number(grade)))
  return n >= from && n <= (to ?? from)
}

const thumbUrl = (id: string) => `/thumbs/${getTheme()}/${id}.webp`

export const thumbnail = (sim: SimMeta, lazy = true) =>
  `<img data-thumb="${sim.id}" src="${thumbUrl(sim.id)}" alt="" width="480" height="300" decoding="async"${lazy ? ' loading="lazy"' : ''} />`

onThemeChange(() => {
  for (const img of document.querySelectorAll<HTMLImageElement>('img[data-thumb]')) img.src = thumbUrl(img.dataset.thumb!)
})

export const card = (sim: SimMeta) => `
  <a class="card ${sim.subject}" href="${sim.href}">
    ${starCount(sim.id) ? starsHtml(starCount(sim.id)) : ''}
    <div class="card-thumb">${thumbnail(sim)}</div>
    <div class="card-body">
      <div class="chips">
        <span class="chip">${subjectLabel(sim.subject)}</span>
        <span class="chip ghost">${gradeLabel(sim)}</span>
        <span class="chip ghost">${t(`topic.${sim.topic}`)}</span>
      </div>
      <h2>${simTitle(sim)}</h2>
      <p>${simDescription(sim)}</p>
    </div>
  </a>`

export const siteFooter = () =>
  `<footer class="site-footer">${t('home.tagline')} · ${t('home.footer')} · <a href="/teachers/">${t('home.teacherMaterials')}</a><br /><span class="offline-state" role="status"></span></footer>`
