import '../styles/global.css'
import '../styles/teachers.css'
import { simTitle, siteFooter, subjectLabel, suitsClass, thumbnail } from '../lib/cards'
import { chapterInHindi } from '../lib/chapters-hi'
import { bindHeader, headerHtml } from '../lib/header'
import { getLocale, L, t } from '../lib/i18n'
import { answerSize, lines, nameLines } from '../lib/paper'
import { qrSvg } from '../lib/qr'
import { sims, type SimMeta } from '../lib/registry'
import { lessonPlanHtml } from '../lib/lesson-plan'
import { bindSimFilter, simFilterHtml } from '../lib/sim-filter'
import { loadWorksheets } from '../lib/worksheet-data'

const hindi = getLocale() === 'hi'
const worksheets = await loadWorksheets()

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${headerHtml('teachers')}
  <main class="teachers">
    <section id="list">
      <h1>${t('teachers.title')}</h1>
      <p class="lede">${t('teachers.lede')}</p>
      <div class="tools">
        <a href="/teachers/test/"><strong>${L('Make a test paper', 'प्रश्नपत्र बनाएँ')}</strong>${L('Choose topics, print the test and its answer key.', 'विषय चुनें, प्रश्नपत्र और उत्तर कुंजी प्रिंट करें।')}</a>
        <a href="/teachers/homework/"><strong>${L('Set homework', 'गृहकार्य दें')}</strong>${L('Share a link or QR code and collect the results.', 'लिंक या QR कोड साझा करें और परिणाम इकट्ठा करें।')}</a>
      </div>
      <h2>${L('Worksheets', 'वर्कशीट')}</h2>
      ${simFilterHtml()}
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
bindSimFilter([...document.querySelectorAll<HTMLElement>('.ws-row')], (shown) => {
  document.querySelector('#ws-count')!.textContent = shown
    ? `${shown} ${shown === 1 ? L('worksheet', 'वर्कशीट') : L('worksheets', 'वर्कशीट')}`
    : L('No worksheet matches. Try another word or class.', 'कोई वर्कशीट नहीं मिली। दूसरा शब्द या कक्षा चुनें।')
})

/** "CBSE 10 – Electricity", with the chapter in Hindi for Hindi worksheets. */
function chapter(entry: string): string {
  const [head, ...rest] = entry.split(' – ')
  return hindi ? `${head} – ${chapterInHindi(rest.join(' – '))}` : entry
}

type Copy = 'student' | 'answers' | 'plan'

function sheetHtml(sim: SimMeta, shown: Copy): string {
  const { objectives, activity, questions } = worksheets[sim.id]
  const simPath = `${sim.href}${hindi ? '?lang=hi' : ''}`
  const answers = shown !== 'student'
  const copy = (which: Copy, label: string) =>
    `<a href="#${sim.id}${which === 'student' ? '' : `/${which}`}"${which === shown ? ' aria-current="true"' : ''}>${label}</a>`
  return `
    <div class="sheet-bar">
      <a class="back" href="#">← ${L('All worksheets', 'सभी वर्कशीट')}</a>
      <nav class="copies" aria-label="${L('Copy', 'प्रति')}">
        ${copy('student', L('Student copy', 'विद्यार्थी प्रति'))}
        ${copy('answers', L('With answers', 'उत्तरों सहित'))}
        ${copy('plan', L('Lesson plan', 'पाठ योजना'))}
      </nav>
      <button type="button" class="primary" id="print">${L('Print', 'प्रिंट करें')}</button>
    </div>
    <article class="ws ${shown === 'plan' ? 'with-answers plan' : answers ? 'with-answers' : [1, 2, 3].some((n) => suitsClass(sim, n)) ? 'young' : ''}">
      <header class="ws-head">
        <div>
          <p class="ws-brand"><img src="/owl.svg" alt="" width="22" height="22" /> Kautuhal · ${subjectLabel(sim.subject)} · ${t('home.grades')} ${sim.grades}</p>
          <h1 tabindex="-1">${simTitle(sim)}</h1>
          <p class="ws-link">${L('Simulation:', 'सिमुलेशन:')} <a href="${simPath}">${location.host}${simPath}</a></p>
          ${
            answers
              ? `<p class="ws-key">${shown === 'plan' ? L('Lesson plan, 40 minutes', 'पाठ योजना, 40 मिनट') : L('Teacher copy with answers', 'शिक्षक प्रति, उत्तरों सहित')}</p>`
              : nameLines()
          }
        </div>
        ${answers ? '' : qrSvg(`${location.origin}${simPath}`, L('QR code: open the simulation', 'QR कोड: सिमुलेशन खोलें'))}
        <img class="ws-picture" src="/thumbs/light/${sim.id}.webp" alt="" width="480" height="300" />
      </header>
      ${
        answers
          ? `<h2>${L('Curriculum links', 'पाठ्यक्रम संबंध')}</h2>
             <table>
               <tr><th>${L('India', 'भारत')}</th><td>${sim.curriculum.india.map(chapter).join(' · ')}</td></tr>
               <tr><th>${L('US', 'अमेरिका')}</th><td>${sim.curriculum.us.join(' · ')}</td></tr>
               <tr><th>${L('UK', 'ब्रिटेन')}</th><td>${sim.curriculum.uk.join(' · ')}</td></tr>
             </table>`
          : ''
      }
      ${
        shown === 'plan'
          ? lessonPlanHtml(sim, worksheets[sim.id])
          : `<h2>${t('ws.objectives')}</h2>
             <ul>${objectives.map((text) => `<li>${text}</li>`).join('')}</ul>
             <h2>${t('ws.activity')}</h2>
             <ol>${activity.map((text) => `<li>${text}${answers ? '' : lines(1)}</li>`).join('')}</ol>
             <h2>${t('ws.questions')}</h2>
             <ol class="questions">
               ${questions.map(([q, a]) => `<li>${q}${answers ? `<p class="answer">${a}</p>` : lines(answerSize(a))}</li>`).join('')}
             </ol>`
      }
    </article>`
}

/** The address decides what shows: #unit-circle, #unit-circle/answers or #unit-circle/plan. */
function route(): void {
  const [id, part] = location.hash.slice(1).split('/')
  const copy: Copy = part === 'answers' || part === 'plan' ? part : 'student'
  const sim = sims.find((s) => s.id === id)
  const changed = Boolean(sim) === sheet.hidden || sheet.dataset.id !== sim?.id
  list.hidden = Boolean(sim)
  sheet.hidden = !sim
  sheet.dataset.id = sim?.id ?? ''
  sheet.innerHTML = sim ? sheetHtml(sim, copy) : ''
  // Browsers offer the page title as the file name when saving a PDF.
  document.title = sim
    ? `${simTitle(sim)} – ${{ student: L('worksheet', 'वर्कशीट'), answers: L('answers', 'उत्तर'), plan: L('lesson plan', 'पाठ योजना') }[copy]} · Kautuhal`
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
