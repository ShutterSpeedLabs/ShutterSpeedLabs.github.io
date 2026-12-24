import '../styles/global.css'
import '../styles/teachers.css'
import { CLASSES, classLabel, searchText, simTitle, siteFooter, SUBJECTS, subjectLabel, suitsClass, thumbnail } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import { getLocale, L, t } from '../lib/i18n'
import { sims, type SimMeta } from '../lib/registry'

const hindi = getLocale() === 'hi'
const worksheets = hindi
  ? (await import('../lib/worksheets-hi')).worksheetsHi
  : (await import('../lib/worksheets')).worksheets

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${headerHtml('teachers')}
  <main class="teachers">
    <section id="list">
      <h1>${t('teachers.title')}</h1>
      <p class="lede">${t('teachers.lede')}</p>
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
      </div>
      <p class="ws-count" id="ws-count" role="status"></p>
      <div class="ws-list">
        ${sims
          .map(
            (sim) => `
          <a class="ws-row ${sim.subject}" href="#${sim.id}">
            ${thumbnail(sim)}
            <span><strong>${simTitle(sim)}</strong>${subjectLabel(sim.subject)} · ${t('home.grades')} ${sim.grades}</span>
          </a>`,
          )
          .join('')}
      </div>
    </section>
    <section id="sheet" hidden></section>
  </main>
  ${siteFooter()}
`
bindHeader()

const list = document.querySelector<HTMLElement>('#list')!
const sheet = document.querySelector<HTMLElement>('#sheet')!
const search = document.querySelector<HTMLInputElement>('#ws-search')!
const classFilter = document.querySelector<HTMLSelectElement>('#ws-class')!
const subjectFilter = document.querySelector<HTMLSelectElement>('#ws-subject')!
const rows = [...document.querySelectorAll<HTMLElement>('.ws-row')]

function filter(): void {
  const words = search.value.trim().toLowerCase().split(/\s+/)
  let shown = 0
  sims.forEach((sim, i) => {
    const text = searchText(sim)
    const match =
      words.every((word) => text.includes(word)) &&
      (!classFilter.value || suitsClass(sim, Number(classFilter.value))) &&
      (!subjectFilter.value || sim.subject === subjectFilter.value)
    rows[i].hidden = !match
    if (match) shown++
  })
  document.querySelector('#ws-count')!.textContent = shown
    ? `${shown} ${shown === 1 ? L('worksheet', 'वर्कशीट') : L('worksheets', 'वर्कशीट')}`
    : L('No worksheet matches. Try another word or class.', 'कोई वर्कशीट नहीं मिली। दूसरा शब्द या कक्षा चुनें।')
}
search.addEventListener('input', filter)
classFilter.addEventListener('change', filter)
subjectFilter.addEventListener('change', filter)
filter()

/** Ruled lines to write on; a longer answer gets more of them. */
const lines = (n: number) => '<span class="line"></span>'.repeat(n)
const linesFor = (answer: string) => lines(answer.length < 15 ? 1 : answer.length < 60 ? 2 : 3)

function sheetHtml(sim: SimMeta, answers: boolean): string {
  const { objectives, activity, questions } = worksheets[sim.id]
  const simPath = `${sim.href}${hindi ? '?lang=hi' : ''}`
  const copy = (withAnswers: boolean, label: string) =>
    `<a href="#${sim.id}${withAnswers ? '/answers' : ''}"${withAnswers === answers ? ' aria-current="true"' : ''}>${label}</a>`
  return `
    <div class="sheet-bar">
      <a class="back" href="#">← ${L('All worksheets', 'सभी वर्कशीट')}</a>
      <nav class="copies" aria-label="${L('Copy', 'प्रति')}">
        ${copy(false, L('Student copy', 'विद्यार्थी प्रति'))}
        ${copy(true, L('With answers', 'उत्तरों सहित'))}
      </nav>
      <button type="button" class="primary" id="print">${L('Print', 'प्रिंट करें')}</button>
    </div>
    <article class="ws ${answers ? 'with-answers' : suitsClass(sim, 1) ? 'young' : ''}">
      <header class="ws-head">
        <div>
          <p class="ws-brand"><img src="/owl.svg" alt="" width="22" height="22" /> Kautuhal · ${subjectLabel(sim.subject)} · ${t('home.grades')} ${sim.grades}</p>
          <h1 tabindex="-1">${simTitle(sim)}</h1>
          <p class="ws-link">${L('Simulation:', 'सिमुलेशन:')} <a href="${simPath}">${location.host}${simPath}</a></p>
          ${
            answers
              ? `<p class="ws-key">${L('Teacher copy with answers', 'शिक्षक प्रति, उत्तरों सहित')}</p>`
              : `<p class="ws-who"><span>${L('Name', 'नाम')}</span><span>${L('Class', 'कक्षा')}</span><span>${L('Date', 'दिनांक')}</span></p>`
          }
        </div>
        <img class="ws-picture" src="/thumbs/light/${sim.id}.webp" alt="" width="480" height="300" />
      </header>
      ${
        answers
          ? `<h2>${L('Curriculum links', 'पाठ्यक्रम संबंध')}</h2>
             <table>
               <tr><th>${L('India', 'भारत')}</th><td>${sim.curriculum.india.join(' · ')}</td></tr>
               <tr><th>${L('US', 'अमेरिका')}</th><td>${sim.curriculum.us.join(' · ')}</td></tr>
               <tr><th>${L('UK', 'ब्रिटेन')}</th><td>${sim.curriculum.uk.join(' · ')}</td></tr>
             </table>`
          : ''
      }
      <h2>${t('ws.objectives')}</h2>
      <ul>${objectives.map((text) => `<li>${text}</li>`).join('')}</ul>
      <h2>${t('ws.activity')}</h2>
      <ol>${activity.map((text) => `<li>${text}${answers ? '' : lines(1)}</li>`).join('')}</ol>
      <h2>${t('ws.questions')}</h2>
      <ol class="questions">
        ${questions.map(([q, a]) => `<li>${q}${answers ? `<p class="answer">${a}</p>` : linesFor(a)}</li>`).join('')}
      </ol>
    </article>`
}

/** The address decides what shows: #unit-circle is the student copy, #unit-circle/answers has the answers. */
function route(): void {
  const [id, copy] = location.hash.slice(1).split('/')
  const sim = sims.find((s) => s.id === id)
  const changed = Boolean(sim) === sheet.hidden || sheet.dataset.id !== sim?.id
  list.hidden = Boolean(sim)
  sheet.hidden = !sim
  sheet.dataset.id = sim?.id ?? ''
  sheet.innerHTML = sim ? sheetHtml(sim, copy === 'answers') : ''
  // Browsers offer the page title as the file name when saving a PDF.
  document.title = sim
    ? `${simTitle(sim)} – ${copy === 'answers' ? L('answers', 'उत्तर') : L('worksheet', 'वर्कशीट')} · Kautuhal`
    : `${t('teachers.title')} · Kautuhal`
  if (!changed) return
  scrollTo(0, 0)
  sheet.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
}
addEventListener('hashchange', route)
sheet.addEventListener('click', (event) => {
  if ((event.target as HTMLElement).id === 'print') print()
})
route()
