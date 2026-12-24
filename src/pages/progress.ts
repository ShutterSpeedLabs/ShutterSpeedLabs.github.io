import '../styles/global.css'
import '../styles/browse.css'
import '../styles/tools.css'
import { card, simTitle, siteFooter, SUBJECTS, subjectLabel, thumbnail } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import { L } from '../lib/i18n'
import { allProgress, clearProgress, MAX_STARS, QUIZ_LENGTH, QUIZ_PASS, starCount, starsHtml } from '../lib/progress'
import { sims, type SimMeta } from '../lib/registry'

const progress = allProgress()
const started = sims.filter((sim) => progress[sim.id])
const unfinished = started.filter((sim) => starCount(sim.id) < MAX_STARS)
const finished = started.filter((sim) => starCount(sim.id) === MAX_STARS)
const total = sims.reduce((sum, sim) => sum + starCount(sim.id), 0)

/** What is still to do for the next star. */
function todo(sim: SimMeta): string {
  const { quiz, guide, challenge } = progress[sim.id]
  const left = [
    guide ? '' : L('guide', 'मार्गदर्शन'),
    (quiz ?? 0) >= QUIZ_PASS ? '' : L('practice', 'अभ्यास'),
    challenge ? '' : L('challenge', 'चुनौती'),
  ].filter(Boolean)
  const best = quiz === undefined ? '' : ` · ${L('best practice', 'सर्वश्रेष्ठ अभ्यास')} ${quiz}/${QUIZ_LENGTH}`
  return `${L('Still to do:', 'बाकी है:')} ${left.join(', ')}${best}`
}

const row = (sim: SimMeta, note: string) => `
  <a class="tool-row ${sim.subject}" href="${sim.href}">
    ${thumbnail(sim)}
    <span><strong>${simTitle(sim)}</strong>${note}</span>
    ${starsHtml(starCount(sim.id))}
  </a>`

const section = (title: string, list: SimMeta[], note: (sim: SimMeta) => string) =>
  list.length ? `<h2>${title}</h2><div class="tool-rows">${list.map((sim) => row(sim, note(sim))).join('')}</div>` : ''

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${headerHtml('progress')}
  <main class="tool">
    <h1>${L('My progress', 'मेरी प्रगति')}</h1>
    <p class="lede">${L(
      'Each simulation has three stars: finish the guide, get 4 of 5 in practice, and beat the challenge.',
      'हर सिमुलेशन के तीन तारे हैं: मार्गदर्शन पूरा करें, अभ्यास में 5 में से 4 सही करें, और चुनौती जीतें।',
    )}</p>
    <div class="totals">
      <p class="total"><strong>${total}</strong> ${L('stars', 'तारे')}</p>
      <ul>
        ${SUBJECTS.map((subject) => {
          const own = sims.filter((sim) => sim.subject === subject)
          const earned = own.reduce((sum, sim) => sum + starCount(sim.id), 0)
          const max = own.length * MAX_STARS
          return `<li class="${subject}"><span>${subjectLabel(subject)}</span>
            <span class="meter"><i style="width:${(earned / max) * 100}%"></i></span><span>${earned} / ${max}</span></li>`
        }).join('')}
      </ul>
    </div>
    ${section(L('Keep going', 'जारी रखें'), unfinished, todo)}
    ${section(L('All three stars', 'तीनों तारे'), finished, () => L('Finished', 'पूरा हुआ'))}
    ${
      started.length
        ? `<p class="fine-print">${L(
            'Your stars are saved only in this browser. Clearing browser data or changing device starts again from zero.',
            'आपके तारे केवल इसी ब्राउज़र में सहेजे जाते हैं। ब्राउज़र का डेटा मिटाने या डिवाइस बदलने पर गिनती शून्य से शुरू होगी।',
          )} <button type="button" id="clear">${L('Clear my progress', 'मेरी प्रगति मिटाएँ')}</button></p>`
        : `<h2>${L('Start with one of these', 'इनमें से किसी एक से शुरू करें')}</h2>
           <section class="cards">${sims.slice(0, 3).map(card).join('')}</section>`
    }
  </main>
  ${siteFooter()}
`
bindHeader()
document.title = `${L('My progress', 'मेरी प्रगति')} · Kautuhal`

document.querySelector('#clear')?.addEventListener('click', () => {
  if (!confirm(L('Delete all your stars and scores on this device?', 'इस डिवाइस पर आपके सभी तारे और स्कोर मिटा दें?'))) return
  clearProgress()
  location.reload()
})
