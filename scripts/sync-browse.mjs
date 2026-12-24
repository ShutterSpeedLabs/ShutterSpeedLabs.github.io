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
  'electronics',
  'structures',
  'machines-control',
  'electrical-power',
  'heat-fluids',
  'digital-systems',
]

const pages = [
  'browse',
  ...Array.from({ length: 12 }, (_, i) => `class/${i + 1}`),
  'subject/math',
  'subject/physics',
  'subject/chemistry',
  'subject/biology',
  'subject/computer-science',
  'subject/engineering',
  ...topics.map((topic) => `topic/${topic}`),
]

const tools = [
  ['progress', 'progress', 'My progress', 'Your stars and scores for every Kautuhal simulation, saved only in your browser.'],
  ['learn', 'learn', 'My class', 'Kautuhal simulations in learning order for your class: CBSE, US and UK.'],
  ['homework', 'homework', 'Homework', 'Do your Kautuhal homework and send the result to your teacher. No account needed.'],
  ['teachers/homework', 'set-homework', 'Set homework', 'Share Kautuhal simulations as homework with a link or QR code, and collect the results.'],
  ['teachers/test', 'test-paper', 'Make a test paper', 'Make a printable math or science test with an answer key, in English or Hindi.'],
]

const all = [
  ...pages.map((path) => ({ path, script: 'browse', title: 'Browse', description: '' })),
  ...tools.map(([path, script, title, description]) => ({ path, script, title, description })),
]

for (const { path, script, title, description } of all) {
  const target = join(path, 'index.html')
  if (existsSync(target)) continue
  mkdirSync(path, { recursive: true })
  writeFileSync(
    target,
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0b0f14" />${description ? `\n    <meta name="description" content="${description}" />` : ''}
    <script vite-ignore src="/theme.js"></script>
    <title>${title} · Kautuhal</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/pages/${script}.ts"></script>
  </body>
</html>
`,
  )
  console.log(`created ${target}`)
}
