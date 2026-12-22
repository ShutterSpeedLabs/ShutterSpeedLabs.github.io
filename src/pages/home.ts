import '../styles/global.css'
import '../styles/browse.css'
import { descriptionsHi, sims, type SimMeta } from '../lib/registry'
import { getLocale, L, t } from '../lib/i18n'

const app = document.querySelector<HTMLDivElement>('#app')!

type SubjectFilter = SimMeta['subject'] | 'all'

const state = { query: '', subject: 'all' as SubjectFilter, cls: 0, topic: 'all' }

const classRange = (sim: SimMeta): [number, number] => {
  const parse = (v: string) => (v.trim() === 'K' ? 0 : Number(v))
  const [a, b] = sim.grades.split('–').map(parse)
  return [a, b ?? a]
}

const subjectLabel = (subject: SimMeta['subject']) =>
  subject === 'math'
    ? t('home.math')
    : subject === 'physics'
      ? t('home.physics')
      : subject === 'chemistry'
        ? t('home.chemistry')
        : subject === 'biology'
          ? t('home.biology')
          : t('home.computerScience')

const thumbSymbol = (subject: SimMeta['subject']) =>
  subject === 'math' ? '∫' : subject === 'physics' ? '⚛' : subject === 'chemistry' ? 'pH' : subject === 'biology' ? '🧬' : '{}'

const topics = [...new Set(sims.map((s) => s.topic))]

function matches(sim: SimMeta): boolean {
  if (state.subject !== 'all' && sim.subject !== state.subject) return false
  if (state.topic !== 'all' && sim.topic !== state.topic) return false
  if (state.cls) {
    const [a, b] = classRange(sim)
    if (state.cls < a || state.cls > b) return false
  }
  if (state.query) {
    const haystack = [
      sim.title,
      t(`title.${sim.id}`),
      sim.description,
      descriptionsHi[sim.id] ?? '',
      subjectLabel(sim.subject),
      t(`topic.${sim.topic}`),
      sim.grades,
    ]
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(state.query)) return false
  }
  return true
}

function card(sim: SimMeta): string {
  const description = getLocale() === 'hi' ? (descriptionsHi[sim.id] ?? sim.description) : sim.description
  return `
    <a class="card" href="${sim.href}">
      <div class="card-thumb ${sim.subject}" aria-hidden="true">${thumbSymbol(sim.subject)}</div>
      <div class="card-body">
        <div class="chips">
          <span class="chip">${subjectLabel(sim.subject)}</span>
          <span class="chip ghost">${t('home.grades')} ${sim.grades}</span>
          <span class="chip ghost">${t(`topic.${sim.topic}`)}</span>
        </div>
        <h2>${t(`title.${sim.id}`)}</h2>
        <p>${description}</p>
      </div>
    </a>`
}

app.innerHTML = `
  <header class="site-header">
    <a class="brand" href="/">
      <img class="brand-owl" src="/owl.svg" alt="" width="30" height="30" />
      <span>Kautuhal</span>
    </a>
    <nav class="top-nav" aria-label="Browse">
      <a href="/browse/">${t('browse.title')}</a>
      <a href="/teachers/">${t('home.teacherMaterials')}</a>
    </nav>
  </header>
  <main class="home">
    <section class="hero">
      <p class="eyebrow">${t('home.eyebrow')}</p>
      <h1>${t('home.title')}</h1>
      <p class="tagline">${t('home.tagline')}</p>
      <p class="lede">${t('home.lede')}</p>
    </section>
    <div class="filters">
      <input class="search" id="sim-search" type="search" placeholder="${t('home.searchPlaceholder')}" aria-label="${t('home.searchPlaceholder')}" />
      <button type="button" class="filter-chip active" data-subject="all">${t('home.allSubjects')}</button>
      <button type="button" class="filter-chip" data-subject="math">${t('home.math')}</button>
      <button type="button" class="filter-chip" data-subject="physics">${t('home.physics')}</button>
      <button type="button" class="filter-chip" data-subject="chemistry">${t('home.chemistry')}</button>
      <button type="button" class="filter-chip" data-subject="biology">${t('home.biology')}</button>
      <button type="button" class="filter-chip" data-subject="computer-science">${t('home.computerScience')}</button>
      <select id="class-filter" aria-label="${t('home.allClasses')}">
        <option value="0">${t('home.allClasses')}</option>
        ${Array.from({ length: 12 }, (_, i) => {
          const n = i + 1
          return `<option value="${n}">${L(`Class ${n}`, `कक्षा ${n}`)}</option>`
        }).join('')}
      </select>
      <select id="topic-filter" aria-label="${t('home.allTopics')}">
        <option value="all">${t('home.allTopics')}</option>
        ${topics.map((topic) => `<option value="${topic}">${t(`topic.${topic}`)}</option>`).join('')}
      </select>
    </div>
    <p class="results-count" id="results-count"></p>
    <section class="cards" id="cards-grid" aria-label="${t('home.simulations')}"></section>
  </main>
  <footer class="site-footer">${t('home.tagline')} · ${t('home.footer')} · <a href="/teachers/">${t('home.teacherMaterials')}</a></footer>
`

const grid = document.querySelector<HTMLElement>('#cards-grid')!
const countEl = document.querySelector<HTMLElement>('#results-count')!

function render(): void {
  document.querySelector('.empty-state')?.remove()
  const filtered = sims.filter(matches)
  countEl.textContent = `${filtered.length} ${L('simulations', 'सिमुलेशन')}`
  grid.innerHTML =
    filtered.map(card).join('') +
    `
      <div class="card card-soon">
        <div class="card-thumb soon" aria-hidden="true">＋</div>
        <div class="card-body">
          <div class="chips"><span class="chip ghost">${t('home.comingSoon')}</span></div>
          <h2>${t('home.more')}</h2>
          <p>${t('home.moreText')}</p>
        </div>
      </div>`
  if (!filtered.length) {
    const empty = document.createElement('p')
    empty.className = 'empty-state'
    empty.textContent = t('home.noResults')
    grid.after(empty)
  }
}

document.querySelector<HTMLInputElement>('#sim-search')!.addEventListener('input', (e) => {
  state.query = (e.target as HTMLInputElement).value.trim().toLowerCase()
  render()
})

document.querySelector<HTMLSelectElement>('#class-filter')!.addEventListener('change', (e) => {
  state.cls = Number((e.target as HTMLSelectElement).value)
  render()
})

document.querySelector<HTMLSelectElement>('#topic-filter')!.addEventListener('change', (e) => {
  state.topic = (e.target as HTMLSelectElement).value
  render()
})

for (const chip of document.querySelectorAll<HTMLButtonElement>('.filter-chip')) {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'))
    chip.classList.add('active')
    state.subject = chip.dataset.subject as SubjectFilter
    render()
  })
}

render()
