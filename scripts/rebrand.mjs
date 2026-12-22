import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const files = ['index.html', 'teachers/index.html', 'public/404.html', 'README.md']
for (const id of readdirSync('sims')) files.push(join('sims', id, 'index.html'))

for (const file of files) {
  const before = readFileSync(file, 'utf8')
  const after = before.replaceAll('K12 Simulator', 'Kautuhal')
  if (after !== before) {
    writeFileSync(file, after)
    console.log(`updated ${file}`)
  }
}
