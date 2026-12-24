import '../styles/global.css'
import '../styles/tools.css'
import { simTitle, siteFooter, subjectLabel, thumbnail } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import { esc } from '../lib/html'
import { L } from '../lib/i18n'
import { bySubject, COUNTRIES, countryLabel, stages, type Country } from '../lib/paths'
import { MAX_STARS, starCount, starsHtml } from '../lib/progress'

const KEY = 'k12.path'

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${headerHtml('learn')}
  <main class="tool">
    <h1>${L('My class', 'मेरी कक्षा')}</h1>
    <p class="lede">${L('Choose your class. The simulations are in learning order, so each one prepares you for the next.', 'अपनी कक्षा चुनें। सिमुलेशन सीखने के क्रम में हैं, इसलिए हर एक अगले की तैयारी कराता है।')}</p>
    <div class="fields path-choice">
      <label class="field">${L('Curriculum', 'पाठ्यक्रम')}
        <select id="country">${COUNTRIES.map((country) => `<option value="${country}">${countryLabel(country)}</option>`).join('')}</select></label>
      <label class="field">${L('Class', 'कक्षा')}<select id="stage"></select></label>
    </div>
    <div id="path"></div>
  </main>
  ${siteFooter()}
`
bindHeader()
document.title = `${L('My class', 'मेरी कक्षा')} · Kautuhal`

const country = document.querySelector<HTMLSelectElement>('#country')!
const stage = document.querySelector<HTMLSelectElement>('#stage')!

function show(wanted?: string): void {
  const all = stages(country.value as Country)
  stage.innerHTML = all.map(({ id, label }) => `<option value="${id}">${label}</option>`).join('')
  const chosen = all.find(({ id }) => id === wanted) ?? all[0]
  stage.value = chosen.id

  const address = `${country.value}/${chosen.id}`
  history.replaceState(null, '', `${location.search}#${address}`)
  try {
    localStorage.setItem(KEY, address)
  } catch {
    // Private windows may refuse; the address still works.
  }

  const earned = chosen.steps.reduce((sum, { sim }) => sum + starCount(sim.id), 0)
  document.querySelector('#path')!.innerHTML = `
    <p class="picker-bar"><span>${L(`${earned} of ${chosen.steps.length * MAX_STARS} stars`, `${chosen.steps.length * MAX_STARS} में से ${earned} तारे`)}</span>
      <a href="/teachers/homework/#s=${chosen.steps.map(({ sim }) => sim.id).join('.')}">${L('Teachers: set these as homework', 'शिक्षक: इन्हें गृहकार्य में दें')}</a></p>
    ${bySubject(chosen.steps)
      .map(({ subject, steps }) => {
        const next = steps.find(({ sim }) => starCount(sim.id) < MAX_STARS)
        return `<h2>${subjectLabel(subject)}</h2><ol class="tool-rows path">${steps
          .map(
            (step) => `
          <li><a class="tool-row ${subject}" href="${step.sim.href}"${step === next ? ' aria-current="step"' : ''}>
            ${thumbnail(step.sim)}
            <span><strong>${simTitle(step.sim)}</strong>${esc(step.topics.join(' · '))}</span>
            ${step === next ? `<b class="next">${starCount(step.sim.id) ? L('Continue', 'जारी रखें') : L('Start here', 'यहाँ से शुरू करें')}</b>` : ''}
            ${starsHtml(starCount(step.sim.id))}
          </a></li>`,
          )
          .join('')}</ol>`
      })
      .join('')}
    <p class="fine-print">${L('Chapter names differ between textbook editions. If yours has another name, look for the topic.', 'अध्यायों के नाम पुस्तक के संस्करण के अनुसार अलग हो सकते हैं। नाम न मिले तो विषय देखें।')}</p>`
}

function open(): void {
  let saved = ''
  try {
    saved = localStorage.getItem(KEY) ?? ''
  } catch {
    // Start with the first class.
  }
  const [place, id] = (location.hash.slice(1) || saved || 'india/8').split('/')
  country.value = COUNTRIES.includes(place as Country) ? place : 'india'
  show(id)
}
country.addEventListener('change', () => show())
stage.addEventListener('change', () => show(stage.value))
addEventListener('pageshow', (event) => event.persisted && open())
open()
