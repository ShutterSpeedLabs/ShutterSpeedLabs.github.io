import { L } from './i18n'

/** How much room, and how many marks, an answer deserves. */
export const answerSize = (answer: string) => (answer.length < 15 ? 1 : answer.length < 60 ? 2 : 3)

/** Ruled lines to write on. */
export const lines = (n: number) => '<span class="line"></span>'.repeat(n)

export const nameLines = () =>
  `<p class="ws-who"><span>${L('Name', 'नाम')}</span><span>${L('Class', 'कक्षा')}</span><span>${L('Date', 'दिनांक')}</span></p>`
