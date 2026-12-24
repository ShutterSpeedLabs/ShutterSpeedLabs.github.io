import '../styles/global.css'
import '../styles/teachers.css'
import { sims } from '../lib/registry'
import { worksheets } from '../lib/worksheets'
import { worksheetsHi } from '../lib/worksheets-hi'
import { bindHeader, headerHtml } from '../lib/header'
import { getLocale, t } from '../lib/i18n'

const app = document.querySelector<HTMLDivElement>('#app')!

const standards = (sim: (typeof sims)[number]) => `
  <table>
    <tbody>
      <tr><th>US</th><td>${sim.curriculum.us.join(' · ')}</td></tr>
      <tr><th>India</th><td>${sim.curriculum.india.join(' · ')}</td></tr>
      <tr><th>UK</th><td>${sim.curriculum.uk.join(' · ')}</td></tr>
    </tbody>
  </table>
`

app.innerHTML = `
  ${headerHtml('teachers')}
  <main class="teachers">
    <h1>${t('teachers.title')}</h1>
    <p class="lede">${t('teachers.lede')}</p>
    <nav class="toc" aria-label="Simulations">
      ${sims.map((sim) => `<a href="#${sim.id}">${t(`title.${sim.id}`)}</a>`).join('')}
    </nav>
    ${sims
      .map((sim) => {
        const source = getLocale() === 'hi' ? (worksheetsHi[sim.id] ?? worksheets[sim.id]) : worksheets[sim.id]
        const w = source
        return `
        <section class="ws" id="${sim.id}">
          <div class="ws-head">
            <h2>${t(`title.${sim.id}`)}</h2>
            <span class="chip">${sim.subject === 'math' ? t('home.math') : sim.subject === 'physics' ? t('home.physics') : sim.subject === 'chemistry' ? t('home.chemistry') : sim.subject === 'biology' ? t('home.biology') : t('home.computerScience')}</span>
            <span class="chip ghost">${t('home.grades')} ${sim.grades}</span>
          </div>
          <p class="ws-link"><a href="${sim.href}">${t('ws.open')} →</a></p>
          ${standards(sim)}
          ${
            w
              ? `
            <h3>${t('ws.objectives')}</h3>
            <ul>${w.objectives.map((o) => `<li>${o}</li>`).join('')}</ul>
            <h3>${t('ws.activity')}</h3>
            <ol>${w.activity.map((s) => `<li>${s}</li>`).join('')}</ol>
            <h3>${t('ws.questions')}</h3>
            <ol>${w.questions
              .map(
                ([q, a]) =>
                  `<li>${q}<p class="answer"><strong>${t('ws.answer')}:</strong> ${a}</p></li>`,
              )
              .join('')}</ol>
          `
              : ''
          }
        </section>
      `
      })
      .join('')}
    <button class="print" id="print" type="button">${t('teachers.print')}</button>
  </main>
`

bindHeader()
document.getElementById('print')?.addEventListener('click', () => window.print())
