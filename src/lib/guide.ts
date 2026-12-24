import { guides } from './guides'
import { L } from './i18n'

export interface GuideHost {
  show: (settings: string) => void
  finished: () => void
}

/** Walks through one simulation, step by step, inside `root`. */
export function startGuide(root: HTMLElement, id: string, host: GuideHost): void {
  const steps = guides[id]

  function step(index: number, moveFocus = true): void {
    const { set, ask, see } = steps[index]
    const last = index === steps.length - 1
    host.show(set)
    root.innerHTML = `
      <p class="learn-step">${L(`Step ${index + 1} of ${steps.length}`, `चरण ${index + 1} / ${steps.length}`)}</p>
      <h2 tabindex="-1"></h2>
      <p class="feedback" role="status"></p>
      <div class="learn-actions">
        <button type="button" data-do="see">${L('What should I see?', 'क्या दिखना चाहिए?')}</button>
        <button type="button" data-do="next" class="primary">${last ? L('Finish', 'पूरा करें') : L('Next step', 'अगला चरण')}</button>
      </div>`
    root.querySelector('h2')!.textContent = L(...ask)
    root.querySelector('[data-do=see]')!.addEventListener('click', (event) => {
      ;(event.currentTarget as HTMLElement).hidden = true
      root.querySelector('.feedback')!.textContent = L(...see)
    })
    root.querySelector('[data-do=next]')!.addEventListener('click', () => (last ? finish() : step(index + 1)))
    if (moveFocus) root.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
  }

  function finish(): void {
    root.innerHTML = `
      <p class="learn-step">${L('Guide finished', 'मार्गदर्शन पूरा हुआ')}</p>
      <h2 tabindex="-1">${L('Good work!', 'बहुत अच्छे!')}</h2>
      <p>${L('Now try the practice questions, or change the settings yourself.', 'अब अभ्यास के प्रश्न करें, या स्वयं सेटिंग्स बदलकर देखें।')}</p>
      <div class="learn-actions"><button type="button">${L('Start the guide again', 'मार्गदर्शन फिर शुरू करें')}</button></div>`
    root.querySelector('button')!.addEventListener('click', () => step(0))
    root.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
    host.finished()
  }

  step(0, false)
}
