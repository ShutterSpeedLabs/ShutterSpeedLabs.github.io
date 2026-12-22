import { chromium } from '@playwright/test'
import { fileURLToPath, URL } from 'node:url'

const preview = process.argv[2] ?? 'brand/preview.html'
const out = process.argv[3] ?? 'brand/kautuhal-logo.png'
const previewUrl = new URL(`../${preview}`, import.meta.url).href
const outPath = fileURLToPath(new URL(`../${out}`, import.meta.url))

const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ viewport: { width: 1300, height: 720 }, deviceScaleFactor: 2 })
await page.goto(previewUrl)
const target = page.locator('svg, #logo').first()
await target.waitFor()
const box = await target.boundingBox()
await page.setViewportSize({ width: Math.ceil(box.width) + 40, height: Math.ceil(box.height) + 40 })
await target.screenshot({ path: outPath })
await browser.close()
console.log(`wrote ${outPath}`)
