import { simCount, simTitle, subjectLabel, thumbnail } from './cards'
import { L, t } from './i18n'
import { sims, type SimMeta } from './registry'
import { bindSimFilter, simFilterHtml } from './sim-filter'

/** A list of simulations to tick. Call bindPicker() once it is in the document. */
export const pickerHtml = () => `
  ${simFilterHtml()}
  <p class="picker-bar">
    <span id="picked" role="status"></span>
    <button type="button" id="pick-shown">${L('Tick all shown', 'दिख रहे सभी चुनें')}</button>
    <button type="button" id="pick-none">${L('Clear', 'हटाएँ')}</button>
  </p>
  <div class="picker" tabindex="0" role="group" aria-label="${L('Simulations', 'सिमुलेशन')}">
    ${sims
      .map(
        (sim) => `
      <label class="tool-row ${sim.subject}">
        <input type="checkbox" value="${sim.id}" />
        ${thumbnail(sim)}
        <span><strong>${simTitle(sim)}</strong>${subjectLabel(sim.subject)} · ${t('home.grades')} ${sim.grades}</span>
      </label>`,
      )
      .join('')}
  </div>`

export function bindPicker(initial: SimMeta[], onChange: (chosen: SimMeta[]) => void): void {
  const rows = [...document.querySelectorAll<HTMLElement>('.picker .tool-row')]
  const boxes = rows.map((row) => row.querySelector<HTMLInputElement>('input')!)
  for (const box of boxes) box.checked = initial.some((sim) => sim.id === box.value)

  const changed = () => {
    const chosen = sims.filter((_, i) => boxes[i].checked)
    document.querySelector('#picked')!.textContent = `${L('Chosen:', 'चुने गए:')} ${simCount(chosen.length)}`
    onChange(chosen)
  }
  for (const box of boxes) box.addEventListener('change', changed)
  const tick = document.querySelector<HTMLButtonElement>('#pick-shown')!
  tick.addEventListener('click', () => {
    rows.forEach((row, i) => (boxes[i].checked ||= !row.hidden))
    changed()
  })
  document.querySelector('#pick-none')!.addEventListener('click', () => {
    for (const box of boxes) box.checked = false
    changed()
  })
  bindSimFilter(rows, (shown) => (tick.disabled = shown === 0))
  changed()
}
