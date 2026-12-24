/* global URL */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const DIST = process.argv[2] ?? 'dist'
// Every browser with offline support reads woff2, so the older font formats need not be saved.
const SKIP = /(^sw\.js|^sitemap\.xml|^robots\.txt|^\.htaccess|\.ttf|\.woff)$/

const files = {}
let bytes = 0
for (const file of readdirSync(DIST, { recursive: true }).map((name) => join(DIST, name)).sort()) {
  if (statSync(file).isDirectory()) continue
  const path = relative(DIST, file).replaceAll('\\', '/')
  if (SKIP.test(path)) continue
  const content = readFileSync(file)
  files[`/${path.replace(/(^|\/)index\.html$/, '$1')}`] = createHash('sha256').update(content).digest('hex').slice(0, 8)
  bytes += content.length
}

const worker = readFileSync(new URL('./offline-worker.js', import.meta.url), 'utf8')
const version = createHash('sha256').update(JSON.stringify(files)).update(worker).digest('hex').slice(0, 10)
const filled = worker.replace('__VERSION__', version).replace('{} /* __FILES__ */', JSON.stringify(files))
if (!filled.includes(version) || filled.includes('__FILES__ */')) throw new Error('offline-worker.js has lost its placeholders')
writeFileSync(join(DIST, 'sw.js'), filled)
console.log(`wrote sw.js: ${Object.keys(files).length} files, ${(bytes / 1e6).toFixed(1)} MB for offline use`)
