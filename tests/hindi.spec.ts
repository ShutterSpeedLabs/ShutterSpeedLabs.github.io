import { expect, test } from '@playwright/test'
import { sims } from '../src/lib/registry'
import { openSim } from './helpers'

/** Written the same way in Hindi textbooks: units, formulas, function and gate names, scientific short forms. */
const SAME_IN_HINDI =
  /^(sin|cos|det|AND|NOT|NAND|NOR|XOR|XNOR|DNA|ATP|EMF|RLC|max|mol|kPa|rad|mWb|NaCl|nRT|RLC|PID|Kautuhal|rpm|kHz|GPa|MPa|WhatsApp|Excel|English|CBSE|RGB|USA|JEE|CLK|VCE|Vin|Vout|Rin|kbit|tan|HCl|NaOH|CaCl|mmHg|mmol|mosm|ADH|RNA|[AUGC]{3})$/

const englishWords = (texts: string[]) => [
  ...new Set(texts.flatMap((text) => (text.match(/[A-Za-z]{3,}/g) ?? []).filter((word) => !SAME_IN_HINDI.test(word)))),
]

/** Tries every dropdown option, both ends of every slider and every button, and collects all text. */
async function everyText(): Promise<{ texts: string[]; cut: string[] }> {
  const texts = new Set<string>()
  const cut = new Set<string>()
  const look = async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    for (const { text, overflow } of window.__frame.texts) {
      texts.add(text)
      if (overflow > 2) cut.add(text)
    }
    const box = document.querySelector('.equation')!
    if (box.scrollWidth > box.clientWidth + 1) cut.add(`formula box: ${box.querySelector('annotation')?.textContent}`)
    for (const tex of document.querySelectorAll('.equation annotation'))
      for (const [, text] of tex.textContent!.matchAll(/\\text\{([^}]*)\}/g)) texts.add(text)
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, (node) =>
      node.parentElement!.closest('.equation, script, style, code') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    )
    while (walker.nextNode()) texts.add(walker.currentNode.textContent!)
    for (const el of document.querySelectorAll('[aria-label]')) texts.add(el.getAttribute('aria-label')!)
    for (const el of document.querySelectorAll<HTMLInputElement>('[placeholder]')) texts.add(el.placeholder)
  }
  const set = async (el: HTMLInputElement | HTMLSelectElement, value: string) => {
    el.value = value
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
    await look()
  }
  texts.add(document.title)
  await look()
  for (const select of document.querySelectorAll<HTMLSelectElement>('.controls select'))
    for (const { value } of [...select.options]) await set(select, value)
  for (const slider of document.querySelectorAll<HTMLInputElement>('.controls input[type=range]')) {
    const { value } = slider
    for (const next of [slider.min, slider.max, value]) await set(slider, next)
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('.actions button')) {
    button.click()
    await look()
  }
  return { texts: [...texts], cut: [...cut] }
}

test.describe('Hindi mode', () => {
  for (const { id } of sims) {
    test(`${id} is fully in Hindi and fits a phone`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 800 })
      await openSim(page, id, '?lang=hi')
      await expect(page.locator('.equation .katex')).toBeVisible()
      const { texts, cut } = await page.evaluate(everyText)
      expect(englishWords(texts)).toEqual([])
      expect(cut).toEqual([])
    })
  }

  for (const path of ['/', '/browse/', '/class/8/', '/subject/physics/', '/topic/algebra/', '/teachers/', '/teachers/#circuit-builder', '/teachers/test/', '/teachers/test/#s=circuit-builder&n=5', '/teachers/homework/', '/homework/#s=circuit-builder&do=gpc', '/progress/', '/subject/engineering/', '/learn/#india/Engineering', '/learn/#india/10', '/learn/#india/12', '/teachers/#optics-bench/plan']) {
    test(`page ${path} is in Hindi`, async ({ page }) => {
      await page.goto(path.replace(/(#.*)?$/, '?lang=hi$1'))
      await expect(page.locator('main')).toBeVisible()
      const texts = await page.evaluate(() => {
        // American and British courses keep their official names.
        for (const table of document.querySelectorAll('.ws table')) table.remove()
        return [document.body.innerText, document.title]
      })
      // Addresses are printed on worksheets.
      expect(englishWords(texts.map((text) => text.replace(/\S+\/\S*/g, '')))).toEqual([])
    })
  }
})
