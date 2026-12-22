/* global document, window, localStorage */
import { chromium } from '@playwright/test'
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'

const BASE = 'http://localhost:4173'
const OUT = 'C:\\Users\\puran\\AppData\\Local\\Temp\\opencode\\kautuhal-shots'
mkdirSync(OUT, { recursive: true })

const sims = readdirSync('src/sims')
const pages = [
  { name: 'home', path: '/' },
  { name: 'browse', path: '/browse/' },
  { name: 'class-10', path: '/class/10/' },
  { name: 'subject-chemistry', path: '/subject/chemistry/' },
  { name: 'subject-math', path: '/subject/math/' },
  { name: 'topic-acids-bases', path: '/topic/acids-bases/' },
  { name: 'teachers', path: '/teachers/' },
  ...sims.map((id) => ({ name: `sim-${id}`, path: `/sims/${id}/` })),
]

const browser = await chromium.launch({ channel: 'msedge' })
const results = []

async function shoot(context, mode, list) {
  const page = await context.newPage()
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  for (const { name, path } of list) {
    const before = errors.length
    await page.goto(BASE + path, { waitUntil: 'load', timeout: 20000 })
    await page.waitForTimeout(350)
    const metrics = await page.evaluate(() => {
      const bad = []
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect()
        if (r.width > 0 && r.right > window.innerWidth + 2) {
          bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} right=${Math.round(r.right)}`)
          if (bad.length >= 4) break
        }
      }
      return {
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        badRight: bad,
        canvasOk: (() => {
          const c = document.querySelector('canvas')
          return c ? c.width > 0 && c.toDataURL().length > 3000 : null
        })(),
      }
    })
    await page.screenshot({ path: `${OUT}\\${mode}-${name}.png` })
    const pageErrors = errors.slice(before)
    results.push({ mode, name, ...metrics, errors: pageErrors })
    console.log(`${mode} ${name}: overflow=${metrics.overflowX} canvas=${metrics.canvasOk} errors=${pageErrors.length}`)
  }
  await page.close()
}

const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } })
await shoot(desktop, 'desktop', pages)

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
})
await shoot(mobile, 'mobile', pages)

const hindi = await browser.newContext({ viewport: { width: 1280, height: 800 } })
await hindi.addInitScript(() => localStorage.setItem('k12.locale', 'hi'))
await shoot(hindi, 'hindi', [
  { name: 'home', path: '/' },
  { name: 'teachers', path: '/teachers/' },
  { name: 'sim-ph-scale', path: '/sims/ph-scale/' },
  { name: 'sim-balancing-equations', path: '/sims/balancing-equations/' },
])

await browser.close()
writeFileSync(`${OUT}\\summary.json`, JSON.stringify(results, null, 2))
const failures = results.filter((r) => r.overflowX || r.badRight.length || r.errors.length || r.canvasOk === false)
console.log(`\nTOTAL ${results.length} shots, failures: ${failures.length}`)
for (const f of failures) console.log(JSON.stringify(f))
