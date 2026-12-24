import '../styles/global.css'
import '../styles/browse.css'
import { card, CLASSES, classLabel, searchText, simCount, simTitle, siteFooter, SUBJECTS, subjectLabel, suitsClass, thumbnail, TOPICS } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import { getLocale, L, t } from '../lib/i18n'
import { sims, type SimMeta } from '../lib/registry'

const FEATURED = ['wave-interference', 'solar-system', 'cell-explorer', 'unit-circle']

const app = document.querySelector<HTMLDivElement>('#app')!
const featured = FEATURED.map((id) => sims.find((sim) => sim.id === id)!)

app.innerHTML = `
  ${headerHtml('home')}
  <main class="home">
    <section class="hero home-hero">
      <div>
        <p class="eyebrow">${t('home.eyebrow')}</p>
        <h1>${t('home.title')}</h1>
        <p class="lede">${t('home.lede')}</p>
        <p class="hero-links">
          <a class="cta" href="/learn/">${L('Find my class', 'मेरी कक्षा खोजें')}</a>
          <a href="/teachers/">${L('Tools for teachers', 'शिक्षकों के लिए')}</a>
        </p>
        <ul class="facts">
          <li><strong>${sims.length}</strong> ${L('simulations', 'सिमुलेशन')}</li>
          <li><strong>${SUBJECTS.length}</strong> ${L('subjects', 'विषय')}</li>
          <li>${L('English and Hindi', 'अंग्रेज़ी और हिंदी')}</li>
          <li>${L('Free, no login', 'मुफ़्त, बिना लॉगिन')}</li>
        </ul>
      </div>
      <div class="showcase">
        ${featured
          .map((sim) => `<a href="${sim.href}" class="${sim.subject}">${thumbnail(sim, false)}<span>${simTitle(sim)}</span></a>`)
          .join('')}
      </div>
    </section>
    <section class="filters" aria-label="${L('Find a simulation', 'सिमुलेशन खोजें')}">
      <input class="search" id="sim-search" type="search" placeholder="${t('home.searchPlaceholder')}" aria-label="${t('home.searchPlaceholder')}" />
      <select id="class-filter" aria-label="${t('home.allClasses')}">
        <option value="">${t('home.allClasses')}</option>
        ${CLASSES.map((n) => `<option value="${n}">${classLabel(n)}</option>`).join('')}
      </select>
      <select id="topic-filter" aria-label="${t('home.allTopics')}">
        <option value="">${t('home.allTopics')}</option>
        ${TOPICS.map((topic) => `<option value="${topic}">${t(`topic.${topic}`)}</option>`).join('')}
      </select>
      <div class="subjects">
        ${['', ...SUBJECTS]
          .map((subject) => {
            const label = subject ? subjectLabel(subject as SimMeta['subject']) : t('home.allSubjects')
            return `<button type="button" class="filter-chip ${subject}" data-subject="${subject}">${label} <span></span></button>`
          })
          .join('')}
      </div>
    </section>
    <p class="results-count">
      <span id="results-count" role="status"></span>
      <button type="button" id="clear-filters">${L('Clear filters', 'फ़िल्टर हटाएँ')}</button>
    </p>
    <section class="cards" id="cards-grid" aria-label="${t('home.simulations')}"></section>
    <p class="empty-state" hidden>${t('home.noResults')}</p>
  </main>
  ${siteFooter()}
`
bindHeader()
if (getLocale() === 'hi') document.title = `Kautuhal · ${t('home.tagline')}`

const search = document.querySelector<HTMLInputElement>('#sim-search')!
const classFilter = document.querySelector<HTMLSelectElement>('#class-filter')!
const topicFilter = document.querySelector<HTMLSelectElement>('#topic-filter')!
const subjectChips = [...document.querySelectorAll<HTMLButtonElement>('.filter-chip')]
let subject = ''

// Filters live in the address, so a filtered list can be bookmarked or shared.
const params = new URLSearchParams(location.search)
search.value = params.get('q') ?? ''
classFilter.value = params.get('class') ?? ''
topicFilter.value = params.get('topic') ?? ''
if (subjectChips.some((chip) => chip.dataset.subject === params.get('subject'))) subject = params.get('subject')!
// An unknown value leaves a dropdown blank; show everything instead.
for (const filter of [classFilter, topicFilter]) if (filter.selectedIndex < 0) filter.value = ''

function render(): void {
  const words = search.value.trim().toLowerCase().split(/\s+/)
  // Everything except the subject, so each subject button can say how many it would show.
  const matching = sims.filter(
    (sim) =>
      (!topicFilter.value || sim.topic === topicFilter.value) &&
      (!classFilter.value || suitsClass(sim, Number(classFilter.value))) &&
      words.every((word) => searchText(sim).includes(word)),
  )
  const shown = matching.filter((sim) => !subject || sim.subject === subject)

  for (const chip of subjectChips) {
    const own = chip.dataset.subject!
    chip.setAttribute('aria-pressed', String(own === subject))
    chip.querySelector('span')!.textContent = String(own ? matching.filter((sim) => sim.subject === own).length : matching.length)
  }
  document.querySelector('#results-count')!.textContent = simCount(shown.length)
  document.querySelector('#cards-grid')!.innerHTML = shown.map(card).join('')
  document.querySelector<HTMLElement>('.empty-state')!.hidden = shown.length > 0

  const url = new URL(location.href)
  const filters = { q: search.value.trim(), subject, class: classFilter.value, topic: topicFilter.value }
  for (const [key, value] of Object.entries(filters)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  document.querySelector<HTMLElement>('#clear-filters')!.hidden = !Object.values(filters).some(Boolean)
  history.replaceState(null, '', url)
}

search.addEventListener('input', render)
classFilter.addEventListener('change', render)
topicFilter.addEventListener('change', render)
for (const chip of subjectChips) {
  chip.addEventListener('click', () => {
    subject = chip.dataset.subject!
    render()
  })
}
document.querySelector('#clear-filters')!.addEventListener('click', () => {
  search.value = classFilter.value = topicFilter.value = subject = ''
  render()
  search.focus()
})

render()
