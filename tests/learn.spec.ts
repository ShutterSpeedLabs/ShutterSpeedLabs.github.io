import { expect, test, type Page } from '@playwright/test'
import { guides } from '../src/lib/guides'
import { quiz } from '../src/lib/quiz'
import { sims } from '../src/lib/registry'
import { worksheets } from '../src/lib/worksheets'
import { latestFrame, openSim, press, setControls } from './helpers'

const stars = (page: Page) => page.locator('.sim-stars .stars')

/** Answers the question on screen, rightly or wrongly. */
async function answer(page: Page, id: string, index: number, correct: boolean): Promise<void> {
  const [right, wrong] = quiz[id][index].en
  await page.locator('#learn-practice .options').getByRole('button', { name: correct ? right : wrong, exact: true }).click()
}

test('every simulation has practice and a guide that fit it', () => {
  for (const { id } of sims) {
    expect(quiz[id]?.length, id).toBe(5)
    expect(guides[id]?.length, id).toBe(3)
    for (const { q, en, hi } of quiz[id]) {
      expect(worksheets[id].questions[q], `${id} question ${q}`).toBeTruthy()
      for (const options of [en, hi ?? en]) expect(new Set(options).size, `${id} question ${q}`).toBe(4)
      // Options with words need a Hindi version.
      if (!hi) expect(en.join(' ').replace(/rad|mol|rpm|kHz|MPa|kPa|tan|sin|cos|N?AND|X?OR|NOT/g, ''), `${id} question ${q}`).not.toMatch(/[A-Za-z]{3,}/)
    }
  }
})

test.describe('Practice', () => {
  test('marks answers, explains them and gives a star for 4 of 5', async ({ page }) => {
    await openSim(page, 'ratio-percent')
    await page.click('[data-learn=practice]')
    const panel = page.locator('#learn-practice')
    await answer(page, 'ratio-percent', 0, false)
    await expect(panel.locator('.wrong').first()).toBeVisible()
    await expect(panel.locator('.options .right')).toHaveText(quiz['ratio-percent'][0].en[0])
    await expect(panel.locator('.feedback')).toContainText('Answer:')
    for (let i = 1; i < 5; i++) {
      await page.click('#learn-practice [data-do=next]')
      await answer(page, 'ratio-percent', i, true)
      await expect(panel.locator('.feedback')).toContainText('Correct!')
    }
    await page.click('#learn-practice [data-do=next]')
    await expect(panel).toContainText('4 of 5 correct')
    await expect(stars(page)).toHaveAttribute('aria-label', '1 of 3 stars')
    await page.reload()
    await expect(stars(page)).toHaveAttribute('aria-label', '1 of 3 stars')
  })

  test('3 of 5 gives no star', async ({ page }) => {
    await openSim(page, 'gas-laws')
    await page.click('[data-learn=practice]')
    for (let i = 0; i < 5; i++) {
      await answer(page, 'gas-laws', i, i > 1)
      await page.click('#learn-practice [data-do=next]')
    }
    await expect(page.locator('#learn-practice')).toContainText('3 of 5 correct')
    await expect(stars(page)).toHaveCount(0)
  })

  test('a hint sets the simulation to the question', async ({ page }) => {
    await openSim(page, 'unit-circle')
    await setControls(page, { angle: 200 })
    await page.click('[data-learn=practice]')
    await answer(page, 'unit-circle', 0, true)
    await page.click('#learn-practice [data-do=next]')
    await page.click('#learn-practice [data-do=hint]')
    await expect(page.locator('#ctl-angle')).toHaveValue('30')
  })
})

test('the guide sets each step, tells what to see and ends with a star', async ({ page }) => {
  await openSim(page, 'circuit-builder')
  await setControls(page, { r1: 3 })
  await page.click('[data-learn=guide]')
  const panel = page.locator('#learn-guide')
  await expect(page.locator('#ctl-r1')).toHaveValue('10')
  await page.click('#learn-guide [data-do=see]')
  await expect(panel.locator('.feedback')).toHaveText(guides['circuit-builder'][0].see[0])
  await page.click('#learn-guide [data-do=next]')
  await expect(page.locator('#ctl-mode')).toHaveValue('parallel')
  // Looking at the controls and coming back keeps the step.
  await page.click('[data-learn=""]')
  await expect(panel).toBeHidden()
  await page.click('[data-learn=guide]')
  await expect(panel).toContainText('Step 2 of 3')
  await page.click('#learn-guide [data-do=next]')
  await page.click('#learn-guide [data-do=next]')
  await expect(stars(page)).toHaveAttribute('aria-label', '1 of 3 stars')
})

test('the challenge star is earned, not given', async ({ page }) => {
  await openSim(page, 'balance-equations')
  await press(page, 'Challenge mode')
  // New targets may land on the current setting. That must not count.
  for (let i = 0; i < 12; i++) await press(page, 'New target')
  await expect(stars(page)).toHaveCount(0)
  for (let x = 0; x <= 8; x++) await setControls(page, { x })
  await expect(stars(page)).toHaveAttribute('aria-label', '1 of 3 stars')
  await expect(page.locator('.toast')).toContainText('Challenge done')
})

test('an almost balanced equation does not win', async ({ page }) => {
  const balanced: Record<string, number[]> = { methane: [1, 2, 1, 2], propane: [1, 5, 3, 4], ethane: [2, 7, 4, 6], photosynthesis: [6, 6, 1, 6] }
  await openSim(page, 'balancing-equations')
  await press(page, 'Challenge mode')
  const [c1, c2, c3, c4] = balanced[await page.locator('#ctl-reaction').inputValue()]
  await setControls(page, { c1, c2, c3, c4: c4 - 1 })
  await expect(stars(page)).toHaveCount(0)
  await setControls(page, { c4 })
  await expect(stars(page)).toHaveCount(1)
})

test('gas passing the target does not win, stopping there does', async ({ page }) => {
  await openSim(page, 'electrolysis-water')
  await press(page, 'Challenge mode')
  await setControls(page, { voltage: 12 })
  // Up past the target and far beyond it, noting the best score on the way.
  const best = await page.evaluate(
    () =>
      new Promise<number>((done) => {
        const output = document.querySelector('.score output')!
        let top = 0
        new MutationObserver((_, observer) => {
          const score = Number(output.textContent)
          top = Math.max(top, score)
          if (score || top < 50) return
          observer.disconnect()
          done(top)
        }).observe(output, { childList: true, characterData: true, subtree: true })
        document.querySelector<HTMLButtonElement>('.actions button.primary')!.click()
      }),
  )
  expect(best).toBeGreaterThan(89)
  await expect(stars(page)).toHaveCount(0)

  await press(page, 'Reset')
  await press(page, 'Challenge mode')
  await setControls(page, { voltage: 6 })
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const run = document.querySelector<HTMLButtonElement>('.actions button.primary')!
        const output = document.querySelector('.score output')!
        run.click()
        new MutationObserver((_, observer) => {
          if (Number(output.textContent) < 94) return
          observer.disconnect()
          run.click()
          done()
        }).observe(output, { childList: true, characterData: true, subtree: true })
      }),
  )
  await expect(stars(page)).toHaveCount(1)
})

test('the skater wins with the right start height', async ({ page }) => {
  await openSim(page, 'energy-skate-park')
  await press(page, 'Challenge mode')
  const target = Number((await latestFrame(page)).texts.find((text) => text.text.startsWith('Target v'))!.text.match(/[\d.]+/)![0])
  await setControls(page, { startHeight: Math.round((target ** 2 / 19.6) * 2) / 2 })
  await expect(stars(page)).toHaveCount(1, { timeout: 10000 })
})

test('My progress adds up the stars and can be cleared', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('k12.progress', '{"unit-circle":{"guide":true,"quiz":5,"challenge":true},"ph-scale":{"quiz":4}}')
      sessionStorage.setItem('seeded', '1')
    }
  })
  await page.goto('/progress/')
  await expect(page.locator('.total')).toContainText('4')
  await expect(page.locator('.tool-row')).toHaveCount(2)
  await page.goto('/')
  await expect(page.locator('a.card[href="/sims/ph-scale/"] .stars')).toHaveAttribute('aria-label', '1 of 3 stars')
  await page.goto('/progress/')
  page.on('dialog', (dialog) => void dialog.accept())
  await page.click('#clear')
  await expect(page.locator('.total')).toContainText('0')
})

test('damaged saved progress does not break the pages', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('k12.progress', '{oops'))
  await openSim(page, 'shapes')
  await expect(page.locator('.equation .katex')).toBeVisible()
  await page.goto('/progress/')
  await expect(page.locator('.total')).toContainText('0')
})

test('every simulation is on a learning path in all three curricula', async ({ page }) => {
  await page.goto('/learn/')
  for (const country of ['india', 'us', 'uk']) {
    await page.selectOption('#country', country)
    const onPath = await page.evaluate(() => {
      const stage = document.querySelector<HTMLSelectElement>('#stage')!
      return [...stage.options].map(({ value }) => value).flatMap((value) => {
        stage.value = value
        stage.dispatchEvent(new Event('change'))
        return [...document.querySelectorAll('.path a')].map((link) => link.getAttribute('href'))
      })
    })
    expect(sims.filter(({ href }) => !onPath.includes(href)).map(({ id }) => id), country).toEqual([])
  }
})

test('My class shows the next step and remembers the class', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('k12.progress', '{"coordinate-plane":{"guide":true,"quiz":5,"challenge":true}}'))
  await page.goto('/learn/')
  await page.selectOption('#country', 'india')
  await page.selectOption('#stage', '10')
  const maths = page.locator('.path').first()
  await expect(maths.locator('li').first()).toContainText('Coordinate Plane')
  await expect(maths.locator('[aria-current=step]')).toContainText('Circle & Pi')
  await page.goto('/')
  await page.goto('/learn/')
  await expect(page.locator('#stage')).toHaveValue('10')
  await page.selectOption('#country', 'uk')
  await expect(page.locator('#stage')).toHaveValue('KS1')
  await expect(page.locator('.path li').first()).toContainText('Geometry')
})
