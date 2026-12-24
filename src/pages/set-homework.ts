import '../styles/global.css'
import '../styles/tools.css'
import '../styles/teachers.css'
import { simTitle, siteFooter } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import { homeworkHash, isDone, MAX_TITLE, points, TASKS, taskLabel, type Homework, type Result } from '../lib/homework'
import { esc } from '../lib/html'
import { getLocale, L } from '../lib/i18n'
import { bindPicker, pickerHtml } from '../lib/picker'
import { QUIZ_LENGTH } from '../lib/progress'
import { qrSvg } from '../lib/qr'
import { sims } from '../lib/registry'
import { removeResult, resultsCsv, savedResults } from '../lib/results'
import { bindShare, shareButtons } from '../lib/send'

const about = {
  guide: L('3 guided steps', '3 निर्देशित चरण'),
  practice: L('5 questions, marked at once', '5 प्रश्न, तुरंत जाँच'),
  challenge: L('Reach the target in the simulation', 'सिमुलेशन में लक्ष्य पाना'),
}

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${headerHtml('teachers')}
  <main class="tool">
    <a class="crumb" href="/teachers/">← ${L('Teacher materials', 'शिक्षक सामग्री')}</a>
    <h1>${L('Set homework', 'गृहकार्य दें')}</h1>
    <p class="lede">${L(
      'Choose simulations and share one link or QR code. Students need no account, and they send their result back to you as a link.',
      'सिमुलेशन चुनें और एक लिंक या QR कोड साझा करें। विद्यार्थियों को खाता नहीं चाहिए, और वे अपना परिणाम आपको लिंक से भेजते हैं।',
    )}</p>
    <h2>1. ${L('Choose the simulations', 'सिमुलेशन चुनें')}</h2>
    ${pickerHtml()}
    <h2>2. ${L('What should students do in each one?', 'हर सिमुलेशन में विद्यार्थी क्या करें?')}</h2>
    <div class="choices">
      ${TASKS.map(
        (task) => `<label><input type="checkbox" name="task" value="${task}"${task === 'practice' ? ' checked' : ''} />
          <span><strong>${taskLabel(task)}</strong>${about[task]}</span></label>`,
      ).join('')}
    </div>
    <h2>3. ${L('Name it and share it', 'नाम दें और साझा करें')}</h2>
    <label class="field">${L('Title', 'शीर्षक')}
      <input id="title" type="text" maxlength="${MAX_TITLE}" placeholder="${L('For example: Class 8 Science, Friday', 'जैसे: कक्षा 8 विज्ञान, शुक्रवार')}" /></label>
    <div id="ready" class="panel share-panel">
      <div>
        <p id="summary"></p>
        <p class="link"><a id="link" target="_blank"></a></p>
        ${shareButtons()}
      </div>
      <button type="button" id="big-qr" aria-label="${L('Show the QR code on the whole screen', 'QR कोड पूरी स्क्रीन पर दिखाएँ')}"></button>
    </div>
    <p id="not-ready" class="empty-state"></p>
    <dialog id="qr-dialog"><h2></h2><div></div><button type="button">${L('Close', 'बंद करें')}</button></dialog>
    <section id="results"></section>
  </main>
  ${siteFooter()}
`
bindHeader()
document.title = `${L('Set homework', 'गृहकार्य दें')} · Kautuhal`

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const title = $<HTMLInputElement>('#title')
const tasks = [...document.querySelectorAll<HTMLInputElement>('[name=task]')]
const homework: Homework = { title: '', sims: [], tasks: [] }

const link = () => `${location.origin}/homework/${getLocale() === 'hi' ? '?lang=hi' : ''}#${homeworkHash(homework)}`
const heading = () => homework.title || L('Homework', 'गृहकार्य')

function update(): void {
  homework.title = title.value.trim()
  homework.tasks = TASKS.filter((_, i) => tasks[i].checked)
  const ready = homework.sims.length > 0 && homework.tasks.length > 0
  $('#ready').hidden = !ready
  $('#not-ready').hidden = ready
  if (!ready) {
    $('#not-ready').textContent = homework.sims.length
      ? L('Tick at least one thing to do in step 2.', 'चरण 2 में कम से कम एक काम चुनें।')
      : L('Tick at least one simulation in step 1.', 'चरण 1 में कम से कम एक सिमुलेशन चुनें।')
    return
  }
  const url = link()
  $('#summary').textContent = homework.sims.map(simTitle).join(' · ')
  $<HTMLAnchorElement>('#link').href = url
  $('#link').textContent = L('Open it as a student', 'विद्यार्थी की तरह खोलें')
  $('#big-qr').innerHTML = qrSvg(url, L('QR code for this homework', 'इस गृहकार्य का QR कोड'))
}

// A lesson plan links here with its simulation already chosen.
const asked = new URLSearchParams(location.hash.slice(1)).get('s')?.split('.') ?? []
bindPicker(sims.filter((sim) => asked.includes(sim.id)), (chosen) => {
  homework.sims = chosen
  update()
})
title.addEventListener('input', update)
for (const task of tasks) task.addEventListener('change', update)
bindShare($('#ready'), () => ({ text: heading(), url: link() }))

const dialog = $<HTMLDialogElement>('#qr-dialog')
$('#big-qr').addEventListener('click', () => {
  dialog.querySelector('h2')!.textContent = heading()
  dialog.querySelector('div')!.innerHTML = $('#big-qr').innerHTML
  dialog.showModal()
})
dialog.querySelector('button')!.addEventListener('click', () => dialog.close())

/* Results that students sent back */

function cells(result: Result): string {
  return result.work
    .map(({ sim, attempt }) => {
      const marks = result.tasks.map((task) => {
        if (!isDone(attempt, task)) return '–'
        return task === 'practice' ? `${attempt.best}/${QUIZ_LENGTH}` : `✓ ${taskLabel(task)}`
      })
      return `<div>${simTitle(sim)}: ${marks.join(', ')}</div>`
    })
    .join('')
}

function showResults(): void {
  const saved = savedResults()
  const groups = new Map<string, typeof saved>()
  for (const item of saved) groups.set(item.result.title, [...(groups.get(item.result.title) ?? []), item])
  $('#results').innerHTML = `
    <h2>${L('Class list', 'कक्षा सूची')}</h2>
    ${
      saved.length
        ? `<p class="picker-bar"><span>${L(`${saved.length} saved`, `${saved.length} सहेजे गए`)}</span>
             <button type="button" id="csv">${L('Download for Excel', 'Excel के लिए डाउनलोड')}</button></p>`
        : `<p class="empty-state">${L(
            'When a student sends you a result link, open it and press "Save to class list". It will appear here.',
            'जब विद्यार्थी परिणाम का लिंक भेजे, उसे खोलें और "कक्षा सूची में सहेजें" दबाएँ। वह यहाँ दिखेगा।',
          )}</p>`
    }
    ${[...groups]
      .map(
        ([name, items]) => `
      <h3>${esc(name || L('Homework', 'गृहकार्य'))}</h3>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>${L('Student', 'विद्यार्थी')}</th><th>${L('Points', 'अंक')}</th><th>${L('Work', 'कार्य')}</th><th>${L('Date', 'दिनांक')}</th><th></th></tr></thead>
        <tbody>${items
          .sort((a, b) => a.result.name.localeCompare(b.result.name))
          .map(({ code, result }) => {
            const { got, max } = points(result)
            return `<tr><td><a href="/homework/#r=${code}">${esc(result.name)}</a></td><td><strong>${got}/${max}</strong></td><td><small>${cells(result)}</small></td><td>${result.date}</td>
              <td><button type="button" data-remove="${code}" aria-label="${L('Remove', 'हटाएँ')}: ${esc(result.name)}">✕</button></td></tr>`
          })
          .join('')}</tbody>
      </table></div>`,
      )
      .join('')}`
}

$('#results').addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest('button')
  if (button?.dataset.remove) {
    if (!confirm(L('Remove this result from your class list?', 'यह परिणाम अपनी कक्षा सूची से हटाएँ?'))) return
    removeResult(button.dataset.remove)
    showResults()
  } else if (button?.id === 'csv') {
    const names = new Map(sims.map((sim) => [sim.id, simTitle(sim)]))
    // The mark at the start tells Excel that the file has Hindi in it.
    const file = new Blob([`\uFEFF${resultsCsv((id) => names.get(id) ?? id)}`], { type: 'text/csv' })
    const save = document.createElement('a')
    save.href = URL.createObjectURL(file)
    save.download = 'kautuhal-results.csv'
    save.click()
    URL.revokeObjectURL(save.href)
  }
})
// Results saved in another tab should show when the teacher comes back to this one.
addEventListener('storage', showResults)
addEventListener('pageshow', (event) => event.persisted && showResults())
showResults()
if (location.hash === '#results') $('#results').scrollIntoView()
