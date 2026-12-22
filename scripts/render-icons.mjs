import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

const svg = readFileSync(fileURLToPath(new URL('../public/favicon.svg', import.meta.url)), 'utf8')
const outDir = fileURLToPath(new URL('../public/icons', import.meta.url))
mkdirSync(outDir, { recursive: true })

const icons = [
  { size: 16, name: 'favicon-16.png' },
  { size: 32, name: 'favicon-32.png' },
  { size: 48, name: 'favicon-48.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'icon-192.png' },
  { size: 512, name: 'icon-512.png' },
]

const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ deviceScaleFactor: 1 })
for (const { size, name } of icons) {
  await page.setViewportSize({ width: size, height: size })
  const sized = svg.replace('<svg ', `<svg width="${size}" height="${size}" `)
  await page.setContent(`<!doctype html><html><body style="margin:0"><div id="icon">${sized}</div></body></html>`)
  await page.locator('#icon svg').screenshot({ path: `${outDir}\\${name}` })
  console.log(`wrote icons/${name} (${size}x${size})`)
}
await browser.close()
