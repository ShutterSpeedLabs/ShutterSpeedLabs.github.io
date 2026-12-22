import katex from 'katex'
import 'katex/dist/katex.min.css'

export function renderLatex(el: HTMLElement, latex: string): void {
  katex.render(latex, el, { throwOnError: false, displayMode: true })
}
