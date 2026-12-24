import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const simsDir = join(root, 'src', 'sims')

for (const id of readdirSync(simsDir)) {
  const htmlPath = join(root, 'sims', id, 'index.html')
  if (existsSync(htmlPath)) continue
  mkdirSync(join(root, 'sims', id), { recursive: true })
  const title = id
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
  writeFileSync(
    htmlPath,
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0b0f14" />
    <script vite-ignore src="/theme.js"></script>
    <title>${title} · Kautuhal</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/sims/${id}/main.ts"></script>
  </body>
</html>
`,
  )
  console.log(`created sims/${id}/index.html`)
}
