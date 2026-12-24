import { getLocale, L } from './i18n'
import { QUIZ_LENGTH, QUIZ_PASS } from './progress'
import { quiz } from './quiz'
import { loadWorksheets } from './worksheet-data'

export interface PracticeHost {
  /** Puts the simulation at some settings, such as "angle=30". */
  show: (settings: string) => void
  /** Called with the number of right answers when all questions are done. */
  finished: (score: number) => void
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Multiple-choice practice for one simulation, shown inside `root`. */
export async function startPractice(root: HTMLElement, id: string, host: PracticeHost): Promise<void> {
  const { questions } = (await loadWorksheets())[id]
  const items = quiz[id]
  let index = 0
  let score = 0

  function ask(): void {
    const item = items[index]
    const [question, explanation] = questions[item.q]
    const options = (getLocale() === 'hi' && item.hi) || item.en
    const right = options[0]

    root.innerHTML = `
      <p class="learn-step">${L(`Question ${index + 1} of ${QUIZ_LENGTH}`, `प्रश्न ${index + 1} / ${QUIZ_LENGTH}`)}</p>
      <h2 tabindex="-1"></h2>
      <div class="options"></div>
      <p class="feedback" role="status"></p>
      <div class="learn-actions">
        <button type="button" data-do="hint">${L('Hint', 'संकेत')}</button>
        <button type="button" data-do="next" class="primary" hidden>${
          index === QUIZ_LENGTH - 1 ? L('See my score', 'मेरा स्कोर देखें') : L('Next question', 'अगला प्रश्न')
        }</button>
      </div>`
    root.querySelector('h2')!.textContent = question
    const feedback = root.querySelector<HTMLElement>('.feedback')!
    const hint = root.querySelector<HTMLButtonElement>('[data-do=hint]')!
    const next = root.querySelector<HTMLButtonElement>('[data-do=next]')!

    const buttons = shuffle(options).map((text) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = text
      button.addEventListener('click', () => answer(button))
      return button
    })
    root.querySelector('.options')!.append(...buttons)

    function answer(chosen: HTMLButtonElement): void {
      const correct = chosen.textContent === right
      if (correct) score++
      for (const button of buttons) {
        button.disabled = true
        if (button.textContent === right) button.classList.add('right')
      }
      if (!correct) chosen.classList.add('wrong')
      feedback.className = `feedback ${correct ? 'right' : 'wrong'}`
      feedback.innerHTML = `<strong>${correct ? L('Correct!', 'सही!') : L('Not quite.', 'ठीक नहीं।')}</strong> <span></span>`
      feedback.querySelector('span')!.textContent = correct ? explanation : `${L('Answer:', 'उत्तर:')} ${explanation}`
      hint.hidden = !item.show
      hint.textContent = L('Show me in the simulation', 'सिमुलेशन में दिखाएँ')
      next.hidden = false
      next.focus()
    }

    hint.addEventListener('click', () => {
      if (item.show) {
        host.show(item.show)
        if (next.hidden)
          feedback.textContent = L(
            'The simulation is now set to this question. Look at the picture and the numbers.',
            'सिमुलेशन अब इसी प्रश्न पर है। चित्र और संख्याएँ देखें।',
          )
        return
      }
      for (const button of shuffle(buttons.filter((b) => b.textContent !== right)).slice(0, 2)) button.disabled = true
      hint.hidden = true
      feedback.textContent = L('Two wrong answers are gone.', 'दो गलत उत्तर हटा दिए गए।')
    })
    next.addEventListener('click', () => {
      index++
      if (index < QUIZ_LENGTH) ask()
      else finish()
    })
    if (index > 0) root.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
  }

  function finish(): void {
    const passed = score >= QUIZ_PASS
    root.innerHTML = `
      <p class="learn-step">${L('Practice finished', 'अभ्यास पूरा हुआ')}</p>
      <h2 tabindex="-1">${L(`${score} of ${QUIZ_LENGTH} correct`, `${QUIZ_LENGTH} में से ${score} सही`)}</h2>
      <p>${
        passed
          ? L('Well done! You earned the practice star.', 'शाबाश! आपने अभ्यास का तारा पाया।')
          : L(`Get ${QUIZ_PASS} right to earn the star. Try the simulation, then come back.`, `तारे के लिए ${QUIZ_PASS} सही करें। सिमुलेशन आज़माएँ, फिर लौटें।`)
      }</p>
      <div class="learn-actions"><button type="button" class="primary">${L('Practise again', 'फिर अभ्यास करें')}</button></div>`
    root.querySelector('button')!.addEventListener('click', () => {
      index = score = 0
      ask()
    })
    root.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
    host.finished(score)
  }

  ask()
}
