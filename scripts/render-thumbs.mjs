/* global document, Image */
// Photographs every simulation in both themes for the catalogue cards.
// Usage: npm run build && npm run preview, then: node scripts/render-thumbs.mjs [id ...]
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = process.env.BASE_URL ?? 'http://localhost:4173'
const ids = process.argv.length > 2 ? process.argv.slice(2) : readdirSync('src/sims')

// Settings that show a simulation at its best, written like a shared link.
const SETTINGS = {
  'angles-symmetry': 'angle=135',
  'cell-division': 'kind=meiosis&stage=3&pairs=3',
  'circuit-builder': 'mode=parallel',
  'coordinate-plane': 'm=1.5&b=-2',
  'data-distributions': 'v1=4&v2=7&v3=7&v4=9&v5=16',
  'dna-protein': 'base=T',
  'epidemic': 'day=30&vaccinated=20',
  'eye-prism': 'mode=prism',
  'flip-flops': 'pulses=10',
  'fourier-series': 'n=9',
  'function-transformer': 'base=sin&a=2.5&h=1&k=1',
  'geometry-transformations': 'angle=60&scale=1.5&dx=2&dy=2',
  'heating-curve': 'time=12',
  'graph-paths': 'step=10',
  'logic-gates': 'a=1&b=1',
  'molecular-viewer': 'molecule=ethene',
  'magnetic-current': 'view=motor',
  'mohrs-circle': 'angle=20',
  'natural-selection': 'generation=12',
  'ph-scale': 'ph=3',
  'organic-molecules': 'family=alcohol&carbons=4',
  'photoelectric-effect': 'frequency=13',
  'quadratic-explorer': 'a=0.5&b=-1&c=-4',
  'reactivity-series': 'mode=cell',
  'rectifier': 'circuit=bridge&capacitor=60',
  'root-locus': 'gain=8',
  'sampling': 'signal=14',
  'separating-mixtures': 'method=distil',
  'solids': 'solid=cylinder&a=3&h=7&open=35',
  'titration-lab': 'baseVol=30',
  'unit-circle': 'angle=50',
  'vibration': 'drive=1.8',
  'vectors-matrices': 'a=1.5&b=0.75&c=0.5&d=1.75',
}

const server = await chromium.launchServer({ channel: 'msedge' })
const browser = await chromium.connect(server.wsEndpoint())
const queue = ['dark', 'light'].flatMap((theme) => ids.map((id) => ({ theme, id })))
for (const theme of ['dark', 'light']) mkdirSync(`public/thumbs/${theme}`, { recursive: true })

async function worker() {
  const contexts = {}
  for (const theme of ['dark', 'light']) {
    contexts[theme] = await browser.newContext({ viewport: { width: 760, height: 475 }, colorScheme: theme })
  }
  const encoder = await contexts.dark.newPage()
  while (queue.length) {
    const { theme, id } = queue.shift()
    const page = await contexts[theme].newPage()
    await page.goto(`${BASE}/sims/${id}/?${SETTINGS[id] ?? ''}`)
    await page.addStyleTag({
      content: '.stage{position:fixed!important;inset:0;z-index:99;max-height:none!important;border:0!important;border-radius:0!important}',
    })
    await page.waitForTimeout(1300)
    const png = (await page.screenshot()).toString('base64')
    await page.close()
    // Edge can write WebP, which is far smaller than the PNG screenshot.
    const webp = await encoder.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 480
      canvas.height = 300
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(image, 0, 0, 480, 300)
      return canvas.toDataURL('image/webp', 0.86).split(',')[1]
    }, png)
    writeFileSync(`public/thumbs/${theme}/${id}.webp`, Buffer.from(webp, 'base64'))
  }
}

await Promise.all(Array.from({ length: 6 }, worker))
// Closing politely can take the browser half a minute; there is nothing left to save.
await server.kill()
console.log(`wrote ${ids.length * 2} thumbnails`)
process.exit(0)
