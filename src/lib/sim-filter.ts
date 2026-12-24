import { CLASSES, classLabel, searchText, SUBJECTS, subjectLabel, suitsClass } from './cards'
import { t } from './i18n'
import { sims } from './registry'

/** A search box with class and subject menus. Call bindSimFilter() once it is in the document. */
export const simFilterHtml = () => `
  <div class="ws-filters">
    <input id="ws-search" type="search" placeholder="${t('home.searchPlaceholder')}" aria-label="${t('home.searchPlaceholder')}" />
    <select id="ws-class" aria-label="${t('home.allClasses')}">
      <option value="">${t('home.allClasses')}</option>
      ${CLASSES.map((n) => `<option value="${n}">${classLabel(n)}</option>`).join('')}
    </select>
    <select id="ws-subject" aria-label="${t('home.allSubjects')}">
      <option value="">${t('home.allSubjects')}</option>
      ${SUBJECTS.map((subject) => `<option value="${subject}">${subjectLabel(subject)}</option>`).join('')}
    </select>
  </div>`

/** Hides the rows that do not match. `rows` holds one element per simulation, in the order of `sims`. */
export function bindSimFilter(rows: HTMLElement[], onChange: (shown: number) => void): void {
  const search = document.querySelector<HTMLInputElement>('#ws-search')!
  const classMenu = document.querySelector<HTMLSelectElement>('#ws-class')!
  const subjectMenu = document.querySelector<HTMLSelectElement>('#ws-subject')!
  const filter = () => {
    const words = search.value.trim().toLowerCase().split(/\s+/)
    let shown = 0
    sims.forEach((sim, i) => {
      const match =
        words.every((word) => searchText(sim).includes(word)) &&
        (!classMenu.value || suitsClass(sim, Number(classMenu.value))) &&
        (!subjectMenu.value || sim.subject === subjectMenu.value)
      rows[i].hidden = !match
      if (match) shown++
    })
    onChange(shown)
  }
  search.addEventListener('input', filter)
  classMenu.addEventListener('change', filter)
  subjectMenu.addEventListener('change', filter)
  filter()
}
