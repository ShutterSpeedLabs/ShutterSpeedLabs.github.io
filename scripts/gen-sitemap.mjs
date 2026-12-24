import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const SITE = 'https://shutterspeedlabs.github.io'
const sims = readdirSync('src/sims')
const registry = readFileSync('src/lib/registry.ts', 'utf8')
const topics = [...new Set([...registry.matchAll(/topic: '([\w-]+)'/g)].map((m) => m[1]))]
const urls = [
  '/',
  '/teachers/',
  '/browse/',
  '/learn/',
  '/progress/',
  '/teachers/homework/',
  '/teachers/test/',
  ...Array.from({ length: 12 }, (_, i) => `/class/${i + 1}/`),
  '/subject/math/',
  '/subject/physics/',
  '/subject/chemistry/',
  '/subject/biology/',
  '/subject/computer-science/',
  '/subject/engineering/',
  ...topics.map((topic) => `/topic/${topic}/`),
  ...sims.map((id) => `/sims/${id}/`),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`
writeFileSync('dist/sitemap.xml', xml)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`wrote sitemap.xml (${urls.length} urls) and robots.txt for ${SITE}`)
