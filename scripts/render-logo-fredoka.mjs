import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

const svg = readFileSync(fileURLToPath(new URL('../brand/kautuhal-logo-v3.svg', import.meta.url)), 'utf8').replace(
  `font-family="'Segoe UI', system-ui, sans-serif" font-size="104" font-weight="700"`,
  `font-family="Fredoka" font-size="104" font-weight="600"`,
)
const font = readFileSync(
  fileURLToPath(new URL('../node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2', import.meta.url)),
).toString('base64')
const out = fileURLToPath(new URL('../brand/kautuhal-logo-v3-fredoka.png', import.meta.url))

const html = `<!doctype html><html><head><style>
@font-face { font-family: 'Fredoka'; font-style: normal; font-weight: 600; src: url(data:font/woff2;base64,${font}) format('woff2'); }
html, body { margin: 0; background: #0b0f14; }
svg { display: block; width: 1200px; height: 600px; }
</style></head><body>${svg}</body></html>`

const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ viewport: { width: 1240, height: 640 }, deviceScaleFactor: 2 })
await page.setContent(html)
await page.evaluate(() => globalThis.document.fonts.ready)
await page.locator('svg').screenshot({ path: out })
await browser.close()
console.log(`wrote ${out}`)
