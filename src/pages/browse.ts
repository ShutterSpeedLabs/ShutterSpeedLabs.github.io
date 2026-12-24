import '../styles/global.css'
import '../styles/browse.css'
import { card, CLASSES, classLabel, simCount, siteFooter, SUBJECTS, subjectLabel, suitsClass, TOPICS, type Subject } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import { t } from '../lib/i18n'
import { sims, type SimMeta } from '../lib/registry'

interface Group {
  href: string
  label: string
  members: SimMeta[]
}

const classes: Group[] = CLASSES.map((n) => ({
  href: `/class/${n}/`,
  label: classLabel(n),
  members: sims.filter((sim) => suitsClass(sim, n)),
}))
const subjects: Group[] = SUBJECTS.map((subject: Subject) => ({
  href: `/subject/${subject}/`,
  label: subjectLabel(subject),
  members: sims.filter((sim) => sim.subject === subject),
}))
const topics: Group[] = TOPICS.map((topic) => ({
  href: `/topic/${topic}/`,
  label: t(`topic.${topic}`),
  members: sims.filter((sim) => sim.topic === topic),
}))

const links = (title: string, groups: Group[]) => `
  <h2 class="browse-h2">${title}</h2>
  <div class="browse-links">
    ${groups.map((g) => `<a href="${g.href}"><span>${g.label}</span><span class="browse-count">${g.members.length}</span></a>`).join('')}
  </div>`

// Each class, subject and topic page is this same page showing one group.
const group = [...classes, ...subjects, ...topics].find((g) => location.pathname.startsWith(g.href))
const heading = group ? group.label : t('browse.explore')
document.title = `${group ? heading : t('browse.title')} · Kautuhal`

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${headerHtml(group?.href === '/subject/engineering/' ? 'engineering' : 'browse')}
  <main class="home">
    <section class="hero">
      <p class="eyebrow">${t('browse.title')}</p>
      <h1>${heading}</h1>
    </section>
    ${
      group
        ? `<p class="results-count">${simCount(group.members.length)}</p>
           <section class="cards" aria-label="${heading}">${group.members.map(card).join('')}</section>`
        : links(t('browse.classes'), classes) + links(t('browse.subjects'), subjects) + links(t('browse.topics'), topics)
    }
  </main>
  ${siteFooter()}
`
bindHeader()
