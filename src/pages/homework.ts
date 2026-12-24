import '../styles/global.css'
import '../styles/tools.css'
import { simTitle, siteFooter, subjectLabel, thumbnail } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import {
  decodeResult, encodeResult, isDone, MAX_NAME, openHomework, points, readHomework, taskLabel,
  type Attempt, type Homework, type Result, type Task,
} from '../lib/homework'
import { esc } from '../lib/html'
import { getLocale, L } from '../lib/i18n'
import { QUIZ_LENGTH } from '../lib/progress'
import { isSaved, saveResult } from '../lib/results'
import { bindShare, shareButtons } from '../lib/send'

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `${headerHtml()}<main class="tool" id="homework"></main>${siteFooter()}`
bindHeader()

const main = document.querySelector<HTMLElement>('#homework')!
const lang = getLocale() === 'hi' ? '&lang=hi' : ''
const untitled = L('Homework', 'गृहकार्य')

const today = () => {
  const now = new Date()
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
}

const taskState = (attempt: Attempt, task: Task) => {
  const score = task === 'practice' && attempt.best !== undefined ? ` ${attempt.best}/${QUIZ_LENGTH}` : ''
  return `<span class="task${isDone(attempt, task) ? ' done' : ''}">${taskLabel(task)}${score}</span>`
}

/** What the student sees: the list of work, then a way to send the result. */
function showHomework(homework: Homework): void {
  const attempts = openHomework(homework)
  const work = homework.sims.map((sim) => ({ sim, attempt: attempts[sim.id] ?? {} }))
  const total = work.length * homework.tasks.length
  const done = work.reduce((sum, { attempt }) => sum + homework.tasks.filter((task) => isDone(attempt, task)).length, 0)

  main.innerHTML = `
    <h1>${esc(homework.title || untitled)}</h1>
    <p class="lede">${L('Open each simulation and do the parts shown. Then send your result.', 'हर सिमुलेशन खोलें और दिखाए गए भाग करें। फिर अपना परिणाम भेजें।')}</p>
    <div class="tool-rows">
      ${work
        .map(
          ({ sim, attempt }) => `
        <a class="tool-row ${sim.subject}" href="${sim.href}?hw=1${lang}">
          ${thumbnail(sim)}
          <span><strong>${simTitle(sim)}</strong>${subjectLabel(sim.subject)}</span>
          <span class="tasks">${homework.tasks.map((task) => taskState(attempt, task)).join('')}</span>
        </a>`,
        )
        .join('')}
    </div>
    <form class="panel" id="send-form">
      <h2>${L('Send your result', 'अपना परिणाम भेजें')}</h2>
      <p>${L(`You have finished ${done} of ${total} parts.`, `आपने ${total} में से ${done} भाग पूरे किए हैं।`)}</p>
      <label>${L('Your name', 'आपका नाम')}
        <input id="student" type="text" maxlength="${MAX_NAME}" autocomplete="name" required /></label>
      ${shareButtons()}
      <p class="fine-print">${L(
        'Your name and scores are only inside the link you send. This website does not store them.',
        'आपका नाम और अंक केवल आपके भेजे लिंक में हैं। यह वेबसाइट इन्हें नहीं रखती।',
      )}</p>
    </form>`

  const form = main.querySelector<HTMLFormElement>('#send-form')!
  const student = form.querySelector<HTMLInputElement>('#student')!
  form.addEventListener('submit', (event) => event.preventDefault())
  bindShare(form, () => {
    const name = student.value.trim()
    student.value = name
    if (!form.reportValidity()) return null
    const code = encodeResult({ title: homework.title, name, date: today(), tasks: homework.tasks, work })
    const { got, max } = points({ tasks: homework.tasks, work })
    return {
      text: `${homework.title || untitled} · ${name} · ${got}/${max}`,
      url: `${location.origin}/homework/${lang.replace('&', '?')}#r=${code}`,
    }
  })
}

/** What the teacher sees when opening a student's link. */
function showResult(result: Result, code: string): void {
  const { got, max } = points(result)
  main.innerHTML = `
    <p class="eyebrow">${L('Homework result', 'गृहकार्य का परिणाम')}</p>
    <h1>${esc(result.name)}</h1>
    <p class="lede">${esc(result.title || untitled)} · ${new Date(`${result.date}T12:00`).toLocaleDateString(getLocale() === 'hi' ? 'hi-IN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
    <p class="total result-total"><strong>${got} / ${max}</strong> ${L('points', 'अंक')}</p>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>${L('Simulation', 'सिमुलेशन')}</th>${result.tasks.map((task) => `<th>${taskLabel(task)}</th>`).join('')}</tr></thead>
      <tbody>${result.work
        .map(
          ({ sim, attempt }) => `<tr><td><a href="${sim.href}">${simTitle(sim)}</a></td>${result.tasks
            .map((task) => {
              if (!isDone(attempt, task)) return `<td class="missing">${L('not done', 'नहीं किया')}</td>`
              if (task !== 'practice') return '<td>✓</td>'
              return `<td><strong>${attempt.best}/${QUIZ_LENGTH}</strong> <small>${L(
                `first try ${attempt.first}, ${attempt.tries} ${attempt.tries === 1 ? 'try' : 'tries'}`,
                `पहली बार ${attempt.first}, कुल ${attempt.tries} बार`,
              )}</small></td>`
            })
            .join('')}</tr>`,
        )
        .join('')}</tbody>
    </table></div>
    <div class="panel">
      <h2>${L('For the teacher', 'शिक्षक के लिए')}</h2>
      <p>${L('Keep this result in your class list. It is saved in your browser only.', 'इस परिणाम को अपनी कक्षा सूची में रखें। यह केवल आपके ब्राउज़र में रहता है।')}</p>
      <div class="send">
        <button type="button" class="primary" id="save"></button>
        <a class="button" href="/teachers/homework/#results">${L('Open class list', 'कक्षा सूची खोलें')}</a>
      </div>
      <p class="fine-print">${L('A result link can be edited by someone who knows how, so treat it as homework, not as an exam.', 'जानकार व्यक्ति परिणाम लिंक बदल सकता है, इसलिए इसे गृहकार्य मानें, परीक्षा नहीं।')}</p>
    </div>`
  const save = main.querySelector<HTMLButtonElement>('#save')!
  const show = () => {
    save.disabled = isSaved(code)
    save.textContent = save.disabled ? L('Saved to class list', 'कक्षा सूची में सहेजा गया') : L('Save to class list', 'कक्षा सूची में सहेजें')
  }
  save.addEventListener('click', () => {
    if (!saveResult(code)) alert(L('This browser does not allow saving.', 'यह ब्राउज़र सहेजने नहीं देता।'))
    show()
  })
  show()
}

function route(): void {
  const code = location.hash.match(/^#r=([\w-]+)$/)?.[1]
  const result = code ? decodeResult(code) : null
  const homework = code ? null : readHomework(location.hash)
  document.title = `${result ? L('Homework result', 'गृहकार्य का परिणाम') : untitled} · Kautuhal`
  if (result && code) showResult(result, code)
  else if (homework) showHomework(homework)
  else
    main.innerHTML = `
      <h1>${untitled}</h1>
      <p class="lede">${
        location.hash
          ? L('This link is not complete. Ask for it again, and open the whole link.', 'यह लिंक अधूरा है। इसे फिर से माँगें और पूरा लिंक खोलें।')
          : L('Open the homework link or scan the QR code from your teacher.', 'शिक्षक का दिया गृहकार्य लिंक खोलें या QR कोड स्कैन करें।')
      }</p>
      <p><a href="/">${L('Explore the simulations', 'सिमुलेशन देखें')}</a> · <a href="/teachers/homework/">${L('I am a teacher: set homework', 'मैं शिक्षक हूँ: गृहकार्य दें')}</a></p>`
}
addEventListener('hashchange', route)
// Coming back from a simulation with the Back button must show the new scores.
addEventListener('pageshow', (event) => {
  if (event.persisted) route()
})
route()
