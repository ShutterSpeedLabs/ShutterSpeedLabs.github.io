import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { maskValues } from '../src/lib/mask'
import { plans } from '../src/lib/plans'
import { quiz } from '../src/lib/quiz'
import { sims } from '../src/lib/registry'
import { KINDS, LENGTHS, makePaper } from '../src/lib/test-paper'
import { worksheets } from '../src/lib/worksheets'
import { worksheetsHi } from '../src/lib/worksheets-hi'
import { canvasText, latestFrame, openSim } from './helpers'

const code = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64url')

/** Answers all practice questions, the first `right` of them correctly. */
async function practise(page: Page, id: string, right: number): Promise<void> {
  await page.click('[data-learn=practice]')
  for (let i = 0; i < 5; i++) {
    await page.locator('#learn-practice .options').getByRole('button', { name: quiz[id][i].en[i < right ? 0 : 1], exact: true }).click()
    await page.click('#learn-practice [data-do=next]')
  }
}

test('homework goes from the teacher to a student and back', async ({ page, context, browser }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/teachers/homework/')
  await expect(page.locator('#ready')).toBeHidden()
  await page.fill('#ws-search', 'ohm resistor battery')
  await page.fill('#ws-search', 'circuit builder')
  await page.click('#pick-shown')
  await page.check('[name=task][value=guide]')
  await page.fill('#title', 'Friday <b>work</b> & more')
  await expect(page.locator('#big-qr svg')).toBeVisible()
  await page.click('[data-send=copy]')
  const link = await page.evaluate(() => navigator.clipboard.readText())

  // The student, on another device.
  const other = await browser.newContext()
  const student = await other.newPage()
  await student.goto(link)
  await expect(student.locator('h1')).toHaveText('Friday <b>work</b> & more')
  await student.click('.tool-row')
  await expect(student.locator('.hw-tasks .task')).toHaveCount(2)
  await practise(student, 'circuit-builder', 3)
  await student.click('#learn-practice .learn-actions button')
  await practise(student, 'circuit-builder', 5)
  await expect(student.locator('.hw-tasks .done')).toHaveText('Practice')
  await student.click('.crumb')
  await expect(student.locator('.tasks .done')).toHaveText('Practice 5/5')
  await expect(student.locator('#send-form')).toContainText('1 of 2 parts')

  // Nothing is sent without a name.
  await student.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: (text: string) => Promise.resolve((document.title = text)) } }))
  await student.click('[data-send=copy]')
  await expect(student).not.toHaveTitle(/#r=/)
  await student.fill('#student', '=Asha "A" <i>')
  await student.click('[data-send=copy]')
  await expect(student).toHaveTitle(/#r=/)
  const result = await student.title()
  await other.close()

  // Back at the teacher.
  await page.goto(result)
  await expect(page.locator('h1')).toHaveText('=Asha "A" <i>')
  await expect(page.locator('.result-total')).toContainText('5 / 6')
  await expect(page.locator('.data')).toContainText('first try 3, 2 tries')
  await expect(page.locator('.data')).toContainText('not done')
  await page.click('#save')
  await expect(page.locator('#save')).toBeDisabled()
  await page.click('text=Open class list')
  await expect(page.locator('#results tbody tr')).toHaveCount(1)
  await expect(page.locator('#results')).toContainText('=Asha "A" <i>')

  const download = page.waitForEvent('download')
  await page.click('#csv')
  const file = test.info().outputPath('results.csv')
  await (await download).saveAs(file)
  const csv = readFileSync(file, 'utf8')
  expect(csv).toContain(`"'=Asha ""A"" <i>"`)
  expect(csv.split('\r\n')).toHaveLength(2)

  page.on('dialog', (dialog) => void dialog.accept())
  await page.click('[data-remove]')
  await expect(page.locator('#results tbody tr')).toHaveCount(0)
})

test('a newer result from the same student replaces the old one', async ({ page }) => {
  for (const best of [2, 5]) {
    await page.goto('/homework/')
    await page.goto(`/homework/#r=${code([1, 'Test', 'Ravi', '2026-12-24', 'p', [['ph-scale', 0, 0, 1, 2, best]]])}`)
    await page.click('#save')
  }
  await page.goto('/teachers/homework/')
  await expect(page.locator('#results tbody tr')).toHaveCount(1)
  await expect(page.locator('#results tbody')).toContainText('5/5')
})

test('broken or harmful links are handled', async ({ page }) => {
  let alerted = false
  page.on('dialog', (dialog) => {
    alerted = true
    void dialog.dismiss()
  })
  const evil = '<img src=x onerror=alert(1)>'
  const row = ['ph-scale', 0, 0, 1, 2, 3]
  const open = async (hash: string) => {
    await page.goto('about:blank')
    await page.goto(`/homework/${hash}`)
    await expect(page.locator('main h1')).toBeVisible()
  }
  await open(`#s=ph-scale&do=p&t=${encodeURIComponent(evil)}`)
  await expect(page.locator('h1')).toHaveText(evil)
  await open(`#r=${code([1, evil, evil, '2026-12-24', 'p', [row]])}`)
  await expect(page.locator('h1')).toHaveText(evil)
  await page.click('#save')
  await page.goto('/teachers/homework/')
  await expect(page.locator('#results h3')).toHaveText(evil)
  expect(await page.locator('main img[src=x]').count()).toBe(0)

  for (const bad of ['#r=abc', `#r=${code([2, 'a', 'b', '2026-12-24', 'p', [row]])}`, `#r=${code([1, 'a', 'b', evil, 'p', [row]])}`, `#r=${code([1, 'a', 'b', '2026-12-24', 'p', [['nope', 1]]])}`, '#s=nope&do=p', '#s=ph-scale&do=x']) {
    await open(bad)
    await expect(page.locator('main')).toContainText('This link is not complete')
  }
  // Scores beyond the possible are cut down to the possible.
  await open(`#r=${code([1, 'a', 'b', '2026-12-24', 'p', [['ph-scale', 0, 0, 1, 99, 99]]])}`)
  await expect(page.locator('.result-total')).toContainText('5 / 5')
  expect(alerted).toBe(false)
})

test('progress outside the homework does not count for it', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('k12.progress', '{"ph-scale":{"guide":true,"quiz":5,"challenge":true}}'))
  await page.goto('/homework/#s=ph-scale&do=gpc&t=x')
  await expect(page.locator('.task')).toHaveCount(3)
  await expect(page.locator('.task.done')).toHaveCount(0)
})

test('test papers have the right length, no repeats and correct answers', () => {
  const [one, three] = [sims.slice(0, 1), sims.slice(10, 13)]
  for (const [sheets, hindi] of [[worksheets, false], [worksheetsHi, true]] as const) {
    for (const chosen of [one, three, sims]) {
      for (const kind of KINDS) {
        for (const count of LENGTHS) {
          const paper = makePaper(chosen, count, kind, count * 7, sheets, hindi)
          const all = [...paper.choose, ...paper.write].map(({ sim, question }) => `${sim.id} ${question}`)
          expect(new Set(all).size).toBe(all.length)
          expect(all.length).toBeLessThanOrEqual(count)
          if (chosen === sims) {
            expect(all.length).toBe(count)
            expect(paper.choose.length).toBe(kind === 'write' ? 0 : kind === 'choose' ? count : Math.ceil(count / 2))
          }
          for (const { sim, question, options, right } of paper.choose) {
            const q = sheets[sim.id].questions.findIndex(([text]) => text === question)
            const item = quiz[sim.id].find((entry) => entry.q === q)!
            expect(options[right]).toBe(((hindi && item.hi) || item.en)[0])
          }
        }
      }
    }
  }
  expect(makePaper(three, 10, 'mix', 5, worksheets, false)).toEqual(makePaper(three, 10, 'mix', 5, worksheets, false))
  expect(makePaper(three, 10, 'mix', 5, worksheets, false)).not.toEqual(makePaper(three, 10, 'mix', 6, worksheets, false))
})

test('a test paper can be made, reopened and printed with its key', async ({ page }) => {
  await page.goto('/teachers/test/')
  await expect(page.locator('#paper')).toContainText('Tick at least one topic')
  await page.check('.picker input[value=ph-scale]')
  await page.check('.picker input[value=gas-laws]')
  await page.selectOption('#count', '10')
  await page.fill('#title', 'Unit <test>')
  await expect(page.locator('.ws h1')).toHaveText('Unit <test>')
  await expect(page.locator('.questions > li')).toHaveCount(10)
  await expect(page.locator('.answer')).toHaveCount(0)
  const before = await page.locator('.questions').allTextContents()

  await page.reload()
  await expect(page.locator('.ws h1')).toHaveText('Unit <test>')
  expect(await page.locator('.questions').allTextContents()).toEqual(before)
  await page.click('[data-copy=answers]')
  await expect(page.locator('.answer')).toHaveCount(10)
  await page.click('[data-copy=""]')
  await page.click('#again')
  expect(await page.locator('.questions').allTextContents()).not.toEqual(before)

  await page.selectOption('#count', '40')
  await expect(page.locator('.notice')).toContainText('only')
  await page.emulateMedia({ media: 'print' })
  for (const part of ['.site-header', '.picker', '.sheet-bar', '.notice']) await expect(page.locator(part)).toBeHidden()
  await expect(page.locator('.ws')).toBeVisible()
})

test('hiding values keeps axis numbers and settings', () => {
  const settings = [10, 6]
  for (const [text, hidden] of [
    ['I = 0.30 A', 'I = ? A'],
    ['R₁ = 10 Ω', 'R₁ = 10 Ω'],
    ['95.5% of 2πr', '?% of 2πr'],
    ['mean 9.4', 'mean ?'],
    ['N ≈ 6.02×10²³', 'N ≈ ?'],
    ['x = −2.5', 'x = ?'],
    ['12', '12'],
    ['0.5', '0.5'],
    ['H₂O', 'H₂O'],
  ])
    expect(maskValues(text, settings), text).toBe(hidden)
})

test('classroom tools: hide values, pen and timer', async ({ page }) => {
  await openSim(page, 'circuit-builder')
  await expect(page.locator('.board')).toHaveCount(0)
  await page.click('#projector')
  await expect(page.locator('.board')).toBeVisible()

  await page.click('[data-tool=hide]')
  let text = canvasText(await latestFrame(page))
  expect(text).toContain('I = ? A')
  expect(text).toContain('R₁ = 10 Ω')
  await expect(page.locator('.equation > *').first()).toHaveCSS('filter', /blur/)
  await page.click('[data-tool=hide]')
  text = canvasText(await latestFrame(page))
  expect(text).toContain('I = 0.30 A')

  const inked = () =>
    page.evaluate(() => {
      const ink = document.querySelector<HTMLCanvasElement>('.ink')!
      return ink.getContext('2d')!.getImageData(0, 0, ink.width, ink.height).data.some((value) => value > 0)
    })
  await page.click('[data-tool=pen]')
  const box = (await page.locator('.ink').boundingBox())!
  await page.mouse.move(box.x + 60, box.y + 60)
  await page.mouse.down()
  await page.mouse.move(box.x + 200, box.y + 160, { steps: 5 })
  await page.mouse.up()
  expect(await inked()).toBe(true)
  await page.click('[data-tool=undo]')
  expect(await inked()).toBe(false)

  await page.clock.install()
  await page.click('[data-minutes="1"]')
  await expect(page.locator('.timer strong')).toHaveText('1:00')
  await page.clock.runFor(31_000)
  await expect(page.locator('.timer strong')).toHaveText('0:29')
  await page.clock.runFor(30_000)
  await expect(page.locator('.timer strong')).toHaveText("Time's up!")

  // Leaving fullscreen puts everything back.
  await page.click('[data-tool=hide]')
  await page.click('#projector')
  await expect(page.locator('.board')).toBeHidden()
  await expect(page.locator('html')).not.toHaveAttribute('data-values-hidden')
})

test('every simulation has a lesson plan in both languages, on one page', async ({ page }) => {
  for (const { id } of sims) {
    expect(plans[id]?.mistakes.length, id).toBe(2)
    for (const [, hindi] of [plans[id].open, ...plans[id].mistakes.flatMap(({ wrong, right }) => [wrong, right])]) expect(hindi, id).toMatch(/[\u0900-\u097f]/)
  }
  await page.emulateMedia({ media: 'print' })
  // Between the margins: the width of A4, the narrower paper, and the height of US Letter, the shorter one.
  await page.setViewportSize({ width: 688, height: 957 })
  for (const lang of ['en', 'hi']) {
    await page.goto(`/teachers/?lang=${lang}#unit-circle/plan`)
    await expect(page.locator('.plan-part')).toHaveCount(5)
    const tooLong = await page.evaluate(async (ids) => {
      const long: string[] = []
      for (const id of ids) {
        location.hash = `${id}/plan`
        await new Promise((done) => setTimeout(done))
        const height = document.querySelector<HTMLElement>('.ws')!.offsetHeight
        if (height > 957) long.push(`${id} ${height}`)
      }
      return long
    }, sims.map((sim) => sim.id))
    expect(tooLong, lang).toEqual([])
  }
})

test('a lesson plan leads to homework with its simulation chosen', async ({ page }) => {
  await page.goto('/teachers/#ph-scale/plan')
  await page.click('text=share it as a link')
  await expect(page.locator('#summary')).toHaveText('pH Scale')
})
