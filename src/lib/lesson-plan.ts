import { guides } from './guides'
import { getLocale, L, t } from './i18n'
import { plans } from './plans'
import { quiz } from './quiz'
import type { SimMeta } from './registry'
import type { Worksheet } from './worksheets'

/** A 40-minute lesson around one simulation, for the teacher's own copy. */
export function lessonPlanHtml(sim: SimMeta, { objectives, activity, questions }: Worksheet): string {
  const { open, mistakes } = plans[sim.id]
  const exit = quiz[sim.id][quiz[sim.id].length - 1]
  const options = (getLocale() === 'hi' && exit.hi) || exit.en
  const part = (minutes: string, title: string, body: string) =>
    `<section class="plan-part"><p class="minutes">${minutes}<small>${L('min', 'मिनट')}</small></p><div><h2>${title}</h2>${body}</div></section>`
  const pairs = (items: [string, string][]) =>
    `<ul class="plain">${items.map(([ask, answer]) => `<li>${ask}<p class="answer">${answer}</p></li>`).join('')}</ul>`

  return `
    <h2>${t('ws.objectives')}</h2>
    <ul>${objectives.map((text) => `<li>${text}</li>`).join('')}</ul>
    <p class="need"><strong>${L('You need:', 'ज़रूरी सामग्री:')}</strong> ${L(
      'a projector or one phone for each group, and the student copy of this worksheet.',
      'प्रोजेक्टर या हर समूह के लिए एक फ़ोन, और इस वर्कशीट की विद्यार्थी प्रति।',
    )}</p>
    ${part(
      '0–5',
      L('Start with a question', 'एक प्रश्न से शुरू करें'),
      `<p class="big">${L(...open)}</p><p>${L('Take a few answers. Do not say yet who is right.', 'कुछ उत्तर सुनें। अभी न बताएँ कि कौन सही है।')}</p>`,
    )}
    ${part(
      '5–15',
      L('Show and predict', 'दिखाएँ और अनुमान लगवाएँ'),
      `<p>${L(
        'Open the Guide tab on the big screen. Before each step, ask the class what will happen.',
        'बड़ी स्क्रीन पर मार्गदर्शन टैब खोलें। हर चरण से पहले कक्षा से पूछें कि क्या होगा।',
      )}</p>${pairs(guides[sim.id].map(({ ask, see }) => [L(...ask), L(...see)]))}`,
    )}
    ${part(
      '15–27',
      L('Students explore', 'विद्यार्थी स्वयं करें'),
      `<p>${L('In pairs, students do the activity on the worksheet:', 'जोड़ियों में विद्यार्थी वर्कशीट की गतिविधि करें:')}</p><ol>${activity.map((text) => `<li>${text}</li>`).join('')}</ol>`,
    )}
    ${part(
      '27–35',
      L('Talk about it', 'चर्चा करें'),
      `${pairs([questions[3], questions[4]])}<p><strong>${L('Common mistakes', 'आम गलतियाँ')}</strong></p>
       <ul class="plain">${mistakes.map(({ wrong, right }) => `<li><span class="mistake">✗ ${L(...wrong)}</span><p class="answer">${L(...right)}</p></li>`).join('')}</ul>`,
    )}
    ${part(
      '35–40',
      L('Exit question', 'अंतिम प्रश्न'),
      `<p class="big">${questions[exit.q][0]}</p><p class="answer">${options[0]}</p>
       <p>${L('Students answer on a slip of paper. Homework:', 'विद्यार्थी पर्ची पर उत्तर दें। गृहकार्य:')} ${L('worksheet questions 6–10, or', 'वर्कशीट के प्रश्न 6–10, या')}
       <a href="/teachers/homework/#s=${sim.id}">${L('share it as a link', 'लिंक से भेजें')}</a>${L('.', '।')}</p>`,
    )}`
}
