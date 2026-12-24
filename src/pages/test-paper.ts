import '../styles/global.css'
import '../styles/tools.css'
import '../styles/teachers.css'
import { simTitle, siteFooter } from '../lib/cards'
import { bindHeader, headerHtml } from '../lib/header'
import { MAX_TITLE } from '../lib/homework'
import { esc } from '../lib/html'
import { getLocale, L } from '../lib/i18n'
import { answerSize, lines, nameLines } from '../lib/paper'
import { bindPicker, pickerHtml } from '../lib/picker'
import { sims, type SimMeta } from '../lib/registry'
import { KINDS, LENGTHS, makePaper, type Kind } from '../lib/test-paper'
import { loadWorksheets } from '../lib/worksheet-data'

const worksheets = await loadWorksheets()

const kindLabel = {
  mix: L('Half and half', 'आधे-आधे'),
  choose: L('Choose the right answer', 'सही उत्तर चुनें'),
  write: L('Write the answer', 'उत्तर लिखें'),
}

// The whole paper is in the address, so it can be saved as a bookmark and opened again.
const params = new URLSearchParams(location.hash.slice(1))
const paper = {
  sims: (params.get('s') ?? '').split('.').map((id) => sims.find((sim) => sim.id === id)).filter((sim): sim is SimMeta => Boolean(sim)),
  count: LENGTHS.includes(Number(params.get('n'))) ? Number(params.get('n')) : 20,
  kind: KINDS.includes(params.get('k') as Kind) ? (params.get('k') as Kind) : 'mix',
  seed: Number(params.get('v')) || 1,
  title: (params.get('t') ?? '').slice(0, MAX_TITLE),
  answers: params.has('answers'),
}

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${headerHtml('teachers')}
  <main class="tool">
    <div class="no-print">
      <a class="crumb" href="/teachers/">← ${L('Teacher materials', 'शिक्षक सामग्री')}</a>
      <h1>${L('Make a test paper', 'प्रश्नपत्र बनाएँ')}</h1>
      <p class="lede">${L(
        `Choose topics and get a printable test with its own answer key, from ${sims.length * 10} questions.`,
        `विषय चुनें और उत्तर कुंजी सहित छपने योग्य प्रश्नपत्र पाएँ, ${sims.length * 10} प्रश्नों में से।`,
      )}</p>
      <h2>1. ${L('Choose the topics', 'विषय चुनें')}</h2>
      ${pickerHtml()}
      <h2>2. ${L('Choose the test', 'प्रश्नपत्र चुनें')}</h2>
      <div class="fields">
        <label class="field">${L('Title', 'शीर्षक')}
          <input id="title" type="text" maxlength="${MAX_TITLE}" value="${esc(paper.title)}" placeholder="${L('For example: Unit test 1', 'जैसे: इकाई परीक्षा 1')}" /></label>
        <label class="field">${L('Questions', 'प्रश्न')}
          <select id="count">${LENGTHS.map((n) => `<option${n === paper.count ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="field">${L('Type', 'प्रकार')}
          <select id="kind">${KINDS.map((kind) => `<option value="${kind}"${kind === paper.kind ? ' selected' : ''}>${kindLabel[kind]}</option>`).join('')}</select></label>
      </div>
      <h2>3. ${L('Check and print', 'जाँचें और प्रिंट करें')}</h2>
    </div>
    <div id="paper"></div>
  </main>
  ${siteFooter()}
`
bindHeader()

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const letter = (i: number) => `(${'abcd'[i]})`

function show(): void {
  const { count, kind, seed, answers } = paper
  const title = paper.title || L('Test', 'परीक्षा')
  if (!paper.sims.length) {
    $('#paper').innerHTML = `<p class="empty-state">${L('Tick at least one topic in step 1.', 'चरण 1 में कम से कम एक विषय चुनें।')}</p>`
    history.replaceState(null, '', location.pathname + location.search)
    return
  }
  const hash = new URLSearchParams({ s: paper.sims.map((sim) => sim.id).join('.'), n: String(count), k: kind, v: String(seed), t: paper.title })
  history.replaceState(null, '', `${location.search}#${hash}${answers ? '&answers' : ''}`)
  // Browsers offer the page title as the file name when saving a PDF.
  document.title = `${title}${answers ? ` – ${L('answers', 'उत्तर')}` : ''} · Kautuhal`

  const { choose, write } = makePaper(paper.sims, count, kind, seed, worksheets, getLocale() === 'hi')
  const total = choose.length + write.length
  const marks = choose.length + write.reduce((sum, { answer }) => sum + answerSize(answer), 0)
  const mark = (n: number) => `<span class="mark">[${n}]</span>`
  const section = (name: string, heading: string, items: string[], start: number) =>
    items.length
      ? `<h2>${choose.length && write.length ? `${L('Section', 'खंड')} ${name}: ` : ''}${heading}</h2><ol class="questions" start="${start}">${items.join('')}</ol>`
      : ''

  $('#paper').innerHTML = `
    <div class="sheet-bar">
      <button type="button" id="again">${L('Other questions', 'दूसरे प्रश्न')}</button>
      <div class="copies">
        <button type="button" data-copy="" aria-pressed="${!answers}">${L('Student copy', 'विद्यार्थी प्रति')}</button>
        <button type="button" data-copy="answers" aria-pressed="${answers}">${L('Answer key', 'उत्तर कुंजी')}</button>
      </div>
      <button type="button" class="primary" id="print">${L('Print', 'प्रिंट करें')}</button>
    </div>
    ${
      total < count
        ? `<p class="no-print notice">${L(`These topics have only ${total} questions of this type. Tick more topics for a longer test.`, `इन विषयों में इस प्रकार के केवल ${total} प्रश्न हैं। बड़े प्रश्नपत्र के लिए और विषय चुनें।`)}</p>`
        : ''
    }
    <article class="ws ${answers ? 'with-answers' : ''}">
      <header>
        <p class="ws-brand"><img src="/owl.svg" alt="" width="22" height="22" /> Kautuhal <span class="total-marks">${L('Total marks', 'कुल अंक')}: ${marks}</span></p>
        <h1>${esc(title)}</h1>
        ${answers ? `<p class="ws-key">${L('Answer key', 'उत्तर कुंजी')}</p>` : nameLines()}
      </header>
      ${section(
        L('A', 'क'),
        L('Choose the right answer.', 'सही उत्तर चुनें।'),
        choose.map(({ question, options, right }) =>
          answers
            ? `<li>${question}${mark(1)}<p class="answer">${letter(right)} ${options[right]}</p></li>`
            : `<li>${question}${mark(1)}<ul class="paper-options">${options.map((option, i) => `<li>${letter(i)} ${option}</li>`).join('')}</ul></li>`,
        ),
        1,
      )}
      ${section(
        L('B', 'ख'),
        L('Write the answer.', 'उत्तर लिखें।'),
        write.map(({ question, answer }) => `<li>${question}${mark(answerSize(answer))}${answers ? `<p class="answer">${answer}</p>` : lines(answerSize(answer))}</li>`),
        choose.length + 1,
      )}
      ${answers ? `<p class="fine-print">${L('Topics:', 'विषय:')} ${paper.sims.map(simTitle).join(', ')}</p>` : ''}
    </article>`
}

bindPicker(paper.sims, (chosen) => {
  paper.sims = chosen
  show()
})
$('#title').addEventListener('input', () => {
  paper.title = $<HTMLInputElement>('#title').value.trim()
  show()
})
$('#count').addEventListener('change', () => {
  paper.count = Number($<HTMLSelectElement>('#count').value)
  show()
})
$('#kind').addEventListener('change', () => {
  paper.kind = $<HTMLSelectElement>('#kind').value as Kind
  show()
})
$('#paper').addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest('button')
  if (button?.id === 'print') print()
  else if (button?.id === 'again') {
    paper.seed = 1 + Math.floor(Math.random() * 99999)
    show()
  } else if (button?.dataset.copy !== undefined) {
    paper.answers = button.dataset.copy === 'answers'
    show()
  }
})
if (!paper.sims.length) document.title = `${L('Make a test paper', 'प्रश्नपत्र बनाएँ')} · Kautuhal`
