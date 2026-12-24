import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const topics = [
  'number',
  'algebra',
  'geometry',
  'calculus',
  'statistics',
  'trigonometry',
  'mechanics',
  'energy',
  'waves',
  'optics',
  'electricity',
  'basics',
  'acids-bases',
  'atomic-structure',
  'reactions',
  'gases',
  'solutions',
  'electrochemistry',
  'carbon-compounds',
  'life-science',
  'computing',
  'earth-science',
]

const pages = [
  'browse',
  ...Array.from({ length: 12 }, (_, i) => `class/${i + 1}`),
  'subject/math',
  'subject/physics',
  'subject/chemistry',
  'subject/biology',
  'subject/computer-science',
  ...topics.map((topic) => `topic/${topic}`),
]

for (const page of pages) {
  const target = join(page, 'index.html')
  if (existsSync(target)) continue
  mkdirSync(join(page), { recursive: true })
  writeFileSync(
    target,
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0b0f14" />
    <script vite-ignore src="/theme.js"></script>
    <title>Browse · Kautuhal</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/pages/browse.ts"></script>
  </body>
</html>
`,
  )
  console.log(`created ${target}`)
}
