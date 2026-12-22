import '../styles/global.css'
import '../styles/browse.css'
import { descriptionsHi, sims, type SimMeta } from '../lib/registry'
import { getLocale, L, t } from '../lib/i18n'

const app = document.querySelector<HTMLDivElement>('#app')!
const path = location.pathname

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

function card(sim: SimMeta): string {
  const description = getLocale() === 'hi' ? (descriptionsHi[sim.id] ?? sim.description) : sim.description
  return `
    <a class="card" href="${sim.href}">
      <div class="card-thumb ${sim.subject}" aria-hidden="true">${thumbSymbol(sim.subject)}</div>
      <div class="card-body">
        <div class="chips">
          <span class="chip">${subjectLabel(sim.subject)}</span>
          <span class="chip ghost">${t('home.grades')} ${sim.grades}</span>
        </div>
        <h2>${t(`title.${sim.id}`)}</h2>
        <p>${description}</p>
      </div>
    </a>`
}

function linkList(items: { href: string; label: string; count: number }[]): string {
  return `<div class="browse-links">${items
    .map(
      (item) =>
        `<a href="${item.href}"><span>${item.label}</span><span class="browse-count">${item.count}</span></a>`,
    )
    .join('')}</div>`
}

const classes = Array.from({ length: 12 }, (_, i) => {
  const n = i + 1
  return {
    href: `/class/${n}/`,
    label: L(`Class ${n}`, `कक्षा ${n}`),
    count: sims.filter((s) => { const [a, b] = classRange(s); return n >= a && n <= b }).length,
  }
})

const subjects = (['math', 'physics', 'chemistry', 'biology', 'computer-science'] as const).map((subject) => ({
  href: `/subject/${subject}/`,
  label: subjectLabel(subject),
  count: sims.filter((s) => s.subject === subject).length,
}))

const topics = [...new Set(sims.map((s) => s.topic))].map((topic) => ({
  href: `/topic/${topic}/`,
  label: t(`topic.${topic}`),
  count: sims.filter((s) => s.topic === topic).length,
}))

let heading = t('browse.explore')
let selected: SimMeta[] = sims
let body = ''

const classMatch = path.match(/^\/class\/(\d+)\//)
const subjectMatch = path.match(/^\/subject\/(math|physics|chemistry|biology|computer-science)\//)
const topicMatch = path.match(/^\/topic\/([\w-]+)\//)

if (classMatch) {
  const n = Number(classMatch[1])
  heading = L(`Class ${n}`, `कक्षा ${n}`)
  selected = sims.filter((s) => { const [a, b] = classRange(s); return n >= a && n <= b })
} else if (subjectMatch) {
  heading = subjectLabel(subjectMatch[1] as SimMeta['subject'])
  selected = sims.filter((s) => s.subject === subjectMatch[1])
} else if (topicMatch) {
  heading = t(`topic.${topicMatch[1]}`)
  selected = sims.filter((s) => s.topic === topicMatch[1])
} else {
  body = `
    <h2 class="browse-h2">${t('browse.classes')}</h2>
    ${linkList(classes)}
    <h2 class="browse-h2">${t('browse.subjects')}</h2>
    ${linkList(subjects)}
    <h2 class="browse-h2">${t('browse.topics')}</h2>
    ${linkList(topics)}`
}

app.innerHTML = `
  <header class="site-header">
    <a class="brand" href="/">
      <img class="brand-owl" src="/owl.svg" alt="" width="30" height="30" />
      <span>Kautuhal</span>
    </a>
    <nav class="top-nav" aria-label="Browse">
      <a href="/">${t('home.simulations')}</a>
      <a href="/teachers/">${t('home.teacherMaterials')}</a>
    </nav>
  </header>
  <main class="home">
    <section class="hero">
      <p class="eyebrow">${t('browse.title')}</p>
      <h1>${heading}</h1>
    </section>
    ${
      body ||
      `<p class="results-count">${selected.length} ${L('simulations', 'सिमुलेशन')}</p>
       <section class="cards" aria-label="${heading}">${selected.map(card).join('')}</section>`
    }
  </main>
  <footer class="site-footer">${t('home.tagline')} · ${t('home.footer')} · <a href="/teachers/">${t('home.teacherMaterials')}</a></footer>
`
