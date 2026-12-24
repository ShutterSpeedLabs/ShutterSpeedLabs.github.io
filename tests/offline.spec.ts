import { expect, test, type Page } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join } from 'node:path'

test.use({ serviceWorkers: 'allow' })
// Saving takes 5 seconds, or a minute when the computer is busy with other tests.
test.describe.configure({ timeout: 150_000 })

const saved = (page: Page) => expect(page.locator('html')).toHaveAttribute('data-offline', 'ready', { timeout: 90_000 })
const savedPaths = (page: Page) =>
  page.evaluate(async () => {
    const names = (await caches.keys()).filter((name) => name.startsWith('kautuhal-'))
    const cache = await caches.open(names[0])
    return { names, paths: (await cache.keys()).map((request) => new URL(request.url).pathname) }
  })

test('after one visit the whole site works without internet', async ({ page, context }) => {
  await page.goto('/')
  await saved(page)
  await expect(page.locator('.offline-state')).toContainText('works without internet')
  await context.setOffline(true)

  // A simulation never opened before, with its guide and practice.
  await page.goto('/sims/gas-laws/?pressure=200')
  await expect(page.locator('.equation')).toContainText('12.5')
  await page.click('[data-learn=practice]')
  await expect(page.locator('#learn-practice .options button')).toHaveCount(4)
  // The one with 3D graphics, and pages with and without the last slash.
  await page.goto('/sims/solar-system')
  await expect(page.locator('.equation .katex')).toBeVisible()
  await page.goto('/teachers/?lang=hi#ph-scale/plan')
  await expect(page.locator('.plan-part')).toHaveCount(5)
  await page.goto('/teachers/homework/#s=ph-scale')
  await expect(page.locator('#big-qr svg')).toBeVisible()
  await page.goto('/learn/index.html')
  expect(await page.locator('.path img').first().evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBe(480)
  await page.goto('/no/such/page/')
  await expect(page.locator('h1')).toHaveText('No internet')
})

/* A new version of the site */

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp' }

/** Serves a folder like a web host does, and remembers what was asked for. */
function host(): { server: Server; use: (dir: string) => void; asked: string[]; broken: (path: string | null) => void } {
  let dir = ''
  let fail: string | null = null
  const asked: string[] = []
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url!, 'http://x').pathname)
    asked.push(path)
    let file = join(dir, path)
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
    if (path === fail || !existsSync(file)) return void response.writeHead(404).end()
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file))
  })
  return { server, use: (next) => (dir = next), asked, broken: (path) => (fail = path) }
}

test('a new version replaces the old one, and only the changes are downloaded', async ({ page, context }) => {
  const [old, next] = ['old', 'new'].map((name) => test.info().outputPath(name))
  for (const dir of [old, next]) cpSync('dist', dir, { recursive: true })
  const changed = join(next, 'learn', 'index.html')
  writeFileSync(changed, readFileSync(changed, 'utf8').replace('</head>', '<meta name="edition" content="2"></head>'))
  writeFileSync(join(next, 'assets', 'extra.js'), '// a file that did not exist before')
  for (const dir of [old, next]) execFileSync('node', ['scripts/build-offline.mjs', dir])

  const site = host()
  await new Promise<void>((done) => site.server.listen(0, done))
  const url = `http://localhost:${(site.server.address() as AddressInfo).port}`
  try {
    site.use(old)
    await page.goto(`${url}/progress/`)
    await saved(page)
    const before = await savedPaths(page)
    expect(before.names).toHaveLength(1)

    // While part of the new version cannot be downloaded, everything old keeps working.
    site.use(next)
    site.broken('/assets/extra.js')
    site.asked.length = 0
    await page.goto(`${url}/progress/`)
    await expect.poll(() => site.asked.includes('/assets/extra.js'), { timeout: 60_000 }).toBe(true)
    await page.waitForTimeout(500)
    await context.setOffline(true)
    await page.goto(`${url}/learn/`)
    await expect(page.locator('.path').first()).toBeVisible()
    await expect(page.locator('meta[name=edition]')).toHaveCount(0)

    // Now it can.
    await context.setOffline(false)
    site.broken(null)
    site.asked.length = 0
    await page.goto(`${url}/progress/`)
    await saved(page)
    const after = await savedPaths(page)
    expect(after.names).toHaveLength(1)
    expect(after.names).not.toEqual(before.names)
    expect(after.paths).toContain('/assets/extra.js')
    // The pictures did not change, so none was downloaded again.
    expect(site.asked.filter((path) => path.startsWith('/thumbs/'))).toEqual([])
    await context.setOffline(true)
    await page.goto(`${url}/learn/`)
    await expect(page.locator('meta[name=edition]')).toHaveCount(1)
  } finally {
    site.server.closeAllConnections()
    site.server.close()
  }
})
